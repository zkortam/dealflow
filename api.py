from __future__ import annotations

import os

from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

load_dotenv()

from src.core.engine import NegotiationEngine
from src.core.models import NegotiationResult, UserInput
from src.modules import rent_config, saas_config, salary_config

app = FastAPI(title="DealFlow API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[os.getenv("FRONTEND_URL", "http://localhost:3000")],
    allow_credentials=True,
    allow_methods=["GET", "POST", "OPTIONS"],
    allow_headers=["*"],
)

_engine: NegotiationEngine | None = None


def get_engine() -> NegotiationEngine:
    global _engine
    if _engine is None:
        _engine = NegotiationEngine()
    return _engine

MODULE_CONFIGS = {
    "salary": salary_config,
    "saas": saas_config,
    "rent": rent_config,
}


class EmailRequest(BaseModel):
    to: str
    subject: str
    body: str


class EmailResponse(BaseModel):
    success: bool
    message: str = ""


class VoiceStartRequest(BaseModel):
    scenario_prompt: str
    first_message: str


class VoiceStartResponse(BaseModel):
    agent_id: str
    config_override: dict


class FormField(BaseModel):
    key: str
    label: str
    type: str
    required: bool
    placeholder: str = ""


@app.post("/api/analyze", response_model=NegotiationResult)
async def analyze(user_input: UserInput):
    try:
        result = get_engine().analyze(user_input)
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/api/send-email", response_model=EmailResponse)
async def send_email(req: EmailRequest):
    api_key = os.getenv("RESEND_API_KEY")
    if not api_key:
        return EmailResponse(success=False, message="Resend API key not configured")

    try:
        import requests

        resp = requests.post(
            "https://api.resend.com/emails",
            headers={
                "Authorization": f"Bearer {api_key}",
                "Content-Type": "application/json",
            },
            json={
                "from": os.getenv("RESEND_FROM_EMAIL", "DealFlow <onboarding@resend.dev>"),
                "to": [req.to],
                "subject": req.subject,
                "text": req.body,
            },
        )
        if resp.status_code == 200:
            return EmailResponse(success=True, message="Email sent")
        return EmailResponse(success=False, message=f"Resend error: {resp.status_code}")
    except Exception as e:
        return EmailResponse(success=False, message=str(e))


@app.get("/api/modules/{module_type}/fields", response_model=list[FormField])
async def get_module_fields(module_type: str):
    config = MODULE_CONFIGS.get(module_type)
    if not config:
        raise HTTPException(status_code=404, detail=f"Unknown module: {module_type}")
    return [FormField(**f) for f in config.FORM_FIELDS]


@app.post("/api/voice/start", response_model=VoiceStartResponse)
async def voice_start(req: VoiceStartRequest):
    agent_id = os.getenv("ELEVENLABS_AGENT_ID")
    if not agent_id:
        raise HTTPException(status_code=500, detail="ElevenLabs agent not configured")

    config_override = {
        "agent": {
            "system_prompt": req.scenario_prompt,
            "first_message": req.first_message,
        }
    }
    return VoiceStartResponse(agent_id=agent_id, config_override=config_override)
