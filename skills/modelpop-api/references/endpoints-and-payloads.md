# ModelPop AI — Verified Endpoints & Per-Family Payloads

All examples assume:
- `MODELPOP_API_KEY` is set in your environment (`https://modelpop.dev` dashboard)
- Base URL is `https://modelpop.dev`

Always run `node ../scripts/check-pricing.mjs` or `curl -s https://modelpop.dev/api/pricing` to confirm live enabled models and current USD rates.

---

## 1. Text LLMs (OpenAI-Compatible & Native Anthropic)

### OpenAI SDK / `/v1/chat/completions` (`gpt-6.3-astra`, `gemini-4-argon`, `deepseek-v4-pro`, `grok-4.7`)

```bash
curl -sS https://modelpop.dev/v1/chat/completions \
  -H "Authorization: Bearer $MODELPOP_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "model": "gpt-6.3-astra",
    "messages": [
      {"role": "user", "content": "Summarize our quarterly telemetry in 3 bullet points."}
    ]
  }'
```

### Anthropic Native `/v1/messages` (`claude-fable-5-2`, `claude-opus-5-6`, `claude-sonnet-5-6`, `claude-opus-5-5`, `claude-sonnet-5-5`, `claude-haiku-5-5`)

```bash
curl -sS https://modelpop.dev/v1/messages \
  -H "x-api-key: $MODELPOP_API_KEY" \
  -H "anthropic-version: 2023-06-01" \
  -H "Content-Type: application/json" \
  -d '{
    "model": "claude-sonnet-5-6",
    "max_tokens": 4096,
    "thinking": {"type": "adaptive"},
    "output_config": {"effort": "medium"},
    "messages": [
      {"role": "user", "content": "Write a TypeScript retry wrapper honoring Idempotency-Key."}
    ]
  }'
```

*(Claude models also work on `/v1/chat/completions`. `claude-fable-5-2` (`$2.48/$12.40`, `$0.062` cache, default `effort: "high"`), `claude-opus-5-6` (`$1.25/$6.25`, `$0.0625` cache), and `claude-sonnet-5-6` (`$0.62/$3.10`, `$0.031` cache) are all exact `-69%` vs official with `1M` ctx / `128K` out; legacy `between_tools`/`disabled` thinking configs are auto-normalized by the gateway for zero-400 upgrades.)*

---

## 2. Async Video Generation (`POST /v1/videos`)

Always include `Idempotency-Key` on `POST /v1/videos` so client/network retries within 24 hours replay at `$0` duplicate cost (`Idempotency-Replayed: true`).

### A0. Meta Muse Video 2.0 (`muse-video-2`), Seedance 2.6 / 2.6-Flash (Omni-Ref + Native 4K) & Kling 4.5 Preview (`1080P` 4–45s)

**Rules (Aligned with Studio, OpenAPI & MCP `v1.1.12`)**:
- **`muse-video-2` (Meta Muse Video 2.0 · `$0.032/s` `-60%` vs Meta official)**: native `720P` (`1280×720` 24fps H.264), integer `duration` `4..30`, supported `aspect_ratio` `16:9`/`9:16`/`1:1`/`4:3`/`3:4`/`21:9` (`9:21` unsupported), toggleable native audio (`generate_audio: true/false`; locked `true` when both `first_frame` and `last_frame` are set), `first_frame` / `last_frame`, and up to **20 images / 5 videos / 5 audios at `$0` extra surcharge**; 2-tier cross-site redundancy, async queue `~2–6 min` (poll `10–15s`, timeout `>= 20 min`).
- **`seedance-2.6` / `seedance-2.6-flash` (3-Tier Cross-Site Redundant)**: integer `duration` `4..30` (no `-1`), native stereo audio always on, deterministic per-output-second billing even with `video_urls` (`@Video1`, up to `30` images / `10` videos / `10` audios on `2.6`; `10/5/5` on `2.6-flash`; `4k` on `2.6` only).
- **`kling-4.5-preview` (2-Tier Cross-Site Redundant)**: flat `1080P` (`$0.149/s`), integer `duration` `4..45`, native stereo audio, `start_image_url` / `end_image_url` only (no ref video/audio).
- **Async production render queue**: Seedance 2.6 pure T2V lane runs **`~2.5–3 min`** (`~5–15 min` for 4K / Omni-Ref / 45s Kling takes); poll `GET /v1/videos/$TASK_ID` every `10–15s` with client timeout `>= 20 min` and `Idempotency-Key`.

