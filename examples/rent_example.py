"""Usage example: Rent negotiation with DealFlow."""

import os, sys
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from src.core.models import UserInput
from src.modules.rent_config import FORM_FIELDS, get_data_sources

# 1. Show available form fields
print("Rent Negotiation Form Fields:")
for f in FORM_FIELDS:
    req = "*" if f["required"] else " "
    print(f"  [{req}] {f['label']} ({f['type']}) — e.g. {f['placeholder']}")

# 2. Create a user input
user_input = UserInput(
    module_type="rent",
    neighborhood="Mission District, San Francisco",
    bedrooms=2,
    current_rent=2800,
    proposed_rent=3200,
)

# 3. Get data sources for research
sources = get_data_sources(user_input)
print(f"\nData sources ({len(sources)}):")
for s in sources:
    print(f"  - {s.name}: {s.url_template}")
