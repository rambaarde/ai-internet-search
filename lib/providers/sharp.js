'use strict';
/**
 * sharp-search (https://github.com/Belluxx/sharp-search): a local MCP server
 * whose search runs through SearXNG (several engines merged) and whose fetch
 * passes bot checks without a browser. OPT-IN: it runs only when
 * SHARP_SEARCH_URL points at a container started in HTTP mode:
 *
 *   docker run -d --rm -p 127.0.0.1:8080:8080 ghcr.io/belluxx/sharp-search-mcp --http
 *   export SHARP_SEARCH_URL=http://127.0.0.1:8080/mcp
 *
 * Its HTTP transport is stateless JSON-RPC: one POST per call, one JSON reply.
 * Search results feed the same source-tier ranking as every other provider.
 */

const TIMEOUT_MS = 20000;

/** The configured endpoint, or '' when sharp-search is off. */
function sharpUrl(env = process.env) {
  return (env.SHARP_SEARCH_URL || '').trim();
}

let nextId = 1;

/** Call one MCP tool and return its text. A tool error or HTTP failure throws. */
async function callTool(name, args, env = process.env) {
  const url = sharpUrl(env);
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), TIMEOUT_MS);
  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'content-type': 'application/json', accept: 'application/json, text/event-stream' },
      body: JSON.stringify({ jsonrpc: '2.0', id: nextId++, method: 'tools/call', params: { name, arguments: args } }),
      signal: ctrl.signal,
    });
    if (!res.ok) throw new Error(`http ${res.status}`);
    const j = await res.json();
    if (j.error) throw new Error(j.error.message || 'sharp-search error');
    const text = (j.result?.content || []).map((c) => c.text || '').join('\n');
    if (j.result?.isError) throw new Error(text || 'sharp-search tool error');
    return text;
  } finally {
    clearTimeout(t);
  }
}

/**
 * Parse the search tool's text: numbered blocks "N. title / url / snippet".
 * Answer and infobox blocks carry no number and are skipped.
 */
function parseResults(text) {
  const out = [];
  for (const block of String(text).split(/\n\n+/)) {
    const m = /^\d+\.\s+(.*)\n\s+(https?:\/\/\S+)/.exec(block);
    if (m) out.push({ url: m[2], title: m[1], via: 'sharp-search' });
  }
  return out;
}

async function sharpSearch(q) {
  return parseResults(await callTool('search', { query: q, limit: 10 }));
}

/**
 * Fetch a page through sharp-search, following its chunk offsets up to
 * maxChars. Returns the Markdown text (header line included).
 */
async function sharpFetch(url, maxChars = 120000) {
  let text = '';
  let offset = 0;
  for (let i = 0; i < 4 && text.length < maxChars; i++) {
    const part = await callTool('fetch', { url, offset });
    const m = /\n\n\[Characters \d+-(\d+) of \d+\. Use offset=\d+ to continue\]$/.exec(part);
    text += m ? part.slice(0, m.index) : part;
    if (!m) break;
    offset = Number(m[1]);
  }
  return text;
}

const sharpProvider = {
  name: 'sharp-search',
  kinds: ['definition', 'engineering', 'academic', 'news'],
  async run(q) {
    if (!sharpUrl()) return [];
    return (await sharpSearch(q)).filter((c) => c.url && c.title);
  },
};

module.exports = { sharpProvider, sharpSearch, sharpFetch, sharpUrl, parseResults };
