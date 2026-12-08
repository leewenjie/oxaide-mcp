#!/usr/bin/env node
/**
 * Oxaide MCP Server (v2.0.2)
 * Zero-dependency stdio Model Context Protocol (MCP) server backed by the
 * Oxaide Singapore Entity & GST REST API (https://oxaide.com/developers).
 *
 * Set OXAIDE_API_KEY in your environment (free 50-call/month sandbox key at
 * https://oxaide.com/developers, no credit card required).
 */
import readline from 'node:readline';

const BASE_URL = (process.env.OXAIDE_API_BASE || 'https://oxaide.com').replace(/\/+$/, '');
const API_KEY = (process.env.OXAIDE_API_KEY || '').trim();
const SERVER_INFO = { name: '@leewenjie/oxaide-mcp', version: '2.0.2' };

const TOOLS = [
  {
    name: 'sg_entity_lookup',
    description:
      'Look up a Singapore company by ACRA UEN (e.g. 201806463W). Returns registered name, ACRA status, entity type, incorporation date, SSIC activity, and cached IRAS GST registration verdict.',
    inputSchema: {
      type: 'object',
      properties: {
        uen: {
          type: 'string',
          description: 'Singapore Unique Entity Number (9 or 10 alphanumeric characters).',
        },
      },
      required: ['uen'],
    },
  },
  {
    name: 'sg_company_search',
    description:
      'Search Singapore companies by name across the 2.13M-entity ACRA public register snapshot (live entities ranked first).',
    inputSchema: {
      type: 'object',
      properties: {
        q: { type: 'string', description: 'Company name query string.' },
        limit: {
          type: 'integer',
          minimum: 1,
          maximum: 25,
          default: 10,
          description: 'Maximum results to return (1 to 25).',
        },
      },
      required: ['q'],
    },
  },
  {
    name: 'sg_batch_lookup',
    description:
      'Verify up to 50 Singapore UENs in one request (requires Oxaide Starter, Growth, or Scale API key).',
    inputSchema: {
      type: 'object',
      properties: {
        uens: {
          type: 'array',
          items: { type: 'string' },
          minItems: 1,
          maxItems: 50,
          description: 'Array of 1 to 50 Singapore UEN strings.',
        },
      },
      required: ['uens'],
    },
  },
];

function send(msg) {
  process.stdout.write(JSON.stringify(msg) + '\n');
}

async function callOxaide(path, opts = {}) {
  if (!API_KEY) {
    return {
      isError: true,
      content: [
        {
          type: 'text',
          text: 'OXAIDE_API_KEY is not set. Issue a free 50-call/month sandbox key (no card) at https://oxaide.com/developers and set OXAIDE_API_KEY in your MCP server env.',
        },
      ],
    };
  }
  const res = await fetch(`${BASE_URL}${path}`, {
    method: opts.method || 'GET',
    headers: {
      Authorization: `Bearer ${API_KEY}`,
      Accept: 'application/json',
      ...(opts.body ? { 'Content-Type': 'application/json' } : {}),
    },
    body: opts.body ? JSON.stringify(opts.body) : undefined,
  });
  const text = await res.text();
  if (!res.ok) {
    return {
      isError: true,
      content: [{ type: 'text', text: `Oxaide API HTTP ${res.status}: ${text}` }],
    };
  }
  return {
    content: [{ type: 'text', text }],
  };
}

async function handleTool(name, args = {}) {
  if (name === 'sg_entity_lookup') {
    const uen = String(args.uen || '').trim().toUpperCase();
    if (!uen) return { isError: true, content: [{ type: 'text', text: 'Missing required argument: uen' }] };
    return callOxaide(`/api/v1/sg/entity/${encodeURIComponent(uen)}`);
  }
  if (name === 'sg_company_search') {
    const q = String(args.q || '').trim();
    if (!q) return { isError: true, content: [{ type: 'text', text: 'Missing required argument: q' }] };
    const limit = Math.min(25, Math.max(1, Number(args.limit || 10)));
    return callOxaide(`/api/v1/sg/search?q=${encodeURIComponent(q)}&limit=${limit}`);
  }
  if (name === 'sg_batch_lookup') {
    const uens = Array.isArray(args.uens) ? args.uens.map((u) => String(u).trim().toUpperCase()).filter(Boolean) : [];
    if (uens.length === 0) return { isError: true, content: [{ type: 'text', text: 'Missing required argument: uens (non-empty array)' }] };
    return callOxaide('/api/v1/sg/batch', { method: 'POST', body: { uens: uens.slice(0, 50) } });
  }
  return { isError: true, content: [{ type: 'text', text: `Unknown tool: ${name}` }] };
}

const rl = readline.createInterface({ input: process.stdin, crlfDelay: Infinity });

rl.on('line', async (line) => {
  const trimmed = line.trim();
  if (!trimmed) return;
  let req;
  try {
    req = JSON.parse(trimmed);
  } catch {
    return;
  }
  const { id, method, params } = req;
  if (method === 'notifications/initialized') return;
  if (method === 'initialize') {
    send({
      jsonrpc: '2.0',
      id,
      result: {
        protocolVersion: params?.protocolVersion || '2024-11-05',
        capabilities: { tools: {} },
        serverInfo: SERVER_INFO,
      },
    });
    return;
  }
  if (method === 'ping') {
    send({ jsonrpc: '2.0', id, result: {} });
    return;
  }
  if (method === 'tools/list') {
    send({ jsonrpc: '2.0', id, result: { tools: TOOLS } });
    return;
  }
  if (method === 'tools/call') {
    try {
      const result = await handleTool(params?.name, params?.arguments);
      send({ jsonrpc: '2.0', id, result });
    } catch (err) {
      send({
        jsonrpc: '2.0',
        id,
        result: { isError: true, content: [{ type: 'text', text: String(err?.message || err) }] },
      });
    }
    return;
  }
  if (id !== undefined) {
    send({ jsonrpc: '2.0', id, error: { code: -32601, message: `Method not found: ${method}` } });
  }
});
