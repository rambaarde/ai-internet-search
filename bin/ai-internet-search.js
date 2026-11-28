#!/usr/bin/env node
'use strict';
/**
 * ai-internet-search — internet research for AI agents that is defensible.
 *
 * The failure this exists to prevent is documented, not hypothetical. Research
 * agents resolve disagreement by counting: models "favor the majority
 * viewpoint among retrieved contexts, even when opposing evidence is more
 * credible" (arxiv 2505.17762), and they "consistently favored SEO-optimized
 * content farms over authoritative sources" (Anthropic). Content farms exist
 * to produce volume, so the majority view is the farm's view.
 *
 * So this ranks sources by credibility BEFORE reading them, opens few, and
 * reports what it could not establish rather than filling the gap with prose.
 *
 * Output follows AXI conventions for agent-called CLIs: TOON rather than JSON,
 * a definitive empty state, next-step hints, errors on stdout, and exit codes
 * 0 success / 1 error / 2 bad usage.
 */

const { findCandidates, keywords, kindsFor, directCandidate, directOnly } = require('../lib/search');
const { parseDirectives, applyDirectives } = require('../lib/directives');
const { findBrowser, cdpProblem } = require('../lib/render');
const { configured: configuredWebSearch, youcomEnabled } = require('../lib/providers/websearch');
const { triage, gradeSource } = require('../lib/sources');
const { readSources } = require('../lib/extract');
const { BOUNDARY, quote, warnings } = require('../lib/untrusted');
const { findConflicts, grade, gaps } = require('../lib/assess');
const { decideQuery, decideResearch } = require('../lib/decisions');
const { renderReport } = require('../lib/report');
const { writeFileSync, statSync } = require('node:fs');
const { join } = require('node:path');

const VERSION = require('../package.json').version;

/** TOON: a header naming count and columns, then bare comma-joined rows. */
function toon(name, columns, rows) {
  const head = `${name}[${rows.length}]{${columns.join(',')}}:`;
  if (!rows.length) return head;
  const body = rows
    .map((r) => '  ' + columns.map((c) => String(r[c] ?? '').replace(/[\n,]/g, ' ')).join(','))
    .join('\n');
  return head + '\n' + body;
}

const HELP = `ai-internet-search v${VERSION}
Internet research for AI agents. Ranks sources by credibility rather than
counting them, and states what it could not establish.

usage:
  ai-internet-search <question>            research a question
  ai-internet-search --plan <question>     show the queries and sources, fetch nothing
  ai-internet-search --limit N <question>  open at most N sources (default 3)

directives (Google-style, scope the candidates a provider returned):
  site:host   -site:host   filetype:ext   intitle:"phrase"   inurl:str
  e.g.  ai-internet-search "postgres pooling site:github.com"
  A directive that would leave no candidate is relaxed, not enforced, and said so.

direct URLs:
  ai-internet-search "https://github.com/browser-use/jev-ultrafast"
  An explicit http(s) URL is fetched directly and still gets source tiering.

flags:
  --plan          triage only; never opens a source
  --render        retry a client-rendered or 403 source in a headless browser
                  (uses an already-installed Chrome/Chromium; no-op if none)
  --browser URL   like --render, but in YOUR running Chrome over DevTools, with
                  its logins (start it with --remote-debugging-port=9222
                  --user-data-dir=DIR; URL e.g. http://127.0.0.1:9222; Node 22+)
  --limit N       maximum sources to open (default 3)
  --claims N      claims to quote per source (default 3; raise for depth,
                  lower to spend fewer tokens)
  --per-host N    maximum sources per host (default 1)
  --json          emit JSON instead of TOON
  --report        also write a standalone HTML report and print its path
  --report=PATH   write the report to PATH instead of the default name
  --help          this text
  --version       print version

exit codes:
  0 success   1 error   2 bad usage`;

