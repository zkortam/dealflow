from src.core.models import UserInput
from src.modules.salary_config import FORM_FIELDS, get_data_sources


def test_get_data_sources_returns_two(salary_input):
    sources = get_data_sources(salary_input)
    assert len(sources) == 2


def test_levelsfyi_url(salary_input):
    sources = get_data_sources(salary_input)
    levels = sources[0]
    assert levels.name == "Levels.fyi"
    assert "google" in levels.url_template.lower()
    assert levels.url_template.endswith("/salaries.md")


def test_glassdoor_url(salary_input):
    sources = get_data_sources(salary_input)
    glassdoor = sources[1]
    assert glassdoor.name == "Glassdoor"
    assert "glassdoor.com" in glassdoor.url_template


def test_levelsfyi_schema(salary_input):
    sources = get_data_sources(salary_input)
    schema = sources[0].output_schema
    assert schema is not None
    assert "median_base" in schema["properties"]
    assert "median_tc" in schema["properties"]


def test_form_fields():
    keys = [f["key"] for f in FORM_FIELDS]
    assert "company" in keys
    assert "role" in keys
    assert "current_offer" in keys


def test_form_fields_required():
    required = [f["key"] for f in FORM_FIELDS if f["required"]]
    assert "company" in required
    assert "role" in required
    assert "location" in required


def test_empty_company():
    ui = UserInput(module_type="salary")
    sources = get_data_sources(ui)
    assert len(sources) == 2