```bash
# Meta Muse Video 2.0 ($0.032/s flat 720P, toggleable audio, $0 ref surcharge)
curl -sS https://modelpop.dev/v1/videos \
  -H "Authorization: Bearer $MODELPOP_API_KEY" \
  -H "Content-Type: application/json" \
  -H "Idempotency-Key: muse2-shot-001" \
  -d '{
    "model": "muse-video-2",
    "prompt": "Warm sunrise dolly shot over a misty pine coastline with gentle ocean waves",
    "duration": 5,
    "resolution": "720P",
    "aspect_ratio": "16:9",
    "generate_audio": true
  }'

# Seedance 2.6 Omni-Reference (1080p/4K + @Video1 reference video)
curl -sS https://modelpop.dev/v1/videos \
  -H "Authorization: Bearer $MODELPOP_API_KEY" \
  -H "Content-Type: application/json" \
  -H "Idempotency-Key: seedance26-omni-001" \
  -d '{
    "model": "seedance-2.6",
    "prompt": "Keep the camera choreography from @Video1 while transferring lighting to misty dawn alpine pines, crisp stereo wind ambience",
    "duration": 6,
    "resolution": "1080p",
    "aspect_ratio": "16:9",
    "images": ["https://example.com/subject-ref.png"],
    "video_urls": ["https://example.com/motion-ref.mp4"]
  }'

# Kling 4.5 Preview (1080P continuous 4-45s shot with start/end frames)
curl -sS https://modelpop.dev/v1/videos \
  -H "Authorization: Bearer $MODELPOP_API_KEY" \
  -H "Content-Type: application/json" \
  -H "Idempotency-Key: kling45-shot-001" \
  -d '{
    "model": "kling-4.5-preview",
    "prompt": "Continuous 15-second tracking shot gliding from sunlit courtyard into a quiet lantern-lit teahouse, natural footsteps and wind chimes",
    "duration": 15,
    "resolution": "1080P",
    "aspect_ratio": "16:9",
    "start_image_url": "https://example.com/courtyard-start.png",
    "end_image_url": "https://example.com/teahouse-end.png"
  }'
```

### A. Seedance 2.5 (`seedance-2.5-cn` Native 4K / `seedance-2.5-flash` / `seedance-2.5`)

**Rules (Aligned with Studio & MCP `v1.1.12`)**:
- Single `first_frame`: pass `input_reference` + `images` (omit `metadata.content`, do not force `"adaptive"`). Multi-reference without `last_frame`: pass `images` ONLY (omit `input_reference` and `metadata.content`).
- Two-frame `first_frame` + `last_frame` transition (works across `480p`–`4k`): pass `metadata.content` ONLY with `first_frame` and `last_frame` entries (omit `input_reference` and `images`). Integer duration `4..30` (`4..15` on `seedance-2.0*`) or `-1` auto.

