#!/usr/bin/env node
/**
 * ModelPop AI — Zero-Dependency Live Pricing & Reliability Inspector
 *
 * Fetches unauthenticated public feeds directly from https://modelpop.dev:
 *   - GET /api/pricing
 *   - GET /api/public/reliability (with --reliability)
 *
 * Usage:
 *   node check-pricing.mjs
 *   node check-pricing.mjs --filter seedance
 *   node check-pricing.mjs --json
 *   node check-pricing.mjs --reliability
 */

const BASE_URL = 'https://modelpop.dev'

function parseArgs(argv) {
  const opts = { filter: '', json: false, reliability: false }
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i]
    if (arg === '--json') opts.json = true
    else if (arg === '--reliability') opts.reliability = true
    else if (arg === '--filter' && argv[i + 1]) {
      opts.filter = String(argv[++i]).trim().toLowerCase()
    } else if (arg.startsWith('--filter=')) {
      opts.filter = arg.slice('--filter='.length).trim().toLowerCase()
    }
  }
  return opts
}

async function fetchJson(pathname) {
  const url = `${BASE_URL}${pathname}`
  const res = await fetch(url, {
    headers: {
      Accept: 'application/json',
      'User-Agent': 'modelpop-skills/1.0.0',
    },
  })
  if (!res.ok) {
    throw new Error(`HTTP ${res.status} fetching ${url}`)
  }
  return res.json()
}

async function main() {
  const opts = parseArgs(process.argv.slice(2))

  if (opts.reliability) {
    const rel = await fetchJson('/api/public/reliability')
    console.log(JSON.stringify(rel, null, 2))
    return
  }

  const payload = await fetchJson('/api/pricing')
  const rows = Array.isArray(payload?.data) ? payload.data : []
  const filtered = opts.filter
    ? rows.filter((m) => String(m?.model_name || '').toLowerCase().includes(opts.filter))
    : rows

  if (opts.json) {
    console.log(
      JSON.stringify(
        {
          source: `${BASE_URL}/api/pricing`,
          total_models: rows.length,
          matched_models: filtered.length,
          models: filtered.map((m) => ({
            model_name: m.model_name,
            supported_endpoint_types: m.supported_endpoint_types || [],
            billing_mode: m.billing_mode || '',
            billing_expr: m.billing_expr || '',
            official_pricing: m.official_pricing || null,
          })),
        },
        null,
        2,
      ),
    )
    return
  }

  console.log(`ModelPop AI Live Catalog (${filtered.length}/${rows.length} models · ${BASE_URL}/api/pricing)`)
  console.log('─'.repeat(96))
  for (const m of filtered) {
    const endpoints = Array.isArray(m.supported_endpoint_types) ? m.supported_endpoint_types.join(',') : ''
    const expr = String(m.billing_expr || '').replace(/\s+/g, ' ').trim()
    console.log(`${String(m.model_name || '').padEnd(28)} | ${endpoints.padEnd(26)} | ${expr}`)
  }
}

main().catch((err) => {
  console.error(`Error: ${err.message}`)
  process.exit(1)
})
