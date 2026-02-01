import json
from pathlib import Path
from unittest.mock import MagicMock, patch

from src.core.models import UserInput
from src.core.research import ResearchAgent


def test_gather_uses_fallback_on_api_failure(salary_input, tmp_path):
    """When API fails, research agent falls back to cached JSON."""
    agent = ResearchAgent()

    # Create a temp fallback file
    fallback_data = {
        "points": [
            {"source": "Cached", "value": {"median_base": 200000}}
        ],
        "summary": "Cached data",
    }
    fallback_file = tmp_path / "salary_test.json"
    fallback_file.write_text(json.dumps(fallback_data))

    with patch.object(agent, "_fetch_source", side_effect=Exception("API down")):
        with patch.object(agent, "_load_fallback") as mock_fallback:
            from src.core.models import MarketData, MarketDataPoint

            mock_fallback.return_value = MarketData(**fallback_data)
            result = agent.gather(salary_input)
            assert len(result.points) == 1
            assert result.points[0].source == "Cached"


def test_gather_unknown_module():
    agent = ResearchAgent()
    ui = UserInput(module_type="unknown")
    try:
        agent.gather(ui)
        assert False, "Should have raised ValueError"
    except ValueError as e:
        assert "Unknown module" in str(e)


def test_summarize():
    agent = ResearchAgent()
    from src.core.models import MarketDataPoint

    points = [
        MarketDataPoint(source="A", value=1),
        MarketDataPoint(source="B", value=2),
    ]
    summary = agent._summarize(points)
    assert "2 data points" in summary
    assert "A" in summary
    assert "B" in summary