```bash
# Single first-frame I2V (preferred for single frame or multi-ref without last_frame)
curl -sS https://modelpop.dev/v1/videos \
  -H "Authorization: Bearer $MODELPOP_API_KEY" \
  -H "Content-Type: application/json" \
  -H "Idempotency-Key: seedance-shot-001" \
  -d '{
    "model": "seedance-2.5-cn",
    "prompt": "Slow dolly-in across a neon-lit rain street, cinematic 35mm film grain",
    "duration": 5,
    "seconds": "5",
    "resolution": "4k",
    "ratio": "16:9",
    "generate_audio": true,
    "input_reference": "https://example.com/first-frame.png",
    "images": ["https://example.com/first-frame.png"]
  }'

# Two-frame first_frame + last_frame transition (480p–4k)
curl -sS https://modelpop.dev/v1/videos \
  -H "Authorization: Bearer $MODELPOP_API_KEY" \
  -H "Content-Type: application/json" \
  -H "Idempotency-Key: seedance-twoframe-001" \
  -d '{
    "model": "seedance-2.5-flash",
    "prompt": "Smooth camera push transitioning from dusk alley to rooftop sunrise",
    "duration": 5,
    "seconds": "5",
    "resolution": "480p",
    "ratio": "16:9",
    "generate_audio": true,
    "metadata": {
      "resolution": "480p",
      "ratio": "16:9",
      "generate_audio": true,
      "content": [
        {"type": "image_url", "image_url": {"url": "https://example.com/first-frame.png"}, "role": "first_frame"},
        {"type": "image_url", "image_url": {"url": "https://example.com/last-frame.png"}, "role": "last_frame"}
      ]
    }
  }'
```

### B. MiniMax-H3 / MiniMax-H3-Max (Up to 9 Free Reference Images on `MiniMax-H3`)

**Rules**:
- `MiniMax-H3` supports `768P`/`1080P`/`2K` and `4–15s` (no `4K`, no reference video); `MiniMax-H3-Max` supports `768P`/`1080P`/`2K`/`4K`, `4–30s`, and reference video billed per input second at output resolution rate (`+$0.076–$0.144/s`).
- Pass aspect ratio in `metadata.ratio` (top-level `ratio` alone is ignored).
- Single first-frame: pass `input_reference`.
- Multi-image (`first_frame` + `last_frame` + `reference_image`) or ref videos: pass `metadata.content` ONLY (**never** include `input_reference` alongside `metadata.content`, max 9 total images).

```bash
curl -sS https://modelpop.dev/v1/videos \
  -H "Authorization: Bearer $MODELPOP_API_KEY" \
  -H "Content-Type: application/json" \
  -H "Idempotency-Key: h3-character-shot-001" \
  -d '{
    "model": "MiniMax-H3",
    "prompt": "Anime protagonist turns toward the camera in golden-hour wind",
    "duration": 6,
    "seconds": "6",
    "resolution": "1080P",
    "ratio": "16:9",
    "metadata": {
      "ratio": "16:9",
      "content": [
        {"type": "image_url", "image_url": {"url": "https://example.com/char-front.png"}, "role": "reference_image"},
        {"type": "image_url", "image_url": {"url": "https://example.com/char-side.png"}, "role": "reference_image"}
      ]
    }
  }'
```

### C. Sand AI Magi-2 (`magi-2` — 1080p Native Audio-Video, 4–30s Integer)

**Rules**:
- Integer `duration` between `4` and `30` seconds only (`duration: -1` smart auto is NOT supported).
- Native `1080P` (`1920x1080`, 25fps) + synchronized 44.1 kHz stereo audio (`generate_audio: true`), `$0.072/s` (`10%` below Sand AI official `$0.08/s` & `28%` below fal.ai `$0.10/s`).
- Supports up to 10 images (`images: [{url, role}]` where `role` is `first_frame` / `last_frame` / `reference_image`), 5 videos, and 5 audio references — all media inputs MUST be public `https://` URLs (no inline `data:` base64).

```bash
curl -sS https://modelpop.dev/v1/videos \
  -H "Authorization: Bearer $MODELPOP_API_KEY" \
  -H "Content-Type: application/json" \
  -H "Idempotency-Key: magi2-shot-001" \
  -d '{
    "model": "magi-2",
    "prompt": "Rainy neon Tokyo back-alley ramen chef tossing sizzling noodles in a wok, smooth 35mm dolly-in, synchronized wok sizzle and rain ambience, no background music",
    "duration": 6,
    "seconds": "6",
    "resolution": "1080P",
    "ratio": "16:9",
    "generate_audio": true,
    "images": [
      {"url": "https://example.com/start-frame.png", "role": "first_frame"}
    ]
  }'
```

