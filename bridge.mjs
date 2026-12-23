#!/usr/bin/env node
/**
 * Oxaide MCP Server (v2.8.5)
 * Zero-dependency stdio Model Context Protocol (MCP) proxy to the live
 * Oxaide Hosted Streamable HTTP MCP endpoint (https://oxaide.com/mcp).
 *
 * Exposes all 14 live read-only tools automatically (12 zero-auth APAC + US
 * regulatory filing tools + 2 OAuth 2.1 / API-key 9-source Singapore KYB tools).
 *
 * Set OXAIDE_API_KEY (optional; free 50-call/mo sandbox at https://oxaide.com/developers)
 * to unlock authenticated sg_entity_lookup and sg_entity_search alongside the 12 zero-auth tools.
 */
import readline from 'node:readline';

const BASE_URL = (process.env.OXAIDE_API_BASE || 'https://oxaide.com').replace(/\/+$/, '');
const MCP_URL = `${BASE_URL}/mcp`;
const API_KEY = (process.env.OXAIDE_API_KEY || '').trim();
const SERVER_INFO = { name: '@leewenjie/oxaide-mcp', version: '2.8.5' };

process.stdout.on('error', (err) => {
  if (err && err.code === 'EPIPE') process.exit(0);
});

function send(msg) {
  process.stdout.write(JSON.stringify(msg) + '\n');
}

async function forwardMcp(method, params = {}) {
  const headers = {
    'Content-Type': 'application/json',
    Accept: 'application/json, text/event-stream',
    'User-Agent': 'oxaide-mcp-stdio/2.8.5',
  };
  if (API_KEY) {
    headers.Authorization = `Bearer ${API_KEY}`;
  }
  const res = await fetch(MCP_URL, {
    method: 'POST',
    headers,
    body: JSON.stringify({ jsonrpc: '2.0', id: 1, method, params }),
  });
  const text = await res.text();
  if (!res.ok) {
    return { error: { code: -32000, message: `Oxaide MCP HTTP ${res.status}: ${text.slice(0, 400)}` } };
  }
  try {
    return JSON.parse(text);
  } catch {
    return { result: { content: [{ type: 'text', text }] } };
  }
}

const rl = readline.createInterface({ input: process.stdin, crlfDelay: Infinity });
let chain = Promise.resolve();

async function handleLine(line) {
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
  if (method === 'ping') {
    send({ jsonrpc: '2.0', id, result: {} });
    return;
  }
  if (method === 'initialize') {
    const remote = await forwardMcp('initialize', {
      protocolVersion: params?.protocolVersion || '2025-03-26',
      capabilities: params?.capabilities || {},
      clientInfo: params?.clientInfo || SERVER_INFO,
    });
    const resObj = remote?.result || {
      protocolVersion: params?.protocolVersion || '2025-03-26',
      capabilities: { tools: {} },
    };
    send({
      jsonrpc: '2.0',
      id,
      result: { ...resObj, serverInfo: SERVER_INFO },
    });
    return;
  }
  if (method === 'tools/list') {
    const remote = await forwardMcp('tools/list', params || {});
    if (remote?.error) {
      send({ jsonrpc: '2.0', id, error: remote.error });
    } else {
      send({ jsonrpc: '2.0', id, result: remote?.result || { tools: [] } });
    }
    return;
  }
  if (method === 'tools/call') {
    const toolName = params?.name === 'sg_company_search' ? 'sg_entity_search' : params?.name;
    const toolArgs = params?.arguments || {};
    const remote = await forwardMcp('tools/call', { name: toolName, arguments: toolArgs });
    if (remote?.error) {
      send({
        jsonrpc: '2.0',
        id,
        result: { isError: true, content: [{ type: 'text', text: JSON.stringify(remote.error) }] },
      });
    } else {
      send({ jsonrpc: '2.0', id, result: remote?.result || { content: [{ type: 'text', text: '{}' }] } });
    }
    return;
  }
  if (id !== undefined) {
    send({ jsonrpc: '2.0', id, error: { code: -32601, message: `Method not found: ${method}` } });
  }
}

rl.on('line', (line) => {
  chain = chain.then(() => handleLine(line)).catch((err) => {
    process.stderr.write(`oxaide-mcp error: ${String(err?.message || err)}\n`);
  });
});
