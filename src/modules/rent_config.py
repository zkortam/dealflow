from src.core.models import DataSource, UserInput

FORM_FIELDS = [
    {"key": "neighborhood", "label": "Neighborhood / City", "type": "text", "required": True, "placeholder": "Mission District, San Francisco"},
    {"key": "bedrooms", "label": "Bedrooms", "type": "number", "required": True, "placeholder": "2"},
    {"key": "current_rent", "label": "Current Monthly Rent ($)", "type": "number", "required": True, "placeholder": "2800"},
    {"key": "proposed_rent", "label": "Proposed New Rent ($)", "type": "number", "required": True, "placeholder": "3200"},
]


def get_data_sources(user_input: UserInput) -> list[DataSource]:
    neighborhood = user_input.neighborhood or ""
    bedrooms = user_input.bedrooms or 1

    neighborhood_slug = neighborhood.replace(" ", "-")
    neighborhood_query = neighborhood.replace(" ", "+")

    return [
        DataSource(
            name="Zillow Rentals",
            url_template=f"https://www.zillow.com/homes/for_rent/{neighborhood_slug}/",
            extraction_task=(
                f"Extract rental listings for {bedrooms}-bedroom apartments in {neighborhood}. "
                f"Return average rent, median rent, number of listings, and price range."
            ),
            output_schema={
                "type": "object",
                "properties": {
                    "average_rent": {"type": "number"},
                    "median_rent": {"type": "number"},
                    "num_listings": {"type": "integer"},
                    "price_range": {
                        "type": "object",
                        "properties": {
                            "low": {"type": "number"},
                            "high": {"type": "number"},
                        },
                    },
                },
            },
        ),
        DataSource(
            name="Rent Control Laws",
            url_template=f"https://www.google.com/search?q={neighborhood_query}+rent+control+laws+maximum+increase",
            extraction_task=(
                f"Find rent control or rent stabilization laws for {neighborhood}. "
                f"Return whether rent control applies, maximum annual increase percentage, "
                f"and relevant statute."
            ),
        ),
    ]
