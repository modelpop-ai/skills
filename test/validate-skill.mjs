#!/usr/bin/env node
/**
 * Automated validator for modelpop-ai/skills:
 *  1. Verifies Agent Skills (agentskills.io) YAML frontmatter & file layout
 *  2. Enforces zero confidential/internal filename or stale promo leaks
 *  3. Verifies key model IDs documented in SKILL.md exist in live /api/pricing (when online)
 */

import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const ROOT = path.resolve(__dirname, '..')

const SKILL_PATH = path.join(ROOT, 'skills', 'modelpop-api', 'SKILL.md')
const REF_PATH = path.join(ROOT, 'skills', 'modelpop-api', 'references', 'endpoints-and-payloads.md')
const SCRIPT_PATH = path.join(ROOT, 'skills', 'modelpop-api', 'scripts', 'check-pricing.mjs')
const README_PATH = path.join(ROOT, 'README.md')

const REQUIRED_FILES = [SKILL_PATH, REF_PATH, SCRIPT_PATH, README_PATH, path.join(ROOT, 'LICENSE')]
for (const file of REQUIRED_FILES) {
  if (!fs.existsSync(file)) {
    throw new Error(`Missing required file: ${path.relative(ROOT, file)}`)
  }
}

const skillText = fs.readFileSync(SKILL_PATH, 'utf8')
const fmMatch = skillText.match(/^---\r?\n([\s\S]*?)\r?\n---/)
if (!fmMatch) {
  throw new Error('SKILL.md is missing valid YAML frontmatter delimited by ---')
}
const frontmatter = fmMatch[1]
const nameMatch = frontmatter.match(/^name:\s*([a-z0-9-]+)\s*$/m)
if (!nameMatch || nameMatch[1] !== 'modelpop-api') {
  throw new Error('SKILL.md frontmatter must declare `name: modelpop-api`')
}
if (!/^description:/m.test(frontmatter)) {
  throw new Error('SKILL.md frontmatter must declare `description:`')
}

const FORBIDDEN_PATTERNS = [
  /mcp_http\.go/i,
  /adaptor\.go/i,
  /code-snippet\.ts/i,
  /\.plugin\.js/i,
  /new-api-source/i,
  /discussions\/2\b/i,
  /\$2\s*(?:eval|evaluation|test)\s*key/i,
  /upstream-cost-ledger/i,
  /X-Oneapi-Request-Id/i,
  /X-New-Api-Version/i,
]

for (const file of [SKILL_PATH, REF_PATH, SCRIPT_PATH, README_PATH]) {
  const body = fs.readFileSync(file, 'utf8')
  for (const re of FORBIDDEN_PATTERNS) {
    if (re.test(body)) {
      throw new Error(`Forbidden internal/stale pattern ${re} matched in ${path.relative(ROOT, file)}`)
    }
  }
}

const DOCUMENTED_MODELS = [
  'gpt-6.3-astra',
  'claude-fable-5-2',
  'claude-opus-5-6',
  'claude-sonnet-5-6',
  'claude-opus-5-5',
  'claude-sonnet-5-5',
  'claude-haiku-5-5',
  'gemini-4-argon',
  'deepseek-v4-pro',
  'grok-4.7',
  'muse-video-2',
  'seedance-2.6',
  'seedance-2.6-flash',
  'kling-4.5-preview',
  'MiniMax-H3',
  'MiniMax-H3-Max',
  'magi-2',
  'seedance-2.5',
  'seedance-2.5-cn',
  'seedance-2.5-flash',
  'grok-imagine-video-1.5',
  'happywan',
  'wan3.0-video',
  'wan3.0-video-prime',
  'gpt-image-2.6-flare',
  'gpt-image-2.6-sunburst',
  'nano-banana-2.1',
  'nano-banana-pro',
  'nano-banana-3',
  'Seedream5.5',
  'Seedream5.0pro',
  'midjourney-imagine',
  'midjourney-imagine-v9',
  'midjourney-imagine-v8.2',
  'midjourney-imagine-v7',
]

if (process.env.SKIP_LIVE_CHECK !== '1') {
  const res = await fetch('https://modelpop.dev/api/pricing', {
    headers: { Accept: 'application/json' },
  })
  if (!res.ok) {
    throw new Error(`Live /api/pricing check failed: HTTP ${res.status}`)
  }
  const payload = await res.json()
  const liveNames = new Set((payload?.data || []).map((m) => m.model_name))
  const missing = DOCUMENTED_MODELS.filter((id) => !liveNames.has(id))
  if (missing.length > 0) {
    throw new Error(`Documented model IDs missing from live /api/pricing: ${missing.join(', ')}`)
  }
  console.log(`LIVE_PRICING_MODELS_VERIFIED: ${DOCUMENTED_MODELS.length}/${DOCUMENTED_MODELS.length} (catalog=${liveNames.size})`)
}

console.log('ALL_SKILL_VALIDATIONS_PASS')
