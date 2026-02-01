# DealFlow ⚡

**You never negotiate alone again.**

DealFlow is an AI-powered negotiation intelligence agent that researches market data, generates counter-offer strategies, scripts your emails, and coaches you via voice roleplay — all in 60 seconds.

## What It Does

| Module | Input | Output |
|--------|-------|--------|
| **Salary** | Company, role, level, offer | Market data + counter-offer + email + voice roleplay |
| **SaaS** | Tool name, seats, quoted price | Fair market rate + overcharge % + negotiation email |
| **Rent** | Neighborhood, bedrooms, rent | Comparables + rent control check + counter email |

## Built With

- **Prompt-Driven Development (PDD)** — Prompts are source of truth, code is generated artifact
- **Toolhouse.ai** — LLM tool execution (Web Search, Resend, Get Page Contents)
- **Rtrvr.ai** — Structured web data extraction via `/execute` API
- **ElevenLabs** — Conversational AI voice roleplay for negotiation practice
- **Claude (Anthropic)** — Strategy generation via Toolhouse SDK

## PDD Architecture

```
prompts/salary_config_python.prompt  →  pdd generate  →  src/modules/salary_config.py
prompts/strategy_python.prompt       →  pdd generate  →  src/core/strategy.py
prompts/research_python.prompt       →  pdd generate  →  src/core/research.py
prompts/action_python.prompt         →  pdd generate  →  src/core/action.py
...
```

Every module follows: **Prompt → Generated Code → Tests → Usage Example**

Edit the prompt, regenerate the code, tests still pass. That's PDD.

### What's PDD-Generated vs Hand-Written

| Layer | Source | PDD? |
|-------|--------|------|
| `src/core/*` | Generated from `prompts/*` | Yes |
| `src/modules/*` | Generated from `prompts/*` | Yes |
| `tests/*` | Generated + accumulated | Yes |
| `api.py` | FastAPI wrapper (thin) | Hand-written |
| `frontend/*` | Next.js/React UI | Hand-written |

The core business logic (research, strategy, action, voice, configs) is 100% PDD-generated. The API and UI are thin presentation layers that call `engine.analyze()`.

## Quick Start

```bash
# Clone and setup
git clone https://github.com/YOUR_USER/dealflow.git
cd dealflow
python -m venv venv && source venv/bin/activate
brew install portaudio  # macOS only — needed for PyAudio
pip install -r requirements.txt

# Configure API keys
cp .env.example .env
# Fill in your API keys (see .env.example for details)

# Start the API server
uvicorn api:app --reload --port 8000

# In a separate terminal — start the frontend
cd frontend
npm install
npm run dev
# Open http://localhost:3000
```

## API Keys Required

| Key | Source | Free Tier |
|-----|--------|-----------|
| `ANTHROPIC_API_KEY` | console.anthropic.com | Pay-as-you-go |
| `TOOLHOUSE_API_KEY` | app.toolhouse.ai | Free tier |
| `RTRVR_API_KEY` | rtrvr.ai/cloud | Free credits |
| `ELEVENLABS_API_KEY` | elevenlabs.io | Free tier |
| `ELEVENLABS_AGENT_ID` | elevenlabs.io → Agents | Create one agent |
| `RESEND_API_KEY` | resend.com | 100 emails/day free |

### Setup Steps

1. Install Toolhouse tools: "Web Search", "Get Page Contents", "Resend" at app.toolhouse.ai
2. Create ElevenLabs agent: elevenlabs.io → Agents → Create → Enable overrides in Security settings
3. Configure Resend API key in Toolhouse dashboard

## PDD CLI (For Development)

```bash
# Install PDD
curl -LsSf https://astral.sh/uv/install.sh | sh
uv tool install pdd-cli
pdd setup

# Generate code from prompt
pdd --force generate --output src/modules/salary_config.py prompts/salary_config_python.prompt

# Full sync cycle
pdd --force sync salary_config

# Regeneration demo: edit prompt → regenerate → tests pass
pdd --force sync salary_config
```

## Tests

```bash
pytest tests/ -v
```

## API Endpoints

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/analyze` | POST | Run full negotiation analysis |
| `/api/send-email` | POST | Send counter-offer email via Resend |
| `/api/modules/{type}/fields` | GET | Get form fields for a module |
| `/api/voice/start` | POST | Start ElevenLabs voice practice session |

## Project Structure

```
dealflow/
├── prompts/              # PDD source of truth (hand-written)
├── src/core/             # Shared engine (generated from prompts)
├── src/modules/          # Module configs (generated from prompts)
├── tests/                # Test suite (generated + accumulated)
├── fallback/             # Pre-cached demo data
├── examples/             # Usage examples per module
├── api.py                # FastAPI backend (thin wrapper)
└── frontend/             # Next.js + React + Tailwind UI
    ├── app/              # Next.js App Router pages
    ├── components/       # Glassmorphism React components
    └── lib/              # API client + TypeScript types
```

---

*Built with Prompt-Driven Development at PDD Hackathon 2026.*
