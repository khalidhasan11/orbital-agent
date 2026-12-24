# Orbital Agent

A Windows desktop AI assistant you control by **voice or chat** — in English, Bangla, and roman Bangla.

> 🚧 Actively in development. Releases are live, but it is not finished/stable yet, and real-laptop testing (voice, live feed, self-update) is still ongoing.

## What it does

- Control your laptop by voice or chat, with a floating orb/panel UI
- Small **built-in offline brain** (an intent/knowledge system — not a general LLM), so basic commands work without internet
- Optional connected AI providers for bigger questions
- Local voice (whisper-based) — your voice stays on your machine
- Self-updates through GitHub Releases

## Download

Get the latest Windows build from **[Releases](https://github.com/khalidhasan11/orbital-agent/releases/latest)** (`OrbitalAgent.exe`).

## Supported Local LLM models

Download a supported model inside Orbital Agent from **Settings → Local LLM**, or add your own `.gguf` file there.

- [Qwen2.5 0.5B Instruct (Q4_K_M)](https://huggingface.co/Qwen/Qwen2.5-0.5B-Instruct-GGUF)
- [Qwen2.5 1.5B Instruct (Q4_K_M)](https://huggingface.co/Qwen/Qwen2.5-1.5B-Instruct-GGUF)
- [Qwen2.5 3B Instruct (Q4_K_M)](https://huggingface.co/Qwen/Qwen2.5-3B-Instruct-GGUF)
- [Qwen2.5 7B Instruct (Q4_K_M)](https://huggingface.co/bartowski/Qwen2.5-7B-Instruct-GGUF)
- [Qwen2.5 14B Instruct (Q4_K_M)](https://huggingface.co/bartowski/Qwen2.5-14B-Instruct-GGUF)
- [Gemma 3 4B IT (Q4_K_M)](https://huggingface.co/ggml-org/gemma-3-4b-it-GGUF)
- [Llama 3.1 8B Instruct (Q4_K_M)](https://huggingface.co/bartowski/Meta-Llama-3.1-8B-Instruct-GGUF)

## Tech

Go · WebView2 + JavaScript UI · local whisper-based voice · GitHub Releases for updates

## Related

- [orbital-brain](https://github.com/khalidhasan11/orbital-brain) — the separate offline Brain package for Orbital Agent