### D. HappyWan (`happywan` — Alibaba Wan 4, 4–45s Integer)

**Rules**: Integer `duration` `4..45` (no `-1` auto). `first_frame`, `last_frame`, and `reference_images` MUST be public `https://` URLs (inline `data:image/...` base64 URIs are not accepted). Never mix `first_frame`/`last_frame` with different `reference_images` URLs, reference videos, or reference audios. Reference/edit input video seconds bill at the same per-second rate as output.

```bash
curl -sS https://modelpop.dev/v1/videos \
  -H "Authorization: Bearer $MODELPOP_API_KEY" \
  -H "Content-Type: application/json" \
  -H "Idempotency-Key: happywan-shot-001" \
  -d '{
    "model": "happywan",
    "prompt": "Continuous tracking shot through an alpine pine forest at sunrise",
    "duration": 5,
    "seconds": "5",
    "resolution": "720P",
    "ratio": "16:9",
    "audio": true,
    "output_format": "mp4",
    "first_frame": "https://example.com/forest-start.jpg"
  }'
```

### E. Wan 3.0 (`wan3.0-video` / `wan3.0-video-prime`)

**Rules**:
- Supports `duration: -1` (smart auto) or `2..30`.
- Never mix `first_frame`/`last_frame` with `reference_image` in the same request, and never send `last_frame` without `first_frame`.

```bash
curl -sS https://modelpop.dev/v1/videos \
  -H "Authorization: Bearer $MODELPOP_API_KEY" \
  -H "Content-Type: application/json" \
  -H "Idempotency-Key: wan3-shot-001" \
  -d '{
    "model": "wan3.0-video",
    "prompt": "Smooth morph transition from dusk skyline to starlit night",
    "duration": 5,
    "seconds": "5",
    "resolution": "720P",
    "ratio": "16:9",
    "audio": true,
    "images": [
      "https://example.com/start.png",
      "https://example.com/end.png"
    ],
    "metadata": {
      "input": {
        "media": [
          {"type": "first_frame", "url": "https://example.com/start.png"},
          {"type": "last_frame", "url": "https://example.com/end.png"}
        ]
      }
    }
  }'
```

### F. Grok Imagine Video 1.5 (`grok-imagine-video-1.5`)

**Rules**:
- Use `image` (+ optional `last_frame`) for frame-guided I2V, OR `reference_images` (480p/720p only — not 1080p) for reference-to-video.
- Never pass `input_reference` alongside `reference_images` / `images`.

```bash
curl -sS https://modelpop.dev/v1/videos \
  -H "Authorization: Bearer $MODELPOP_API_KEY" \
  -H "Content-Type: application/json" \
  -H "Idempotency-Key: grok-shot-001" \
  -d '{
    "model": "grok-imagine-video-1.5",
    "prompt": "Product turntable shot on matte black slate with crisp rim lighting",
    "duration": 5,
    "seconds": "5",
    "resolution": "720p",
    "aspect_ratio": "16:9",
    "generate_audio": true,
    "image": "https://example.com/product.png"
  }'
```

### G. Polling & Fallback Content Download

```bash
# 1. Poll task status (check payload.error even if status == "completed"!)
curl -sS "https://modelpop.dev/v1/videos/$TASK_ID" \
  -H "Authorization: Bearer $MODELPOP_API_KEY"

# 2. Fallback binary download if no direct video_url is returned in the poll JSON
curl -sSL "https://modelpop.dev/v1/videos/$TASK_ID/content" \
  -H "Authorization: Bearer $MODELPOP_API_KEY" \
  -o output.mp4
```

---

