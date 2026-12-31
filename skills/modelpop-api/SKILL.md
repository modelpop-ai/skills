---
name: modelpop-api
description: >-
  Integrate and call ModelPop AI (https://modelpop.dev) unified APIs for text LLMs
  (Claude Fable 5.2, Claude Opus 5.6 & Sonnet 5.6 adaptive thinking 1M ctx / 128K out, GPT-6.3 Astra, Claude Opus/Sonnet 5.5, Gemini 4, DeepSeek V4, Grok 4.7), async video
  generation (Meta Muse Video 2.0 `$0.032/s`, Seedance 2.6 & 2.6-Flash Omni-Ref 4K, Kling 4.5 Preview 45s 1080P, Sand AI Magi-2,
  Seedance 2.5 native 4K & Flash, MiniMax-H3/H3-Max, HappyWan, Wan 3.0, Grok Imagine Video 1.5),
  image generation/editing (GPT Image 2.6, Nano Banana 3 14-ref edits, Seedream),
  and Midjourney (v9/v8.2/v7/async without Discord). Use whenever building, migrating, or
  debugging ModelPop API calls, checking live ModelPop pricing/reliability, setting up
  ModelPop MCP (v1.1.12), or avoiding video/image payload and retry-billing bugs.
license: MIT
compatibility: Works with curl, Node.js 18+, Python 3.9+, OpenAI SDK, Anthropic SDK, and MCP clients. Optional helper script requires Node.js 20+.
metadata:
  author: modelpop-ai
  version: "1.2.3"
  homepage: https://modelpop.dev
---

# ModelPop AI Integration Skill

Use this skill to integrate **ModelPop AI** (`https://modelpop.dev`) accurately on the first try with zero stale model IDs, zero dropped image frames, and zero duplicate charges on retries.

## Core Facts & Auth

- **API Base URL**: `https://modelpop.dev/v1` (root `https://modelpop.dev` for `/generations`, `/api/pricing`, `/api/public/reliability`, `/mcp`)
- **Auth Header**: `Authorization: Bearer $MODELPOP_API_KEY` (Anthropic `/v1/messages` also accepts `x-api-key: $MODELPOP_API_KEY`)
- **Billing & Payments**: One-time prepaid USD packs (`$5`, `$20`, `$50`, `$100`; `1 USD = 500,000 credits`) via **Waffo Pancake MoR** (Visa, Mastercard, AMEX, JCB, Apple Pay, Google Pay, Alipay, WeChat Pay & local wallets) — `$0/mo`, `0%` top-up fee, automatic `$0` refund on failed media tasks. Consumed API credits are strictly non-refundable; remaining unused prepaid balance is refundable within 14 calendar days (`/refund-policy`).
- **Privacy & Media Egress**: No gateway media archiving or model training; optional Enterprise ZDR routing & formal DPA (`hi@modelpop.dev`). Media outputs are served through branded `https://modelpop.dev/v1/media/*` URLs.
- **Zero-Install MCP (`v1.1.12` · `mcptry 100/100`, `#1` in Design & Creative)**: `https://modelpop.dev/mcp` (Remote Streamable HTTP, `2025-03-26` w/ tool annotations) or `npx -y modelpop-mcp-server` (Stdio).

---

## Step 1 — Always Discover Live Models & Pricing First

Never hardcode prices or guess whether a model ID is active. Fetch the unauthenticated live JSON feed or run the bundled zero-dependency script:

```bash
node scripts/check-pricing.mjs
node scripts/check-pricing.mjs --filter seedance
node scripts/check-pricing.mjs --reliability
```

Direct endpoints (no API key required):
- Live catalog & billing expressions: `GET https://modelpop.dev/api/pricing`
- 30-day async delivery & `$0` refund ledger: `GET https://modelpop.dev/api/public/reliability`
- Compact docs index: `GET https://modelpop.dev/llms.txt`

---

## Step 2 — Always Send `Idempotency-Key` on Media POSTs

ModelPop enforces server-side `Idempotency-Key` protection on high-value media endpoints:
- `POST /v1/videos`, `POST /v1/video/generations`
- `POST /v1/images/generations`, `POST /v1/images/edits`
- `POST /generations`

Pass a deterministic key per logical generation job (e.g. `Idempotency-Key: job-order-123-shot-2`):
- Concurrent duplicate within 180s → `HTTP 409` (`idempotency_in_progress`)
- Retry within 24h after `2xx` → replays original response with `Idempotency-Replayed: true` and **`$0` duplicate charge**
- `4xx`/`5xx` failure → lock releases automatically so the caller can fix & retry cleanly

---

## Step 3 — Follow Exact Per-Family Payload Contracts

Read [`references/endpoints-and-payloads.md`](./references/endpoints-and-payloads.md) for copy-paste `curl` / SDK payloads. Never mix parameter shapes across video or image families — memorize these mandatory rules:

### Text LLMs
- **OpenAI / Gemini / DeepSeek / Grok**: Use standard OpenAI SDK with `baseURL: "https://modelpop.dev/v1"` (`/v1/chat/completions` or `/v1/responses`). `gpt-6.3-astra` is flat-priced across its full 1.05M context (`$1.80 / $9.00 / $0.09` cache per 1M, no 272K surcharge cliff).
- **Claude (`claude-fable-5-2`, `claude-opus-5-6`, `claude-sonnet-5-6`, `claude-opus-5-5`, `claude-sonnet-5-5`, `claude-haiku-5-5`)**: Supported on **both** native Anthropic `POST /v1/messages` (Anthropic SDK `baseURL: "https://modelpop.dev"`) and OpenAI `POST /v1/chat/completions`. **`claude-fable-5-2`** (`$2.48/$12.40`, `$0.062` cache read, `$3.10`/`$4.96` cache write 5m/1h, default `effort: "high"`), **`claude-opus-5-6`** (`$1.25/$6.25`, `$0.0625` cache read), and **`claude-sonnet-5-6`** (`$0.62/$3.10`, `$0.031` cache read — all **exact -69% vs official**, `1M` context, `128K` output, always-on adaptive thinking) preserve `thinking.signature` byte-for-byte; ModelPop's gateway auto-normalizes legacy `between_tools` / `disabled` / `temperature` payloads for zero HTTP 400s. All three Day-1 models are single-tier early access — configure optional `--fallback-model` (`claude-opus-5-6` / multi-tier `claude-opus-5-5` / `claude-sonnet-5-5`) on `429/5xx`.

### Async Video (`POST /v1/videos` → `GET /v1/videos/{id}` → fallback `GET /v1/videos/{id}/content`)
- **Terminal states**:
  - Success: `completed`, `succeeded`, `success`, `done` — **always check `payload.error` even when `status === "completed"`** (safety moderation blocks can return `completed` + `error.code: "moderation_blocked"` with no video URL).
  - Failure (`$0` auto-refund): `failed`, `fail`, `failure`, `error`, `expired`, `cancelled`, `canceled`.
  - Download: extract `url` / `video_url` / `output_url` from the completed poll payload; if absent, fetch binary MP4 directly from `GET /v1/videos/{id}/content` with `Authorization: Bearer $MODELPOP_API_KEY`.
- **`muse-video-2` (Meta Muse Video 2.0 — 2-Tier Cross-Site Redundant)**:
  - Flat **`$0.032/s`** (`720P` `1280×720` 24fps H.264, `$0.16/5s` — **60% below Meta official `$0.08/s`** & **20% below fal.ai `$0.04/s`**), integer `duration`: `4..30`, supported `aspect_ratio`: `16:9`/`9:16`/`1:1`/`4:3`/`3:4`/`21:9` (**`9:21` is NOT supported**), toggleable native AAC audio (`generate_audio: true/false`, **locked `true` when `first_frame` + `last_frame` are both set**), `first_frame` / `last_frame`, and up to **20 reference images / 5 videos / 5 audios at `$0` extra surcharge** via `POST /v1/videos` (or `/generations`, `/v1/responses`). Typical async queue `~2–6 min` (poll `10–15s`, timeout `>= 20 min`, `Idempotency-Key`, `$0` auto-refund).
- **`seedance-2.6` & `seedance-2.6-flash` (ByteDance Omni-Reference + Native 4K)**:
  - Integer `duration`: `4..30` (`duration=-1` is disabled), native 44.1 kHz stereo audio always included; supports `POST /v1/videos` AND BytePlus-native `/api/v3/contents/generations/tasks`.
  - Resolutions: `seedance-2.6` supports `720p` (`$0.189/s`), `1080p` (`$0.429/s`), and native `4k` (`$0.719/s`; with `video_urls` ref video: deterministic flat `$0.319/$0.699/$1.29/s` per output second, `$0` audio fee; up to `30` images / `10` videos / `10` audios). `seedance-2.6-flash` supports `720p` (`$0.119/s`) and `1080p` (`$0.269/s`; with ref video `$0.199/$0.449/s`; up to `10` images / `5` videos / `5` audios; no 4K).
  - **Multi-Tier Async Queue Expectation**: Graduated to **3-tier cross-site redundancy** with a faster **`~2.5–3 min` pure T2V lane** (`~5–15 min` for 4K/Omni-Ref/peak) — always poll every `10–15s` with client timeout `>= 20 min` and deterministic `Idempotency-Key`.
- **`kling-4.5-preview` (Kling AI 1080P Long Takes — 2-Tier Cross-Site Redundant)**:
  - Flat **`$0.149/s`** (`1080P` only — no 480p/720p), integer `duration`: `4..45` continuous shots, native 44.1 kHz stereo audio, prompt up to 2,500 chars; supports `start_image_url` / `end_image_url` (no reference video/audio). Multi-tier async production queue (`~5–15 min`, poll `10–15s`, timeout `>= 20 min`).
- **`seedance-2.5*` / `seedance-2.0*`**:
  - Use lowercase `resolution` (`480p`, `720p`, `1080p`, or `4k` on multi-tier `seedance-2.5-cn` for 100% native `3840×2160` — zero upscaling), integer `duration`: `4..30` (`4..15` on `seedance-2.0*`) or `-1` auto.
  - **I2V & Multi-Reference Contract (Aligned with Studio & MCP `v1.1.12`)**:
    - For single `first_frame`, pass top-level **`input_reference` + `images`** (omit `metadata.content` and do not force `ratio: "adaptive"`).
    - For multi-reference images without `last_frame`, pass **`images`** ONLY (omit `input_reference` and `metadata.content` so frame #1 is never duplicated).
    - For two-frame **`first_frame` + `last_frame`** transitions (supported across `480p`–`4k`), pass **`metadata.content`** ONLY (omit `input_reference` and `images`).
- **`magi-2` (Sand AI)**:
  - Native `1080P` (`1920×1080`, 25fps) + synchronized 44.1 kHz stereo audio (`generate_audio: true/false`), watermark-free by default (`$0.072/s`).
  - Integer `duration`: `4..30` (`duration=-1` is disabled — always pass an integer seconds value), `ratio` (e.g. `"16:9"`, `"9:16"`), and multimodal reference inputs up to `10` images / `5` videos (`videos`) / `5` audios (`audios`) via public `https://` URLs (`{url, role}` for first/last frame).
- **`MiniMax-H3` / `MiniMax-H3-Max`**:
  - Use uppercase `resolution` (`768P`, `1080P`, `2K` on `MiniMax-H3` `4–15s`; `768P`, `1080P`, `2K`, `4K` on `MiniMax-H3-Max` `4–30s`).
  - Reference videos are supported on **`MiniMax-H3-Max` ONLY** (not standard `MiniMax-H3`) and bill per input video second at the output resolution rate (`+$0.076–$0.144/s`).
  - Pass aspect ratio in **`metadata.ratio`** (top-level `ratio` alone is ignored).
  - For single first-frame I2V, use `input_reference`. For multi-image (`first_frame` + `last_frame` + `reference_image`) or ref videos, use **`metadata.content` ONLY** — **never send `input_reference` alongside `metadata.content`** (prevents duplicating frame #1) and cap total images to `9` (`MiniMax-H3` includes all 9 free; `H3-Max` includes 5 free, `+$0.032` each extra).
- **`happywan` (Alibaba Wan 4)**:
  - Uppercase `resolution` (`480P`, `720P`, `1080P`), integer `duration`: **`4..45`** (no `-1` auto), `audio: true/false`, `output_format: "mp4"`. Reference/edit input video seconds bill at the same per-second rate as output.
  - `first_frame`, `last_frame`, and `reference_images` **must be public `https://` URLs** (inline `data:image/...` base64 URIs are rejected). **Never mix** `first_frame`/`last_frame` with different `reference_images` URLs, reference videos, or reference audios, and never send `last_frame` without `first_frame`.
- **`wan3.0-video` / `wan3.0-video-prime`**:
  - Uppercase `resolution` (`480P`, `720P`, `1080P`), `duration`: `-1` (smart auto) or `2..30`.
  - **Never mix** `first_frame`/`last_frame` with `reference_image` in the same request, and **never send `last_frame` without `first_frame`**. Multi-frame or reference-image calls use `metadata.input.media` (`[{"type":"first_frame"|"last_frame"|"reference_image","url":"..."}]`) + `images`.
- **`grok-imagine-video-1.5`**:
  - Lowercase `resolution` (`480p`, `720p`, `1080p`), `aspect_ratio` (do not send `"adaptive"`), `generate_audio: true/false`.
  - Use `image` (+ optional `last_frame`) for frame-guided I2V, OR `reference_images` (480p/720p only, not 1080p) for reference-to-video. **Never send `input_reference` together with `reference_images` / `images`**.

### Image Generation & Editing
- **`gpt-image-2.6-flare` / `sunburst`, `nano-banana-2.1` / `pro` / `3`**:
  - Text-to-image: `POST /v1/images/generations` with `resolution` (`1K`/`2K`/`4K`) and `aspect_ratio`.
  - Image editing: `POST /v1/images/edits` (multipart binary upload using `image` for single or `image[]` for multi-ref — up to `14` reference images on `nano-banana-3` — or JSON). When requesting `2K`/`4K` edits, pass **`resolution` + `imageSize` + `quality`** together so clarity is preserved across multipart routes.
- **`Seedream5.5` / `Seedream5.0pro`**:
  - Always set `n: 1` and pass `size` (`1K`, `1.5K`, `2K`, or exact 64-aligned `WxH` up to `2K`; `Seedream5.5` supports 1K/1.5K/2K only — no 4K; `resolution`/`aspect_ratio` are not read by Seedream).
  - For image editing, pass reference image(s) via **`image`** (single URL string or array of URLs — never `images`).
- **Midjourney (No Discord Required)**:
  - **Sync V9 (`midjourney-imagine-v9`)**: `POST /v1/images/generations` — returns **4 pre-split zero-watermark PNGs per call** (`$0.049/img × 4 = $0.196/call` 1K incl. `--thinking` & `--q 2` at `$0` extra; `$0.075/img × 4 = $0.300/call` native 2K `--hd` or `resolution: "2K"`; omit `n` or pass `n=1`/`n=4`; up to 4 reference images supported; `4K` & invalid `n` rejected pre-flight at `$0`; `~90–140s` typical latency).
  - **Async grid (`midjourney-imagine`)**: `POST /generations` → poll `GET /generations/{id}` (`$0.045/grid`, text-to-image only — no reference images).
  - **Sync V8.2 (`midjourney-imagine-v8.2`)**: `POST /v1/images/generations` (returns 4 images = `$0.18/call` 1K, `$0.224/call` 2K `--hd`, supports `--sref` & reference images).
  - **Sync V7 (`midjourney-imagine-v7`)**: `POST /v1/images/generations` (1K `$0.045/img`; omit unsupported `--hd`, `--cref`, `--stop` flags).

---

## Step 4 — Troubleshooting Checklist

1. **Seedance I2V frame not taking effect or returning 400?** Use `input_reference` + `images` for single-frame / reference-only calls (without forcing `"adaptive"`), and use `metadata.content` (`first_frame` + `last_frame`) for two-frame transitions.
2. **Duplicate frame or unexpected extra image charge on MiniMax-H3-Max?** Remove top-level `input_reference` whenever `metadata.content` is present.
3. **Seedream returning HTTP 400 or unexpected 2K charge?** Set `n: 1`, use `size` (`1K`/`1.5K`/`2K` or `WxH`), and pass references in `image` (not `images`).
4. **Completed video poll has no `video_url`?** First inspect `payload.error` (e.g. `moderation_blocked`); if no error, download directly via `GET /v1/videos/{id}/content`.
5. **Network timeout during POST?** Retry with the exact same `Idempotency-Key` header — `2xx` responses replay for 24h at `$0` extra cost.
6. **Need copy-ready verified prompts & per-model API recipes?** Fetch any of the 13 ModelPop Prompt Hubs (110 recipes) as clean Markdown via `curl -H "Accept: text/markdown" https://modelpop.dev/prompts/model/<family>` (`seedance-2.6`, `kling-4.5`, `magi-2`, `happywan`, `nano-banana`, `seedance-2.5`, `minimax-h3`, `gpt-image-2.6`, `wan-3.0`, `grok-1.5`, `seedream-5.5`, `midjourney`, `llm-agents`).
