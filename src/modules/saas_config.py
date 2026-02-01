from src.core.models import DataSource, UserInput

FORM_FIELDS = [
    {"key": "tool_name", "label": "SaaS Tool", "type": "text", "required": True, "placeholder": "Datadog"},
    {"key": "seats", "label": "Number of Seats", "type": "number", "required": True, "placeholder": "50"},
    {"key": "quoted_price", "label": "Quoted Annual Price ($)", "type": "number", "required": True, "placeholder": "45000"},
    {"key": "contract_term", "label": "Contract Term", "type": "text", "required": False, "placeholder": "1 year"},
    {"key": "current_provider", "label": "Current/Alternative Provider", "type": "text", "required": False, "placeholder": "New Relic"},
]


def get_data_sources(user_input: UserInput) -> list[DataSource]:
    tool = user_input.tool_name or ""
    tool_slug = tool.lower().replace(" ", "")
    g2_slug = tool.lower().replace(" ", "-")

    return [
        DataSource(
            name=f"{tool} Pricing Page",
            url_template=f"https://www.{tool_slug}.com/pricing",
            extraction_task=(
                f"Extract all pricing tiers and per-seat costs for {tool}. "
                f"Include enterprise pricing if available. Return tier names, prices, and features."
            ),
            output_schema={
                "type": "object",
                "properties": {
                    "tiers": {"type": "array", "items": {"type": "object"}},
                    "per_seat_monthly": {"type": "number"},
                    "enterprise_contact": {"type": "boolean"},
                },
            },
        ),
        DataSource(
            name="G2 Reviews",
            url_template=f"https://www.g2.com/products/{g2_slug}/reviews",
            extraction_task=(
                f"Extract pricing mentions and competitor comparisons for {tool} from reviews. "
                f"Look for what companies actually pay vs list price."
            ),
        ),
    ]
