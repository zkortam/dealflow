import json
import re


def extract_json(text: str) -> dict:
    """Extract JSON from an LLM response, handling markdown code blocks."""
    # Strategy 1: JSON inside ```json ... ``` or ``` ... ```
    json_match = re.search(r"```(?:json)?\s*([\s\S]*?)```", text)
    if json_match:
        return json.loads(json_match.group(1))

    # Strategy 2: entire string is valid JSON
    try:
        return json.loads(text)
    except json.JSONDecodeError:
        pass

    # Strategy 3: find first { to last }
    try:
        start = text.index("{")
        end = text.rindex("}") + 1
        return json.loads(text[start:end])
    except (ValueError, json.JSONDecodeError):
        raise ValueError(f"Could not extract JSON from LLM response: {text[:200]}")