## 3. Image Generation, Editing & Midjourney

### A. GPT Image 2.6 & Nano Banana (Text-to-Image + Multipart Edit)

```bash
# Text-to-image (gpt-image-2.6-flare / sunburst / nano-banana-2.1 / pro / 3)
curl -sS https://modelpop.dev/v1/images/generations \
  -H "Authorization: Bearer $MODELPOP_API_KEY" \
  -H "Content-Type: application/json" \
  -H "Idempotency-Key: img-flare-001" \
  -d '{
    "model": "gpt-image-2.6-flare",
    "prompt": "Minimalist isometric studio product photo of ceramic headphones, soft daylight",
    "resolution": "2K",
    "aspect_ratio": "1:1",
    "n": 1
  }'

# Image edit (include resolution + imageSize + quality together for 2K/4K multipart edits)
curl -sS https://modelpop.dev/v1/images/edits \
  -H "Authorization: Bearer $MODELPOP_API_KEY" \
  -H "Idempotency-Key: img-edit-001" \
  -F "model=nano-banana-pro" \
  -F "prompt=Replace the studio background with a sunlit concrete gallery" \
  -F "resolution=2K" \
  -F "imageSize=2K" \
  -F "quality=2K" \
  -F "image=@input.png;type=image/png"
```

### B. Seedream (`Seedream5.5` / `Seedream5.0pro`)

**Rules**: Always set `n: 1`, use `size` (`1K`, `1.5K`, `2K`, or exact 64-aligned `WxH` up to `2K`), and pass reference image(s) in `image` (URL string or array of URLs, never `images`).

```bash
curl -sS https://modelpop.dev/v1/images/generations \
  -H "Authorization: Bearer $MODELPOP_API_KEY" \
  -H "Content-Type: application/json" \
  -H "Idempotency-Key: seedream-001" \
  -d '{
    "model": "Seedream5.5",
    "prompt": "Editorial fashion portrait in warm architectural shadows",
    "size": "2048x2048",
    "n": 1
  }'
```

### C. Midjourney (No Discord Required)

```bash
# Sync V9 — 4 pre-split zero-watermark PNGs/call ($0.049×4 = $0.196 1K incl. --thinking/$0 extra; $0.075×4 = $0.300 2K --hd; omit n or n=1/n=4; up to 4 ref imgs; 4K rejected at $0)
curl -sS https://modelpop.dev/v1/images/generations \
  -H "Authorization: Bearer $MODELPOP_API_KEY" \
  -H "Content-Type: application/json" \
  -H "Idempotency-Key: mj-v9-001" \
  -d '{
    "model": "midjourney-imagine-v9",
    "prompt": "Brutalist coastal library at blue hour --ar 16:9 --hd --thinking"
  }'

# Async 4-image grid ($0.045/grid, text-to-image only)
curl -sS https://modelpop.dev/generations \
  -H "Authorization: Bearer $MODELPOP_API_KEY" \
  -H "Content-Type: application/json" \
  -H "Idempotency-Key: mj-async-001" \
  -d '{
    "model": "midjourney-imagine",
    "prompt": "Brutalist coastal library at blue hour --ar 16:9",
    "n": 1
  }'
# Poll: GET https://modelpop.dev/generations/$TASK_ID

# Sync V8.2 ($0.045/img = $0.18/4-img call at 1K; $0.056/img = $0.224/call with --hd 2K)
curl -sS https://modelpop.dev/v1/images/generations \
  -H "Authorization: Bearer $MODELPOP_API_KEY" \
  -H "Content-Type: application/json" \
  -H "Idempotency-Key: mj-v82-001" \
  -d '{
    "model": "midjourney-imagine-v8.2",
    "prompt": "Brutalist coastal library at blue hour --ar 16:9 --hd"
  }'
```

*(For `midjourney-imagine-v7`, omit `--hd`, `--cref`, and `--stop` — unsupported flags fail fast at `$0` charge.)*
