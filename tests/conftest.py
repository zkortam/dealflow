import pytest

from src.core.models import MarketData, MarketDataPoint, Strategy, UserInput


@pytest.fixture
def salary_input() -> UserInput:
    return UserInput(
        module_type="salary",
        company="Google",
        role="Senior Software Engineer",
        level="L5",
        location="Mountain View, CA",
        current_offer=185000,
        total_comp=280000,
    )


@pytest.fixture
def saas_input() -> UserInput:
    return UserInput(
        module_type="saas",
        tool_name="Datadog",
        seats=50,
        quoted_price=45000,
        contract_term="1 year",
        current_provider="New Relic",
    )


@pytest.fixture
def rent_input() -> UserInput:
    return UserInput(
        module_type="rent",
        neighborhood="Mission District, San Francisco",
        bedrooms=2,
        current_rent=2800,
        proposed_rent=3200,
    )


@pytest.fixture
def sample_market_data() -> MarketData:
    return MarketData(
        points=[
            MarketDataPoint(
                source="Levels.fyi",
                value={"median_base": 210000, "median_tc": 340000},
            ),
            MarketDataPoint(
                source="Glassdoor",
                value={"low": 185000, "median": 205000, "high": 240000},
            ),
        ],
        summary="Test market data",
    )


@pytest.fixture
def sample_strategy() -> Strategy:
    return Strategy(
        target_amount=220000,
        counter_offer=215000,
        walk_away=195000,
        confidence="high",
        leverage_points=[
            "Market data shows median is $210K",
            "Competing offer at $200K",
        ],
        reasoning="Strong market position with competing offers.",
    )
