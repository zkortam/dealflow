from src.core.models import (
    DataSource,
    MarketData,
    MarketDataPoint,
    NegotiationResult,
    Strategy,
    UserInput,
)


def test_user_input_salary():
    ui = UserInput(module_type="salary", company="Google", role="SWE")
    assert ui.module_type == "salary"
    assert ui.company == "Google"
    assert ui.tool_name is None


def test_user_input_saas():
    ui = UserInput(module_type="saas", tool_name="Datadog", seats=50)
    assert ui.seats == 50
    assert ui.company is None


def test_data_source():
    ds = DataSource(
        name="Test",
        url_template="https://example.com/{company}",
        extraction_task="Extract data",
    )
    assert ds.output_schema is None


def test_market_data_point():
    mp = MarketDataPoint(source="Levels", value={"median": 200000})
    assert mp.raw_text is None


def test_strategy():
    s = Strategy(
        target_amount=220000,
        counter_offer=215000,
        walk_away=195000,
        confidence="high",
        leverage_points=["point1"],
        reasoning="reason",
    )
    assert s.confidence == "high"


def test_negotiation_result():
    md = MarketData(points=[], summary="test")
    s = Strategy(
        target_amount=1,
        counter_offer=1,
        walk_away=1,
        confidence="low",
        leverage_points=[],
        reasoning="",
    )
    nr = NegotiationResult(
        market_data=md,
        strategy=s,
        email_draft="email",
        phone_script="phone",
        pushback_responses=["pb1"],
    )
    assert nr.voice_prompt is None
    assert nr.email_draft == "email"
