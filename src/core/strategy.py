import json
import os

from anthropic import Anthropic
from toolhouse import Toolhouse

from src.core.helpers import extract_json
from src.core.models import MarketData, Strategy, UserInput


class StrategyAgent:
    def __init__(self):
        self.client = Anthropic(api_key=os.getenv("ANTHROPIC_API_KEY"))
        self.th = None
        th_key = os.getenv("TOOLHOUSE_API_KEY")
        if th_key:
            try:
                self.th = Toolhouse(api_key=th_key, provider="anthropic")
                self.th.get_tools()  # validate key eagerly
            except Exception:
                print("Warning: Toolhouse auth failed, running without tools")
                self.th = None
        self.model = "claude-haiku-4-5-20251001"

    def generate(
        self, market_data: MarketData, user_input: UserInput
    ) -> Strategy:
        """Generate negotiation strategy using Claude + market data."""
        system_prompt = (
            "You are a world-class negotiation strategist. Analyze the user's "
            "situation and market data to generate a data-backed counter-offer "
            "strategy.\n\n"
            "You MUST respond with valid JSON containing:\n"
            '{"strategy": {"target_amount": float, "counter_offer": float, '
            '"walk_away": float, "confidence": "high|medium|low", '
            '"leverage_points": [str], "reasoning": str}}'
        )

        user_message = (
            "Analyze this negotiation scenario and generate a strategy.\n\n"
            "USER SITUATION:\n"
            f"{json.dumps(user_input.model_dump(exclude_none=True), indent=2)}\n\n"
            "MARKET DATA COLLECTED:\n"
            f"{json.dumps([p.model_dump() for p in market_data.points], indent=2, default=str)}\n\n"
            "Generate a complete negotiation strategy with counter-offer, "
            "leverage points, and reasoning."
        )

        messages = [{"role": "user", "content": user_message}]

        response = self.client.messages.create(
            model=self.model,
            system=system_prompt,
            messages=messages,
            max_tokens=4096,
        )

        # Extract text content safely
        text = ""
        for block in response.content:
            if hasattr(block, "text"):
                text += block.text

        parsed = extract_json(text)
        strategy_data = parsed.get("strategy", parsed)
        return Strategy(**strategy_data)
