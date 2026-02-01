"""Usage example: Salary negotiation with DealFlow."""

import os, sys
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from src.core.models import UserInput
from src.modules.salary_config import FORM_FIELDS, get_data_sources

# 1. Show available form fields
print("Salary Negotiation Form Fields:")
for f in FORM_FIELDS:
    req = "*" if f["required"] else " "
    print(f"  [{req}] {f['label']} ({f['type']}) — e.g. {f['placeholder']}")

# 2. Create a user input
user_input = UserInput(
    module_type="salary",
    company="Google",
    role="Senior Software Engineer",
    level="L5",
    location="Mountain View, CA",
    current_offer=185000,
    total_comp=280000,
    competing_offers=[195000, 200000],
)

# 3. Get data sources for research
sources = get_data_sources(user_input)
print(f"\nData sources ({len(sources)}):")
for s in sources:
    print(f"  - {s.name}: {s.url_template}")

# 4. Full analysis (requires API keys)
# from src.core.engine import NegotiationEngine
# engine = NegotiationEngine()
# result = engine.analyze(user_input)
# print(result.strategy.counter_offer)
