from src.core.models import UserInput
from src.modules.rent_config import FORM_FIELDS, get_data_sources


def test_get_data_sources_returns_two(rent_input):
    sources = get_data_sources(rent_input)
    assert len(sources) == 2


def test_zillow_url(rent_input):
    sources = get_data_sources(rent_input)
    zillow = sources[0]
    assert zillow.name == "Zillow Rentals"
    assert "zillow.com" in zillow.url_template


def test_rent_control_url(rent_input):
    sources = get_data_sources(rent_input)
    rc = sources[1]
    assert rc.name == "Rent Control Laws"
    assert "rent+control" in rc.url_template


def test_zillow_schema(rent_input):
    sources = get_data_sources(rent_input)
    schema = sources[0].output_schema
    assert schema is not None
    assert "median_rent" in schema["properties"]


def test_form_fields():
    keys = [f["key"] for f in FORM_FIELDS]
    assert "neighborhood" in keys
    assert "bedrooms" in keys
    assert "current_rent" in keys
    assert "proposed_rent" in keys
