from __future__ import annotations

import json
import os
import requests
from pathlib import Path

from src.core.models import DataSource, MarketData, MarketDataPoint, UserInput
from src.modules import rent_config, saas_config, salary_config

MODULE_REGISTRY: dict[str, object] = {
    "salary": salary_config,
    "saas": saas_config,
    "rent": rent_config,
}

RTRVR_BASE = "https://api.rtrvr.ai"


class ResearchAgent:
    def __init__(self):
        self.rtrvr_key = os.getenv("RTRVR_API_KEY")

    def _headers(self) -> dict:
        return {
            "Authorization": f"Bearer {self.rtrvr_key}",
            "Content-Type": "application/json",
        }

    def gather(self, user_input: UserInput) -> MarketData:
        """Gather market data from configured sources. Falls back to cached data."""
        module = MODULE_REGISTRY.get(user_input.module_type)
        if not module:
            raise ValueError(f"Unknown module: {user_input.module_type}")

        # Skip Rtrvr API calls when USE_FALLBACK_DATA=true (saves credits)
        if os.getenv("USE_FALLBACK_DATA", "").lower() in ("true", "1", "yes"):
            fallback = self._load_fallback(user_input)
            if fallback:
                return fallback

        sources = module.get_data_sources(user_input)
        points: list[MarketDataPoint] = []

        for source in sources:
            try:
                result = self._fetch_source(source, user_input)
                if result:
                    points.append(result)
            except Exception as e:
                print(f"Warning: {source.name} failed: {e}")
                continue

        if not points:
            fallback = self._load_fallback(user_input)
            if fallback:
                return fallback
            return MarketData(
                points=[], summary="No data sources available. Check API keys."
            )

        return MarketData(points=points, summary=self._summarize(points))

    def _fetch_source(
        self, source: DataSource, user_input: UserInput
    ) -> MarketDataPoint | None:
        """Fetch data using Rtrvr.ai /execute endpoint."""
        url = source.url_template
        task = source.extraction_task

        payload: dict = {
            "input": task,
            "urls": [url],
            "response": {"verbosity": "final"},
        }
        if source.output_schema:
            payload["schema"] = source.output_schema

        resp = requests.post(
            f"{RTRVR_BASE}/execute",
            headers=self._headers(),
            json=payload,
            timeout=45,
        )
        resp.raise_for_status()
        data = resp.json()

        # Rtrvr.ai returns {"result": {"json": {...}}, "usage": {...}, "metadata": {...}}
        result_data = data.get("result", {})
        value = (
            result_data.get("json", result_data)
            if isinstance(result_data, dict)
            else data
        )
        return MarketDataPoint(
            source=source.name, value=value, raw_text=json.dumps(data)
        )

    def _load_fallback(self, user_input: UserInput) -> MarketData | None:
        """Load pre-cached data for demo reliability."""
        fallback_dir = Path(__file__).parent.parent.parent / "fallback"
        if not fallback_dir.exists():
            return None
        for f in fallback_dir.glob("*.json"):
            if user_input.module_type in f.stem:
                data = json.loads(f.read_text())
                return MarketData(**data)
        return None

    def _summarize(self, points: list[MarketDataPoint]) -> str:
        sources = ", ".join(p.source for p in points)
        return f"Gathered {len(points)} data points from: {sources}"
