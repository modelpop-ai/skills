# ModelPop AI (ModelPopAI) — Agent Skills

Official [Agent Skills](https://agentskills.io) for **[ModelPop AI (ModelPopAI)](https://modelpop.dev/)** — one OpenAI-compatible & native multimodal API gateway for frontier LLMs, video generation, image generation, and Midjourney (no Discord required).

Teach **Claude Code**, **Cursor**, **Codex**, **OpenClaw**, **GitHub Copilot**, and **Antigravity** how to discover live pricing, pick cost-optimal multi-region models, build exact per-family video/image payloads, and use `Idempotency-Key` retry protection without duplicate charges.

---

## Install (1 Command)

```bash
npx skills add modelpop-ai/skills
```

Or install from [**skills-hub.ai** (`Security Grade A · 100/100`, `Quality 100`)](https://skills-hub.ai/skills/modelpop-api) across 8 AI coding platforms:

```bash
npx @skills-hub-ai/cli install modelpop-api
```

Or install manually by copying [`skills/modelpop-api`](./skills/modelpop-api) into your agent's skills directory:
- **Claude Code**: `~/.claude/skills/modelpop-api/` or `.claude/skills/modelpop-api/`
- **Cursor**: `.cursor/skills/modelpop-api/`
- **Codex / Antigravity / OpenClaw**: `.agents/skills/modelpop-api/`

### Optional: Connect Live ModelPop Tools via MCP

Zero-install Remote Streamable HTTP MCP (`https://modelpop.dev/mcp`):

```bash
claude mcp add --transport http modelpop https://modelpop.dev/mcp \
  --header "Authorization: Bearer $MODELPOP_API_KEY"
```

Or local Stdio MCP:

```bash
npx -y modelpop-mcp-server
```

---

## Included Skills

| Skill | Path | What It Teaches Your Coding Agent |
| :--- | :--- | :--- |
| **`modelpop-api`** | [`skills/modelpop-api/SKILL.md`](./skills/modelpop-api/SKILL.md) | Live `/api/pricing` discovery (`scripts/check-pricing.mjs`), OpenAI/Anthropic/Gemini LLM routing (`claude-fable-5-2`, `claude-opus-5-6`, `claude-sonnet-5-6`, `gpt-6.3-astra`), exact verified payloads for `Meta Muse Video 2.0` (`muse-video-2` `$0.032/s`, 20 imgs/5 videos/5 audios `$0` extra, 2-tier redundancy), `Seedance 2.6 / 2.6-Flash` (native 4K + full Omni-Ref `video_urls`/`audio_urls`), `Kling 4.5 Preview` (`1080P` 4–45s), `Magi-2` (Sand AI 1080P stereo audio), `Seedance 2.5` (multi-tier native 4K `-cn`), `MiniMax-H3` (`4–15s`, 9 free ref images) / `H3-Max` (`4–30s`, 4K + ref video per-second), `HappyWan` (`4–45s`), `Wan 3.0`, `Grok Imagine Video 1.5`, `GPT Image 2.6`, `Nano Banana 3` (14-ref edits), `Seedream`, & `midjourney-imagine-v9` (4 pre-split PNGs/call, `$0.196` 1K / `$0.300` 2K `--hd`) / `v8.2` / `v7` / async, `Idempotency-Key` 24h `$0`-duplicate-charge replay, and `/v1/videos/{id}/content` download fallback. |

---

## Live Pricing Snapshot (Pay-As-You-Go · `$0/mo` · `0%` Top-Up Fee · `$0` Failed Tasks)

> Always check live `https://modelpop.dev/api/pricing` or run `node skills/modelpop-api/scripts/check-pricing.mjs` before quoting or deploying. One-time prepaid packs start at **`$5`** (`$5` / `$20` / `$50` / `$100`) via **Waffo Pancake MoR** (Visa, Mastercard, AMEX, JCB, Apple Pay, Google Pay, Alipay, WeChat Pay & local wallets).

| Modality | Model ID | ModelPop Live Rate | Notes |
| :--- | :--- | :--- | :--- |
| **Text LLM** | `gpt-6.3-astra` | `$1.80` in / `$9.00` out / `$0.09` cache per 1M | Flat across 1.05M context (`-77.5%` vs official); `/v1/chat/completions` & `/v1/responses` |
| **Text LLM** | `claude-fable-5-2` / `claude-opus-5-6` / `claude-sonnet-5-6` (`5-5` multi-tier) | Fable 5.2 `$2.48/$12.40` (`$0.062` cache) · Opus `$1.25/$6.25` (`$0.0625` cache) · Sonnet `$0.62/$3.10` (`$0.031` cache) per 1M | **`-69%` vs official** · `1M` ctx / `128K` out / adaptive thinking (auto-normalizes legacy `between_tools`/`disabled` zero-400) · native `/v1/messages` + `/v1/chat/completions` |
| **Text LLM** | `gemini-4-argon` / `deepseek-v4-pro` | `$0.52/$2.60` · `$0.35/$1.05` per 1M | OpenAI-compatible & native Gemini routes |
| **Video** | `muse-video-2` (Meta Muse Video 2.0) | `$0.032/s` flat (`720P` `1280×720`, `$0.16/5s`) | `4–30s` int, toggleable native audio (`generate_audio`), up to **20 imgs / 5 videos / 5 audios `$0` extra** (`-60%` vs Meta `$0.08/s` / `-20%` vs fal `$0.04/s`; 2-tier redundancy, async queue `~2–6 min`) |
| **Video** | `seedance-2.6` / `seedance-2.6-flash` | `2.6`: `$0.189/$0.429/$0.719/s` (720p/1080p/4K) · `Flash`: `$0.119/$0.269/s` (w/ ref video flat `$0.319/$0.699/$1.29/s` & `$0.199/$0.449/s`) | **3-tier redundancy** (`~2.5–3 min` pure T2V lane; `~5–15 min` 4K/Omni-Ref), `4–30s` int, native stereo audio, full Omni-Ref (`video_urls` `@Video1`, `≤30` imgs on `2.6`); `-25%–33%` vs BytePlus |
| **Video** | `kling-4.5-preview` | `$0.149/s` flat (`1080P` only) | **2-tier cross-site redundancy**, `4–45s` continuous shots, native stereo audio, `start_image_url`/`end_image_url` (`-24%` promo / `-39%` list) |
| **Video** | `magi-2` (Sand AI) | `$0.072/s` (1080P native audio-video) | Integer `4–30s`, watermark-free, up to 10 imgs / 5 videos / 5 audios (`-10%` vs official, `-28%` vs fal.ai) |
| **Video** | `MiniMax-H3` / `MiniMax-H3-Max` | `$0.037 / $0.049 / $0.061/s` (768P–2K) | `4–15s` & up to 9 reference images free on `MiniMax-H3`; `4–30s`, `4K` (`$0.144/s`) & reference video (billed per input second at output rate) on `H3-Max` |
| **Video** | `seedance-2.5-cn` / `seedance-2.5-flash` | `~$0.119/s` (Flash 720p) · `~$0.62/s` (`-cn` native 4K) | Multi-tier verified 100% native `3840×2160` on `-cn` (zero upscaling); `input_reference + images` (1 frame) / `images` (multi-ref) / `metadata.content` (2-frame) |
| **Video** | `grok-imagine-video-1.5` | `$0.029` (480p) · `$0.049` (720p) · `$0.088/s` (1080p) | Native audio; `image` + `last_frame` or `reference_images` |
| **Video** | `happywan` / `wan3.0-video` | `$0.028/$0.056/$0.112/s` · `$0.029/$0.058/$0.116/s` | `happywan`: integer `4–45s` (ref/edit input video billed at output rate); `wan3.0-video`: `2–30s` or `-1` auto; native audio included |
| **Image** | `gpt-image-2.6-flare` / `sunburst` | `$0.011` (1K/2K) · `$0.015` (4K) / `$0.012–$0.016` | `/v1/images/generations` & `/v1/images/edits` (`79%–90%` off official) |
| **Image** | `nano-banana-2.1` / `nano-banana-pro` / `nano-banana-3` | `$0.018–$0.022` · `$0.024–$0.0295` · `$0.019–$0.024` | Native 1K/2K/4K tiers |
| **Image** | `Seedream5.5` / `Seedream5.0pro` | `$0.017/$0.029` · `$0.029/$0.058` | Explicit `size` (`1K`/`1.5K`/`2K` or `WxH`; no 4K on 5.5), `n=1` |
| **Image** | `midjourney-imagine-v9` | **`$0.049/img × 4 = $0.196/call`** 1K (`--thinking`/`--q 2` `$0`) · **`$0.075/img × 4 = $0.300/call`** 2K `--hd` | Sync **4 pre-split zero-watermark PNGs/call** (omit `n` or `n=1`/`n=4`; up to 4 ref imgs; `4K` rejected at `$0`; No Discord) |
| **Image** | `midjourney-imagine` / `v8.2` / `v7` | `$0.045/grid` (async) · `$0.045/img` 1K (`$0.056/img` 2K `--hd`) | Sync 4-image calls (`$0.18`/`$0.224`) or async 4-image grid; No Discord account required |

---

## Verified Model Prompt & Production API Spec Hubs (Markdown-Ready for Agents)

Fetch any of the **13 hubs** below directly in your coding agent with `Accept: text/markdown` (**110 copy-ready recipes** · exact USD pricing & parameter guardrails):
- **Full Library:** [`https://modelpop.dev/prompts`](https://modelpop.dev/prompts)
- **Video Hubs:** [`seedance-2.6`](https://modelpop.dev/prompts/model/seedance-2.6) (`$0.189/$0.429/$0.719/s`) · [`kling-4.5`](https://modelpop.dev/prompts/model/kling-4.5) (`$0.149/s`, 4–45s) · [`magi-2`](https://modelpop.dev/prompts/model/magi-2) (`$0.072/s`) · [`happywan`](https://modelpop.dev/prompts/model/happywan) (`$0.028–$0.112/s`) · [`seedance-2.5`](https://modelpop.dev/prompts/model/seedance-2.5) (`~$0.119–$0.622/s`) · [`minimax-h3`](https://modelpop.dev/prompts/model/minimax-h3) (`$0.037–$0.061/s`) · [`wan-3.0`](https://modelpop.dev/prompts/model/wan-3.0) · [`grok-1.5`](https://modelpop.dev/prompts/model/grok-1.5)
- **Image & LLM Hubs:** [`nano-banana`](https://modelpop.dev/prompts/model/nano-banana) (`$0.018–$0.0295`) · [`gpt-image-2.6`](https://modelpop.dev/prompts/model/gpt-image-2.6) (`$0.011–$0.016`) · [`seedream-5.5`](https://modelpop.dev/prompts/model/seedream-5.5) · [`midjourney`](https://modelpop.dev/prompts/model/midjourney) · [`llm-agents`](https://modelpop.dev/prompts/model/llm-agents)

---

## Ecosystem & Verification Links

- **Docs, Studio & Interactive Pricing**: [modelpop.dev/studio](https://modelpop.dev/studio) (Live Web AI Studio) · [modelpop.dev/docs](https://modelpop.dev/docs/) · [modelpop.dev/pricing](https://modelpop.dev/pricing) · [modelpop.dev/calculator](https://modelpop.dev/calculator)
- **Live Machine-Readable Feeds**: [`/api/pricing`](https://modelpop.dev/api/pricing) · [`/api/public/reliability`](https://modelpop.dev/api/public/reliability) · [`/llms.txt`](https://modelpop.dev/llms.txt) · [`/llms-zh.txt`](https://modelpop.dev/llms-zh.txt)
- **Official Integrations**:
  - Remote & Stdio MCP (`v1.1.12` · **mcptry `100/100`, `#1` in Design & Creative**): [modelpop-ai/modelpop-mcp-server](https://github.com/modelpop-ai/modelpop-mcp-server) (`npx -y modelpop-mcp-server`)
  - Standalone Zero-Dependency SDKs (9 MIT repos): [`claude-opus-5-6-api`](https://github.com/modelpop-ai/claude-opus-5-6-api) · [`gpt-6-3-astra-api`](https://github.com/modelpop-ai/gpt-6-3-astra-api) · [`seedance-2-6-api`](https://github.com/modelpop-ai/seedance-2-6-api) · [`kling-4-5-api`](https://github.com/modelpop-ai/kling-4-5-api) · [`minimax-h3-api`](https://github.com/modelpop-ai/minimax-h3-api) · [`magi-2-api`](https://github.com/modelpop-ai/magi-2-api) · [`happywan-api`](https://github.com/modelpop-ai/happywan-api) · [`midjourney-rest-api`](https://github.com/modelpop-ai/midjourney-rest-api) · [`nano-banana-3-api`](https://github.com/modelpop-ai/nano-banana-3-api)
  - ComfyUI Custom Nodes (**Registered in ComfyUI Manager — 1-Click Install**, `v1.0.4`): [modelpop-ai/comfyui-modelpop](https://github.com/modelpop-ai/comfyui-modelpop)
  - n8n Community Node (`v1.0.7` on npm — Meta Muse Video 2.0, Seedance 2.6, Kling 4.5, Magi-2, HappyWan 4–45s & 21m async queue): [modelpop-ai/n8n-nodes-modelpop](https://github.com/modelpop-ai/n8n-nodes-modelpop) (`n8n-nodes-modelpop`)
  - Code Examples & `fal.subscribe()` / `replicate.run()` Adapters: [modelpop-ai/modelpop-examples](https://github.com/modelpop-ai/modelpop-examples)
  - Daily Open Price Benchmarks: [modelpop-ai/benchmarks](https://github.com/modelpop-ai/benchmarks)

## License

MIT — see [`LICENSE`](./LICENSE).