function parseArgs(argv) {
  const opts = { limit: 3, claims: 3, perHost: 1, plan: false, json: false, report: null, render: false, browser: '' };
  const rest = [];
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--help' || a === '-h') return { help: true };
    if (a === '--version' || a === '-V') return { version: true };
    else if (a === '--plan') opts.plan = true;
    else if (a === '--render') opts.render = true;
    else if (a === '--browser') {
      // A missing URL must not quietly fall back to the headless browser.
      opts.browser = argv[++i] || '';
      if (!opts.browser) return { badFlag: '--browser (needs a URL, e.g. http://127.0.0.1:9222)' };
      opts.render = true;
    }
    else if (a === '--json') opts.json = true;
    else if (a === '--report' || a.startsWith('--report=')) {
      // `=` only, never a bare next argument: the question itself is a bare
      // argument too, so `--report "<question>"` would otherwise swallow the
      // whole question as a file path and leave nothing to search for.
      opts.report = a.startsWith('--report=') ? a.slice('--report='.length) : '';
    }
    else if (a === '--limit') opts.limit = Number(argv[++i]);
    else if (a === '--claims') {
      // Not NaN-tolerant like --limit: extraction stops at `claims`, so NaN
      // would quote every sentence on the page, the opposite of the intent.
      opts.claims = Number(argv[++i]);
      if (!Number.isInteger(opts.claims) || opts.claims < 1) return { badFlag: '--claims (needs a whole number of 1 or more)' };
    }
    else if (a === '--per-host') opts.perHost = Number(argv[++i]);
    // AXI: an unknown flag fails loudly rather than being swallowed as text.
    else if (a.startsWith('--')) return { badFlag: a };
    else rest.push(a);
  }
  opts.question = rest.join(' ').trim();
  return opts;
}

