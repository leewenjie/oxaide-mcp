#!/usr/bin/env node
/**
 * Oxaide MCP Server (v2.2.0)
 * Zero-dependency stdio Model Context Protocol (MCP) bridge to the
 * Oxaide 9-Source Singapore Corporate Registry API & Hosted MCP (https://oxaide.com/mcp).
 *
 * Public zero-auth tools (work with NO API key):
 *   - sg_live_insolvency_alerts (daily Singapore Government Gazette High Court winding-ups vs ACRA)
 *   - sg_live_gebiz_awards (daily 24-category Singapore government tender awards)
 *   - sg_business_pulse (macro 2.14M Singapore registry pulse)
 *
 * Authenticated 9-source tools (set OXAIDE_API_KEY; free 50-call/month sandbox key at
 * https://oxaide.com/developers, no credit card required):
 *   - sg_entity_lookup (ACRA + IRAS GST + MAS FID + GLEIF LEI/BIC + BCA + GeBIZ + Watchlists + Postal Cluster + eGazette)
 *   - sg_company_search
 *   - sg_batch_lookup
 *
 * Tip: You can also connect directly to the remote Streamable HTTP MCP endpoint
 * without installing npm packages: https://oxaide.com/mcp
 */
import readline from 'node:readline';

const BASE_URL = (process.env.OXAIDE_API_BASE || 'https://oxaide.com').replace(/\/+$/, '');
const API_KEY = (process.env.OXAIDE_API_KEY || '').trim();
const SERVER_INFO = { name: '@leewenjie/oxaide-mcp', version: '2.2.0' };

const TOOLS = [
  {
    name: 'sg_live_insolvency_alerts',
    description:
      'Zero-auth public tool. Returns daily Singapore Government Gazette (eGazette) High Court winding-up orders, applications, and provisional liquidators where ACRA still shows "Live Company", with source PDF URLs and SHA-256 hashes.',
    inputSchema: {
      type: 'object',
      properties: {
        limit: {
          type: 'integer',
          minimum: 1,
          maximum: 50,
          default: 10,
          description: 'Maximum alerts to return (1 to 50).',
        },
        early_warning_only: {
          type: 'boolean',
          default: false,
          description: 'When true, return only notices where ACRA still shows Live Company.',
        },
      },
    },
  },
  {
    name: 'sg_live_gebiz_awards',
    description:
      'Zero-auth public tool. Returns daily 24-category Singapore government GeBIZ tender awards joined to ACRA UENs and BCA contractor grades.',
    inputSchema: {
      type: 'object',
      properties: {
        limit: {
          type: 'integer',
          minimum: 1,
          maximum: 50,
          default: 10,
          description: 'Maximum awards to return (1 to 50).',
        },
        min_amount_sgd: {
          type: 'number',
          minimum: 0,
          description: 'Optional minimum contract value in SGD.',
        },
      },
    },
  },
  {
    name: 'sg_business_pulse',
    description:
      'Zero-auth public tool. Returns macro Singapore corporate registry pulse across 2,138,423 ACRA entities (monthly incorporations, cessations, formal insolvencies, and BCA insolvent contractors).',
    inputSchema: {
      type: 'object',
      properties: {},
    },
  },
  {
    name: 'sg_entity_lookup',
    description:
      'Look up a Singapore company by ACRA UEN (e.g. 196800306E or 202416942D). Returns full 9-source KYB payload: ACRA status & SSIC, cached IRAS GST verdict, MAS FID licence, GLEIF LEI/BIC, BCA grades, GeBIZ FY21-FY26 awards, corporate OFAC/UN/UK watchlist hits, postal cluster density, and live eGazette insolvency flags.',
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
      'Search Singapore companies by name across the 2.14M-entity ACRA public register snapshot (live entities ranked first).',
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
      'Verify up to 50 Singapore UENs in one 9-source request (requires Oxaide Starter, Growth, or Scale API key).',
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

process.stdout.on('error', (err) => {
  if (err && err.code === 'EPIPE') process.exit(0);
});

function send(msg) {
  process.stdout.write(JSON.stringify(msg) + '\n');
}

async function callRemotePublicMcp(toolName, args = {}) {
  const res = await fetch(`${BASE_URL}/mcp`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify({
      jsonrpc: '2.0',
      id: 1,
      method: 'tools/call',
      params: { name: toolName, arguments: args || {} },
    }),
  });
  const text = await res.text();
  if (!res.ok) {
    return {
      isError: true,
      content: [{ type: 'text', text: `Oxaide MCP HTTP ${res.status}: ${text}` }],
    };
  }
  try {
    const parsed = JSON.parse(text);
    if (parsed?.result?.content) {
      return parsed.result;
    }
    if (parsed?.error) {
      return {
        isError: true,
        content: [{ type: 'text', text: JSON.stringify(parsed.error) }],
      };
    }
  } catch {
    // Fallback to raw text
  }
  return { content: [{ type: 'text', text }] };
}

async function callOxaide(path, opts = {}) {
  if (!API_KEY) {
    return {
      isError: true,
      content: [
        {
          type: 'text',
          text: 'OXAIDE_API_KEY is not set. Issue a free 50-call/month sandbox key (no card) at https://oxaide.com/developers and set OXAIDE_API_KEY in your MCP server env. Note: sg_live_insolvency_alerts, sg_live_gebiz_awards, and sg_business_pulse work with no API key.',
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
  if (
    name === 'sg_live_insolvency_alerts' ||
    name === 'sg_live_gebiz_awards' ||
    name === 'sg_business_pulse'
  ) {
    return callRemotePublicMcp(name, args);
  }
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
