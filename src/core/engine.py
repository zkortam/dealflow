from src.core.action import ActionAgent
from src.core.models import NegotiationResult, UserInput
from src.core.research import ResearchAgent
from src.core.strategy import StrategyAgent


class NegotiationEngine:
    def __init__(self):
        self.research = ResearchAgent()
        self.strategy = StrategyAgent()
        self.action = ActionAgent()

    def analyze(self, user_input: UserInput) -> NegotiationResult:
        """Single entry point for ALL negotiation types."""
        # Step 1: Research — gather market data
        market_data = self.research.gather(user_input)

        # Step 2: Strategy — generate counter-offer
        strategy = self.strategy.generate(market_data, user_input)

        # Step 3: Action — format email and scripts
        result = self.action.prepare(strategy, user_input)

        # Attach the real market data
        result.market_data = market_data

        return result
