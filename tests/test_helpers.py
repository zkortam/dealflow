import pytest

from src.core.helpers import extract_json


def test_extract_json_code_block():
    text = 'Here is the result:\n```json\n{"key": "value"}\n```\nDone.'
    assert extract_json(text) == {"key": "value"}


def test_extract_json_raw():
    text = '{"strategy": {"target": 100}}'
    assert extract_json(text) == {"strategy": {"target": 100}}


def test_extract_json_embedded():
    text = 'Some preamble {"data": 42} some trailing text'
    assert extract_json(text) == {"data": 42}


def test_extract_json_code_block_no_lang():
    text = "```\n{\"a\": 1}\n```"
    assert extract_json(text) == {"a": 1}


def test_extract_json_failure():
    with pytest.raises((ValueError, Exception)):
        extract_json("no json here at all")
