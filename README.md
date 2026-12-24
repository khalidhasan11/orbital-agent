# Orbital Agent

**A small floating AI assistant for your Windows laptop.** Orbital lives as a
cute pill at the top of your screen. Talk to it or type to it — in English,
বাংলা, or roman Bangla — and it answers questions and does things on your
laptop for you: open apps, type, click, find deep Windows settings, and more.

No API key needed. No manual setup. One click to install, one click to update.

![Orbital pill](screenshots/orbital-pill.png)

> **Status:** Orbital is under active development. The current release is
> **v7.7.0**. Features below are implemented and tested in automated tests;
> some are still being verified on real laptops (see
> [Honest status](#honest-status)).

---

## Download

Direct download (v7.7.0) — or use the
[**website**](https://khalidhasan11.github.io/orbital-agent/#download),
where **⬇ Download OrbitalSetup** opens all options inline:

| File | What it is |
|---|---|
| [⬇ OrbitalSetup.exe](https://github.com/khalidhasan11/orbital-agent/releases/download/v7.7.0/OrbitalSetup.exe) (44 MB) | **Recommended.** Permanent install — Start Menu shortcut, optional Desktop shortcut and autostart, uninstaller included. |
| [⬇ OrbitalAgent.exe](https://github.com/khalidhasan11/orbital-agent/releases/download/v7.7.0/OrbitalAgent.exe) (42 MB) | Portable — just double-click, no install. |
| [⬇ orbital-brain-v4.1.orbitalbrain](https://github.com/khalidhasan11/orbital-agent/releases/download/v7.7.0/orbital-brain-v4.1.orbitalbrain) (12 MB) | Our own Orbital Brain v4.1 (normally installed by one-click Brain Update). |
| [⬇ orbital-agent-v7.7.zip](https://github.com/khalidhasan11/orbital-agent/releases/download/v7.7.0/orbital-agent-v7.7.zip) (31 MB) | Source code. |
| [Supported LLM models](https://github.com/khalidhasan11/orbital-agent/releases/download/v7.7.0/SUPPORTED-LLM-MODELS.md) | GGUF model links + SHA-256. |

Windows may show a SmartScreen warning because the app is not code-signed yet:
click **More info → Run anyway**.

**Requirements:** Windows 10/11 (64-bit). 8 GB RAM is comfortable for the
built-in brain; bigger Local LLM models need more (see the model table).
Internet is needed only for downloads/updates and online brains — the
built-in brain and Local LLM work fully offline.

---

## How to use

### The pill

Orbital opens as a small floating pill at the top-center of your screen. It
stays on top, moves aside while it works, and can be dragged. Clicking
outside it shrinks it back to the pill.

- **🎤 Microphone** — tap and speak. You see *Listening…* with a live
  waveform and your words appearing as you talk, then Orbital acts.
- **⌨️ Keyboard** — opens **only** the Ask box. Type your request and press
  the **⏎ Enter** button (or the Enter key). Nothing else opens.
- **⌄ Expand** — opens the full panel: Live, Voice, Stop, chat history and
  Settings.
- **✕** — hides Orbital (it keeps running quietly; reopen from the tray or
  `Ctrl+Shift+Space`).

![Ask box](screenshots/orbital-ask.png)

### Voice: wake word or manual

In **Settings → Voice mode** choose one:

- **Wake** — say **“Orbital”** and it starts listening, like “Hey Google”.
  You can say the whole command at once: *“Orbital, notepad kholo.”*
  Wake listening runs only on your laptop, shows a privacy dot, and pauses
  on battery saver. It asks for your consent the first time.
- **Manual** — the microphone is fully off until you tap the mic button.
  No auto-wake, no false wakes.

![Listening](screenshots/orbital-listening.png)

Voice recognition is **local** (whisper): after a one-time model download
(with your consent), speech is transcribed on your laptop, offline. The
voice model is stored separately and survives app updates.

### Choose your brain

The **Brain** selector sits at the top, beside Ask. Exactly one brain is
active at a time, and the header always shows the truth:

| Brain | What it is |
|---|---|
| **Orbital Brain** (default) | Orbital's own built-in neural brain (v4.1, 11,229,900 parameters). Offline, instant, understands English / বাংলা / roman Bangla, deep Windows knowledge. |
| **Local LLM** | A real open LLM (GGUF) running inside Orbital — see below. Offline, smarter answers and actions. |
| **Muse AI** | Connect Muse (below) and Muse answers/acts as Orbital. |
| **Other AI** | OpenRouter, Ollama and other connected providers (Settings → AI Connect). |

A small ✓ toast confirms your selection. Orbital never silently switches
brains or runs your command with a different brain than the one selected.

### Connect Muse

1. Tap **Connect** beside the Brain selector.
2. Wait for **Ready** (Orbital sets everything up itself — no PowerShell,
   no copying links by hand).
3. Tap **Copy** and paste the details to Muse in chat.

Then Muse can see and control the laptop through Orbital, and questions you
ask in Orbital are answered by Muse in Orbital's personality. If something
fails, Orbital says what stage failed in plain language, with **Retry** and
**Diagnostics**.

### Live

**Live** shows your screen inside Orbital so you can watch what it sees and
tap anywhere on the preview to click there. Orbital's own window is hidden
from its own capture.

### Stop / Resume

**Stop** halts the current action immediately — including between the steps
of a multi-step command. The same button then becomes **Resume** in the
same place. Nothing resumes silently.

### Safe Mode

- **Safe Mode ON** — Orbital asks **Allow once / Cancel** before risky
  actions.
- **Safe Mode OFF** — ordinary and risky-but-lawful actions run without
  asking.

Either way, Orbital **always** asks before shell/admin commands, deleting,
sending, installing, and anything involving payment, personal information,
passwords or one-time codes.

### Chat history

The panel keeps your conversation. Use **−** to hide it, **□** to show it,
and the small trash icon to delete it (with confirmation).

### Settings

Everything else lives in one collapsed **Settings** section — one scroll,
no nested panels:

- **Language** — English or বাংলা. The whole interface follows your choice;
  no mixed labels. Voice/chat still understand all three languages.
- **Theme** — Normal or Glass.
- **Action speed** — Deliberate / Balanced / Fast, in one line.
- **Custom instructions** — tell Orbital how you like things done.
- **Voice** — voice language (Auto/English/Bangla), mic test, repair.
- **AI Connect** — connect other AI providers.
- **Local LLM** — download/select/delete local models (below).
- **Brain** — Brain Update, Learning on/off, what was learned.
- **App Update** — check for and install updates.

![Panel](screenshots/orbital-panel.png)

---

## 🧠 Orbital Brain v4.1 — our own brain

Built and trained by us, inside Orbital from the start — no API key, no
internet, instant.

- **11,229,900 trainable parameters** (49,152×224 embedding + MLP
  224→512→204, int8), ensemble 0.65 neural + 0.35 Naive Bayes.
- **138,195 training examples**, **204 intents**, **527 knowledge entries**
  — English / বাংলা / roman Bangla / typos.
- Deep A–Z Windows knowledge, normal conversation, exact obedience
  (negation doesn't act, questions don't execute, close closes),
  multi-step commands in order.
- Learns locally from corrections; one-click **Brain Update** downloads,
  verifies, auto-installs, confirms latest, keeps rollback.
- [⬇ Download Brain v4.1](https://github.com/khalidhasan11/orbital-agent/releases/download/v7.7.0/orbital-brain-v4.1.orbitalbrain)

Honest note: it is a fast intent/knowledge neural model, not a full LLM —
use Local LLM or Muse for deep reasoning.

## All features checklist

- [x] Floating cute pill (mic/keyboard/expand, click-outside shrink, drag, hidden from own capture, recording never hides controls)
- [x] Voice wake word “Orbital” (opt-in, privacy dot) + Manual mode (mic fully off), live transcript, local whisper offline, spoken reply
- [x] Ask-only keyboard mode, visible ⏎ Enter, brain selector at top, tiny ✓ toast
- [x] Four exclusive brains: Orbital Brain / Local LLM / Muse AI / other AI — truthful header
- [x] Local LLM GGUF (embedded llama.cpp, streaming, Stop, idle unload, Vulkan GPU option, add own .gguf)
- [x] Models persist through uninstall/reinstall/update — auto-detect + auto-load, no redownload
- [x] One-click Connect Muse (screen-verified Ready → Copy), persistent command queue
- [x] Live screen, tap-to-click, highlight-before-click, overlay, guide/do
- [x] Stop → Resume in same place, multi-step sequential exact obedience
- [x] Safe Mode ON/OFF; shell/admin/delete/send/install/payment/personal/credentials always ask
- [x] Local learning (toggle, what-learned, delete; secrets never recorded)
- [x] One-click app + brain updates, thin live progress bar, SHA-256, rollback
- [x] Permanent Setup + portable, one universal edition, RAM/GPU auto-adapt
- [x] English/বাংলা full interface, Normal/Glass themes, action speed one line
- [x] Chat history −/□/delete, one scroll only, custom instructions
- [x] RAM/CPU/battery optimized in all states; Ctrl+Shift+Space + tray

## Local LLM (GGUF) — real LLM models inside Orbital

Orbital ships with an embedded llama.cpp engine, so standard open LLM
models (`.gguf`) run **inside Orbital** — no Ollama, no third-party
install, no API key, fully offline.

**Settings → Local LLM:**

1. Pick a model from the catalog. Orbital shows the exact size and license
   before you confirm, marks which models fit your RAM, downloads with a
   thin live progress bar (cancel/resume supported), and verifies the
   SHA-256 before installing.
2. Select **Local LLM** in the Brain selector at the top.
3. Chat normally — replies stream in, **Stop** cancels generation, and the
   model unloads itself after 5 idle minutes to free RAM.

You can also **add your own `.gguf` file**, delete models to free space, and
optionally download a Vulkan GPU engine for faster replies (CPU fallback is
automatic). Models live in `%LocalAppData%\Orbital\models` and survive
uninstall/reinstall/app updates — Orbital auto-detects and loads the
selected model, so **no redownload** after reinstalling.

![Local LLM settings](screenshots/orbital-settings-llm.png)

### Supported models

All catalog models are Q4_K_M GGUF. You can also download them manually from
Hugging Face and add the file in Orbital:

| Model | Size | RAM needed | License | Link |
|---|---|---|---|---|
| Qwen2.5 0.5B Instruct | 0.5 GB | 2 GB | Apache-2.0 | [Qwen/Qwen2.5-0.5B-Instruct-GGUF](https://huggingface.co/Qwen/Qwen2.5-0.5B-Instruct-GGUF) |
| Qwen2.5 1.5B Instruct | 1.1 GB | 4 GB | Apache-2.0 | [Qwen/Qwen2.5-1.5B-Instruct-GGUF](https://huggingface.co/Qwen/Qwen2.5-1.5B-Instruct-GGUF) |
| Qwen2.5 3B Instruct | 2.1 GB | 6 GB | Qwen License | [Qwen/Qwen2.5-3B-Instruct-GGUF](https://huggingface.co/Qwen/Qwen2.5-3B-Instruct-GGUF) |
| Gemma 3 4B Instruct | 2.5 GB | 8 GB | Gemma Terms | [ggml-org/gemma-3-4b-it-GGUF](https://huggingface.co/ggml-org/gemma-3-4b-it-GGUF) |
| Qwen2.5 7B Instruct | 4.7 GB | 10 GB | Apache-2.0 | [bartowski/Qwen2.5-7B-Instruct-GGUF](https://huggingface.co/bartowski/Qwen2.5-7B-Instruct-GGUF) |
| Llama 3.1 8B Instruct | 4.9 GB | 10 GB | Llama 3.1 Community | [bartowski/Meta-Llama-3.1-8B-Instruct-GGUF](https://huggingface.co/bartowski/Meta-Llama-3.1-8B-Instruct-GGUF) |
| Qwen2.5 14B Instruct | 9.0 GB | 16 GB | Apache-2.0 | [bartowski/Qwen2.5-14B-Instruct-GGUF](https://huggingface.co/bartowski/Qwen2.5-14B-Instruct-GGUF) |

When a Local LLM decides to act, it must output a validated action plan —
Orbital checks every step and applies the same approval/Safe Mode rules.
The model never runs raw shell commands.

---

## Updates

- **App Update** (Settings): one click checks, downloads with a live
  progress bar, verifies, installs and relaunches. No raw links or hashes
  are shown in normal use.
- **Brain Update** (Settings → Brain): the brain updates separately from
  the app — one click downloads, verifies, installs and selects the latest
  brain, and confirms whether you are on the latest. The previous brain is
  kept for rollback.

## Learning

With **Learning ON**, Orbital remembers your commands, what it understood,
and the outcome — on your laptop only. Correct it (“no, I meant …”) and the
correction becomes a lesson immediately. **What learned** shows the list
(delete items one by one), **Delete learned** clears everything.
Passwords, payment details, personal information and screen content are
never recorded.

---

## Privacy & safety

- The built-in brain, voice recognition and Local LLM run **on your
  laptop**. Nothing is sent anywhere unless you connect an online brain.
- Wake-word listening is opt-in, on-device, with a visible dot; Manual
  mode turns the microphone fully off.
- Approvals: shell/admin, delete, send, install, payment, personal data
  and credentials always ask first (see Safe Mode).
- Questions never execute commands; “close X” closes, never opens;
  negation (“don't open…”) does not act. Ambiguous requests ask instead of
  guessing.
- Updates and model downloads are SHA-256 verified before installing.

## Troubleshooting

| Problem | What to do |
|---|---|
| SmartScreen warning | **More info → Run anyway** (unsigned app). |
| Muse connect fails | Tap **Retry**; if it still fails, open **Diagnostics** and share the stage shown. Make sure you copy the details only after **Ready**. |
| Voice doesn't hear me | Settings → Voice → **Mic test (3s)**; check Windows microphone permission; try **Voice repair**. |
| Wake word opens by itself | Switch Voice mode to **Manual**, or turn wake off in Settings. |
| Local LLM is slow | Pick a smaller model, or download the Vulkan GPU engine in Settings → Local LLM. |
| Wrong brain answered | Check the Brain selector at the top — only the selected brain acts. |
| Orbital disappeared | Press `Ctrl+Shift+Space` or click the tray icon. **Quit Orbital** is in Settings. |

## Honest status

Orbital is a young, fast-moving project. Implemented and covered by
automated tests, but still being verified on real laptops: installer
shortcuts/autostart/uninstall, wake-word accuracy, Local LLM speed and
Bangla quality at 4B+, GPU offload, and screenshot transfer to Muse (frame checksum/retry/resume shipped;
permanent relay needs a one-time free Cloudflare deploy by the owner,
verified tunnel fallback meanwhile). The built-in
brain is a fast intent/knowledge model, not a full LLM — for deep
reasoning use Local LLM or Muse. Interface screenshots above are rendered
from the app's actual UI; sample chat/model entries are illustrative.

## License

Orbital Agent is provided as-is. Bundled components keep their own licenses
(llama.cpp — MIT; whisper.cpp — MIT; model licenses are shown in the
catalog before download).
