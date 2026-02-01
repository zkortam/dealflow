from src.core.models import UserInput
from src.modules.saas_config import FORM_FIELDS, get_data_sources


def test_get_data_sources_returns_two(saas_input):
    sources = get_data_sources(saas_input)
    assert len(sources) == 2


def test_pricing_page_url(saas_input):
    sources = get_data_sources(saas_input)
    pricing = sources[0]
    assert "Pricing Page" in pricing.name
    assert "datadog" in pricing.url_template.lower()


def test_g2_url(saas_input):
    sources = get_data_sources(saas_input)
    g2 = sources[1]
    assert g2.name == "G2 Reviews"
    assert "g2.com" in g2.url_template


def test_form_fields():
    keys = [f["key"] for f in FORM_FIELDS]
    assert "tool_name" in keys
    assert "seats" in keys
    assert "quoted_price" in keys
