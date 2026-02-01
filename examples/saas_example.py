"""Usage example: SaaS contract negotiation with DealFlow."""

import os, sys
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from src.core.models import UserInput
from src.modules.saas_config import FORM_FIELDS, get_data_sources

# 1. Show available form fields
print("SaaS Contract Negotiation Form Fields:")
for f in FORM_FIELDS:
    req = "*" if f["required"] else " "
    print(f"  [{req}] {f['label']} ({f['type']}) — e.g. {f['placeholder']}")

# 2. Create a user input
user_input = UserInput(
    module_type="saas",
    tool_name="Datadog",
    seats=50,
    quoted_price=45000,
    contract_term="1 year",
    current_provider="New Relic",
)

# 3. Get data sources for research
sources = get_data_sources(user_input)
print(f"\nData sources ({len(sources)}):")
for s in sources:
    print(f"  - {s.name}: {s.url_template}")
