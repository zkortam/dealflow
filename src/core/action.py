import json
import os

from anthropic import Anthropic
from toolhouse import Toolhouse

from src.core.helpers import extract_json
from src.core.models import (
    MarketData,
    NegotiationResult,
    Strategy,
    UserInput,
)


class ActionAgent:
    def __init__(self):
        self.client = Anthropic(api_key=os.getenv("ANTHROPIC_API_KEY"))
        self.th = None
        th_key = os.getenv("TOOLHOUSE_API_KEY")
        if th_key:
            try:
                self.th = Toolhouse(api_key=th_key, provider="anthropic")
                self.th.get_tools()  # validate key eagerly
            except Exception:
                print("Warning: Toolhouse auth failed in ActionAgent, running without tools")
                self.th = None
        self.model = "claude-haiku-4-5-20251001"

    def prepare(
        self, strategy: Strategy, user_input: UserInput
    ) -> NegotiationResult:
        """Generate email, phone script, and pushback responses."""
        prompt = (
            "Based on this strategy, generate:\n"
            "1. A professional counter-offer EMAIL (ready to send)\n"
            "2. A PHONE SCRIPT for verbal negotiation\n"
            "3. Three PUSHBACK RESPONSES for common objections\n\n"
            "STRATEGY:\n"
            f"{json.dumps(strategy.model_dump(), indent=2)}\n\n"
            "USER CONTEXT:\n"
            f"{json.dumps(user_input.model_dump(exclude_none=True), indent=2)}\n\n"
            "Respond in JSON with keys: email_draft, phone_script, "
            "pushback_responses (array of strings)"
        )

        messages = [{"role": "user", "content": prompt}]
        response = self.client.messages.create(
            model=self.model,
            messages=messages,
            max_tokens=4096,
        )

        text = ""
        for block in response.content:
            if hasattr(block, "text"):
                text += block.text

        if not text.strip():
            raise ValueError("LLM returned empty response for action generation")

        parsed = extract_json(text)

        # Flatten structured fields to strings if needed
        email = parsed.get("email_draft", "")
        if isinstance(email, dict):
            parts = []
            if "subject" in email:
                parts.append(f"Subject: {email['subject']}")
            if "body" in email:
                parts.append(email["body"])
            elif "content" in email:
                parts.append(email["content"])
            else:
                parts.append(json.dumps(email, indent=2))
            email = "\n\n".join(parts)

        phone = parsed.get("phone_script", "")
        if isinstance(phone, dict):
            phone = "\n\n".join(
                f"{k.replace('_', ' ').title()}:\n{v}" for k, v in phone.items()
            )

        pushbacks = parsed.get("pushback_responses", [])
        if isinstance(pushbacks, list):
            pushbacks = [
                (p if isinstance(p, str) else p.get("response", p.get("text", json.dumps(p))))
                for p in pushbacks
            ]

        voice_prompt = None
        if user_input.module_type in ("salary", "rent"):
            voice_prompt = self._build_voice_prompt(user_input, strategy)

        return NegotiationResult(
            market_data=MarketData(points=[], summary=""),
            strategy=strategy,
            email_draft=email,
            phone_script=phone,
            pushback_responses=pushbacks,
            voice_prompt=voice_prompt,
        )

    def _build_voice_prompt(
        self, user_input: UserInput, strategy: Strategy
    ) -> str:
        if user_input.module_type == "salary":
            return (
                f"You are a tech recruiter at {user_input.company} negotiating "
                f"a job offer. You offered {user_input.current_offer} for "
                f"{user_input.role}. The candidate is countering at "
                f"{strategy.counter_offer}. Push back professionally but "
                f"concede partially after 2-3 exchanges. Be warm and realistic. "
                f"Never agree to the full counter immediately. Never mention "
                f"you are an AI."
            )
        return (
            f"You are a landlord in {user_input.neighborhood}. You proposed "
            f"rent of {user_input.proposed_rent}. The tenant is countering at "
            f"{strategy.counter_offer}. Be firm but reasonable. Mention market "
            f"conditions. Never mention you are an AI."
        )

    def send_email(self, to: str, subject: str, body: str) -> bool:
        """Send email via Toolhouse Resend tool."""
        if not self.th:
            return False
        messages = [
            {
                "role": "user",
                "content": (
                    f"Send an email to {to} with subject '{subject}' "
                    f"and body: {body}"
                ),
            }
        ]
        response = self.client.messages.create(
            model=self.model,
            messages=messages,
            max_tokens=1024,
            tools=self.th.get_tools(),
        )
        if response.stop_reason == "tool_use":
            self.th.run_tools(response)
            return True
        return False
