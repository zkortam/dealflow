from src.core.models import DataSource, UserInput

FORM_FIELDS = [
    {"key": "company", "label": "Company", "type": "text", "required": True, "placeholder": "Google"},
    {"key": "role", "label": "Job Title", "type": "text", "required": True, "placeholder": "Senior Software Engineer"},
    {"key": "level", "label": "Level (if known)", "type": "text", "required": False, "placeholder": "L5"},
    {"key": "location", "label": "Location", "type": "text", "required": True, "placeholder": "Mountain View, CA"},
    {"key": "current_offer", "label": "Base Salary Offer ($)", "type": "number", "required": True, "placeholder": "185000"},
    {"key": "total_comp", "label": "Total Comp (if known) ($)", "type": "number", "required": False, "placeholder": "280000"},
    {"key": "competing_offers", "label": "Competing Offers (comma-separated)", "type": "text", "required": False, "placeholder": "195000, 200000"},
]


def get_data_sources(user_input: UserInput) -> list[DataSource]:
    company = user_input.company or ""
    role = user_input.role or ""
    level = user_input.level or ""
    location = user_input.location or ""

    company_slug = company.lower().replace(" ", "-")
    role_slug = role.lower().replace(" ", "-")

    return [
        DataSource(
            name="Levels.fyi",
            url_template=f"https://www.levels.fyi/companies/{company_slug}/salaries.md",
            extraction_task=(
                f"Extract salary data for {role} {level} at {company} in {location}. "
                f"Return median base salary, total compensation, stock, bonus, and sample size."
            ),
            output_schema={
                "type": "object",
                "properties": {
                    "median_base": {"type": "number"},
                    "median_tc": {"type": "number"},
                    "p25_base": {"type": "number"},
                    "p75_base": {"type": "number"},
                    "sample_size": {"type": "integer"},
                },
            },
        ),
        DataSource(
            name="Glassdoor",
            url_template=f"https://www.glassdoor.com/Salaries/{role_slug}-salary-SRCH_KO0,{len(role)}.htm",
            extraction_task=(
                f"Extract salary range for {role} at {company} in {location}. "
                f"Return low, median, and high salary estimates. "
                f"If this URL fails, search for '{company} {role} salary glassdoor'."
            ),
            output_schema={
                "type": "object",
                "properties": {
                    "low": {"type": "number"},
                    "median": {"type": "number"},
                    "high": {"type": "number"},
                },
            },
        ),
    ]