async function main() {
  const opts = parseArgs(process.argv.slice(2));

  if (opts.help) return out(HELP, 0);
  if (opts.version) return out(VERSION, 0);
  if (opts.badFlag) {
    return out(`error: unknown flag ${opts.badFlag}\nhelp[1]:\n  ai-internet-search --help`, 2);
  }
  // AXI content-first: with no arguments, say what this is and what to run,
  // rather than printing a wall of help.
  if (!opts.question) {
    return out(
      `ai-internet-search v${VERSION} — internet research for AI agents, ranked by source credibility.\n` +
        `help[2]:\n` +
        `  ai-internet-search "<your question>"\n` +
        `  ai-internet-search --plan "<your question>"   # see the plan, fetch nothing`,
      0
    );
  }

  // Google-style directives (site:/filetype:/intitle:/…) are pulled out of the
  // question first, so they scope the results without polluting the keyword
  // search that finds them. They filter the candidates a provider returned;
  // any directive that would leave nothing is relaxed and reported.
  const { query: cleaned, constraints, any: hasDirectives } = parseDirectives(opts.question);
  const query = keywords(cleaned);
  const terms = query.split(' ').filter(Boolean);
  const direct = directCandidate(opts.question);
  const sourceOnly = directOnly(opts.question);
  const kinds = direct ? ['engineering'] : kindsFor(opts.question);
  const queryDecision = decideQuery(opts.question, kinds);
  const found = await findCandidates(cleaned, { kinds: queryDecision.providerKinds });
  const scoped = hasDirectives
    ? applyDirectives(found.candidates, constraints)
    : { candidates: found.candidates, applied: [], relaxed: [] };
  const effective = scoped.candidates;
  const chosen = triage(effective, { limit: opts.limit, perHost: opts.perHost, terms });

  // --plan stops before any page is fetched. Useful for seeing what would be
  // read, and for costing a question before paying for it.
  const opened = opts.plan ? chosen.map((c) => ({ ...c, read: false, reason: 'not fetched (--plan)', claims: [] }))
                           : await readSources(chosen, terms, { render: opts.render, browser: opts.browser, directOnly: sourceOnly, claims: opts.claims });
  const conflicts = opts.plan ? [] : findConflicts(opened);
  const certainty = opts.plan ? { level: 'n/a', why: 'planning only' } : grade(opened, conflicts);
  const missing = gaps(opened, terms);
  const researchDecision = decideResearch({ plan: opts.plan, opened, conflicts, certainty, missing, directOnly: sourceOnly });

  // A file, never stdout. An agent piping markup back into its own context
  // would pay exactly the cost this tool exists to avoid, so it gets a path.
  let reportPath = '';
  if (opts.report !== null && !opts.plan) {
    const slug = query.replace(/[^a-z0-9]+/gi, '-').replace(/^-|-$/g, '').slice(0, 40) || 'research';
    reportPath = opts.report || join(process.cwd(), `${slug}.html`);
    try {
      // The command as actually run, flags included -- a reproduce line that
      // omits --limit 5 does not reproduce anything.
      const flags = [
        opts.limit !== 3 ? `--limit ${opts.limit}` : '',
        opts.claims !== 3 ? `--claims ${opts.claims}` : '',
        opts.perHost !== 1 ? `--per-host ${opts.perHost}` : '',
        opts.browser ? `--browser ${opts.browser}` : opts.render ? '--render' : '',
        '--report',
      ].filter(Boolean).join(' ');
      // What was NOT opened, and why it was ranked below what was. A reader
      // who can see the discarded candidates can audit the triage decision;
      // one who is only shown the winners has to take it on trust.
      const chosenUrls = new Set(chosen.map((c) => c.url));
      const skipped = effective
        .filter((c) => !chosenUrls.has(c.url))
        .map((c) => ({ url: c.url, ...gradeSource(c.url, { terms, retracted: c.retracted }) }))
        .sort((a, b) => a.tier - b.tier);
      writeFileSync(reportPath, renderReport({ question: opts.question, query, certainty,
        sources: opened, conflicts, gaps: missing, providers: found.providers,
        candidatesFound: found.candidates.length, skipped, languages: found.languages,
        command: `ai-internet-search ${flags} "${opts.question}"` }));
    } catch (e) {
      reportPath = '';
      process.stdout.write(`warning: could not write the report (${e.message})\n`);
    }
  }

  // The directive summary, if any were used: what narrowed the candidates, and
  // which were relaxed because enforcing them would have left nothing.
  const directiveLine = hasDirectives
    ? `directives: ${scoped.applied.length ? `applied ${scoped.applied.join(' ')} (${found.candidates.length}→${effective.length})` : 'none narrowed the candidates'}`
      + `${scoped.relaxed.length ? ` · relaxed ${scoped.relaxed.join(' ')} (no candidate matched)` : ''}`
    : '';

  if (opts.json) {
    return out(JSON.stringify({ question: opts.question, query, kinds: kindsFor(opts.question),
      providers: found.providers, failed: found.failed, widened: found.widened, candidates: effective.length,
      directives: hasDirectives ? { applied: scoped.applied, relaxed: scoped.relaxed, found: found.candidates.length } : null,
      certainty, decisions: { query: queryDecision, research: researchDecision }, conflicts, gaps: missing, sources: opened }, null, 2), 0);
  }

  const lines = [];
  lines.push(`question: ${opts.question}`);
  lines.push(`query: ${query}`);
  lines.push(`handler: ${queryDecision.handler.value} · fan_out: parallel (${queryDecision.providerKinds.join(',')})`);
  lines.push(`providers: ${found.providers.join(',') || 'none'}${found.failed.length ? `  unreachable: ${found.failed.join(',')}` : ''}`);
  // Said, never silent: these candidates matched fewer words than were typed.
  if (found.widened) lines.push(`widened: "${found.widened.query}" for ${found.widened.providers.join(',')} (the full query matched nothing there)`);
  if (directiveLine) lines.push(directiveLine);
  // Say it plainly when --render was asked for but cannot happen: a silent
  // no-op would look like rendering was tried and failed.
  if (opts.browser) {
    const problem = await cdpProblem(opts.browser);
    if (problem) lines.push(`browser: requested, but ${problem} — start Chrome with --remote-debugging-port=9222 --user-data-dir=DIR, or drop --browser`);
  } else if (opts.render && !findBrowser()) lines.push('render: requested, but no Chrome/Chromium was found — install one, or drop --render');
  lines.push('');

  // AXI: a definitive empty state. Silence is indistinguishable from a crash,
  // and a confident guess is worse than either.
  const webActive = configuredWebSearch().length > 0 || youcomEnabled() || !!process.env.MARGINALIA;
  if (!opened.length) {
    lines.push(`sources[0]{tier,host,title}:`);
    lines.push('');
    lines.push(`could_not_establish: no source above the noise floor answered this.`);
    lines.push(`  ${effective.length} candidate(s) were found and none were relevant enough to open.`);
    lines.push('');
    lines.push('help[2]:');
    lines.push(`  ai-internet-search "<fewer, more distinctive words>"`);
    // Name the concrete fix. The key-free providers cover reference, academic
    // and recent-news topics; a general-web question needs a search API, so say
    // which env vars turn one on -- but only when none is already set (if a key
    // is set and it still found nothing, adding another key is not the advice).
    lines.push(webActive
      ? `  the general-web providers found nothing either; try built-in web search, or fewer words`
      : `  key-free providers cover reference, academic and recent news only; for general-web recall unset YOUCOM (keyless, 100/day), or set a BRAVE/TAVILY/SERPER key`);
    return out(lines.join('\n'), 0);
  }

  // Certainty first: it changes how everything below should be read.
  lines.push(`certainty: ${certainty.level} — ${certainty.why}`);
  lines.push(`decision: ${researchDecision.nextAction.value} — ${researchDecision.nextAction.why}`);
  lines.push('');

  const claimRows = [];
  for (const s of opened) {
    for (const c of s.claims) claimRows.push({ tier: s.tier, host: s.host, claim: quote(c) });
  }
  lines.push(BOUNDARY);
  lines.push(toon('claims', ['tier', 'host', 'claim'], claimRows));
  lines.push('');

  // A page that addresses the agent reading it is named even when none of
  // its injected text was quoted: its other claims deserve the same doubt.
  const injected = warnings(opened);
  if (injected.length) lines.push(`injection_warnings[${injected.length}]:`, ...injected, '');

  // Localised, never averaged. Models are documented to detect conflict but
  // fail to place it, so it is placed for them.
  if (conflicts.length) {
    lines.push(`conflicts[${conflicts.length}]:`);
    for (const c of conflicts) {
      lines.push(`  ${c.kind}`);
      lines.push(`    tier ${c.a.tier}  ${c.a.host}: ${quote(c.a)}`);
      lines.push(`    tier ${c.b.tier}  ${c.b.host}: ${quote(c.b)}`);
      lines.push(`    prefer: ${c.prefer ? `${c.prefer.host} (tier ${c.prefer.tier}, more authoritative)` : 'neither — same tier, both stand'}`);
    }
    lines.push('');
  }

  // Visuals are listed separately and never described, because this tool
  // cannot see them. A model with vision can open the url; a model without one
  // at least knows the page's argument partly lives in a picture.
  const visuals = [];
  for (const s of opened) for (const v of s.visuals || []) visuals.push({ tier: s.tier, host: s.host, why: v.why, url: v.url });
  if (visuals.length) {
    lines.push(toon('visuals', ['tier', 'host', 'why', 'url'], visuals));
    const ptr = opened.flatMap((s) => s.visualPointers || []);
    if (ptr.length) {
      lines.push(`  the page points at them:`);
      for (const p of ptr.slice(0, 2)) lines.push(`    ${p}`);
    }
    lines.push('');
  }

  const unread = opened.filter((s) => !s.read);
  if (unread.length || missing.missingTerms.length) {
    lines.push('could_not_establish:');
    for (const u of unread) lines.push(`  ${u.host} — ${u.reason}`);
    if (missing.missingTerms.length) {
      lines.push(`  nothing read addressed: ${missing.missingTerms.join(', ')}`);
    }
    lines.push('');
  }

  // The follow-up searches an agent can run next, one per gap, deduplicated
  // and capped: three short queries cost less than one wide re-read.
  const nextQueries = [...new Set(missing.next.filter(Boolean))].slice(0, 3);
  if (nextQueries.length) {
    lines.push(`next_queries[${nextQueries.length}]:`);
    for (const q of nextQueries) lines.push(`  ai-internet-search "${q}"`);
    lines.push('');
  }

  lines.push(`sources[${opened.length}]{tier,host,why,url,sha256}:`);
  for (const c of opened) lines.push(`  ${c.tier},${c.host},${c.why}${c.rendered ? ' (rendered)' : ''}${c.copyOf ? ` (${c.copyKind} copy of ${c.copyOf})` : ''},${c.url},${c.contentHash ? c.contentHash.slice(0, 16) : ''}`);
  lines.push('');
  const kb = Math.round(opened.reduce((n, s) => n + (s.bytes || 0), 0) / 1024);
  lines.push(`triaged: ${effective.length} found, ${opened.length} opened, ${effective.length - opened.length} skipped before fetching${kb ? ` (${kb}kb read → ${claimRows.length} claims)` : ''}`);
  lines.push('');
  if (reportPath) {
    lines.push(`report: ${reportPath}`);
    // lavish-axi opens agent-written HTML with an annotation layer. Named only
    // if it is actually installed -- suggesting a tool the reader does not
    // have is noise, and the file opens in any browser regardless.
    // Resolved by walking PATH rather than shelling out: `shell: true` with
    // arguments emits a Node deprecation warning straight into the output an
    // agent reads, and a warning in a machine-read stream is a defect.
    const hasLavish = ['lavish-axi'].some((cmd) =>
      (process.env.PATH || '').split(':').some((dir) => {
        try {
          return dir && statSync(join(dir, cmd)).isFile();
        } catch {
          return false;
        }
      })
    );
    lines.push(hasLavish ? `  open with: lavish-axi ${reportPath}` : `  open it in any browser`);
    lines.push('');
  }

  lines.push('help[2]:');
  lines.push('  a tier-1 source outranks any number of tier-3+ ones; never settle a disagreement by counting');
  lines.push(`  ai-internet-search --report "<question>"   # standalone HTML for a human to read`);
  return out(lines.join('\n'), 0);
}

/** AXI: everything on stdout, including errors, so one stream is enough. */
function out(text, code) {
  process.stdout.write(text.endsWith('\n') ? text : text + '\n');
  process.exitCode = code;
}

main().catch((e) => {
  out(`error: ${e && e.message ? e.message : String(e)}\nhelp[1]:\n  ai-internet-search --help`, 1);
});
