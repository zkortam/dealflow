from __future__ import annotations

from pydantic import BaseModel


class UserInput(BaseModel):
    """Universal input — each module uses the fields it needs."""

    module_type: str  # "salary" | "saas" | "rent"

    # Salary fields
    company: str | None = None
    role: str | None = None
    level: str | None = None
    location: str | None = None
    current_offer: float | None = None
    total_comp: float | None = None
    competing_offers: list[float] | None = None

    # SaaS fields
    tool_name: str | None = None
    seats: int | None = None
    quoted_price: float | None = None
    contract_term: str | None = None
    current_provider: str | None = None

    # Rent fields
    neighborhood: str | None = None
    bedrooms: int | None = None
    current_rent: float | None = None
    proposed_rent: float | None = None


class DataSource(BaseModel):
    model_config = {"populate_by_name": True}

    name: str
    url_template: str
    extraction_task: str
    output_schema: dict | None = None


class MarketDataPoint(BaseModel):
    source: str
    value: str | float | dict
    raw_text: str | None = None


class MarketData(BaseModel):
    points: list[MarketDataPoint]
    summary: str


class Strategy(BaseModel):
    target_amount: float
    counter_offer: float
    walk_away: float
    confidence: str  # "high" | "medium" | "low"
    leverage_points: list[str]
    reasoning: str


class NegotiationResult(BaseModel):
    market_data: MarketData
    strategy: Strategy
    email_draft: str
    phone_script: str
    pushback_responses: list[str]
    voice_prompt: str | None = None
