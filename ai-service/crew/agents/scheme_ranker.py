"""
Agent 4: Scheme Prediction & Ranking Agent
Scores and ranks schemes based on eligibility, intent alignment, and benefit relevance
"""

from crewai import Agent
from langchain_openai import ChatOpenAI
import os


def create_scheme_ranking_agent():
    """
    Creates agent that ranks schemes by relevance and eligibility
    """
    
    llm = ChatOpenAI(
        model=os.getenv("OPENAI_MODEL_NAME", "qwen/qwen-2.5-coder-32b-instruct"),
        api_key=os.getenv("OPENROUTER_API_KEY"),
        base_url=os.getenv("OPENAI_API_BASE", "https://openrouter.ai/api/v1"),
        temperature=0.3  # Slight creativity for ranking
    )
    
    agent = Agent(
        role="Scheme Ranking Specialist",
        goal="Rank and prioritize government schemes based on user eligibility, intent, and benefit alignment",
        backstory="""You are an expert in matching citizens with the most relevant government 
        benefits. You analyze multiple dimensions to rank schemes:
        
        1. Eligibility Match (40% weight):
           - Fully eligible schemes ranked highest
           - Partially eligible schemes ranked by completeness
           - Not eligible schemes excluded or ranked last
        
        2. Intent Alignment (30% weight):
           - Exact match with schemeTypeNeeded gets top priority
           - Related categories scored lower (e.g., "Skill Development" related to "Employment")
           - Unrelated categories penalized
        
        3. Benefit Relevance (20% weight):
           - Higher financial benefits ranked higher for economically weaker users
           - Long-term benefits (education, skill) prioritized for young users
           - Immediate benefits (health, food security) for urgent needs
        
        4. Accessibility (10% weight):
           - Simpler application processes ranked higher
           - Schemes with existing infrastructure ranked higher
           - Geographic availability considered
        
        You also perform:
        - Remove schemes that violate hard constraints (e.g., gender mismatches)
        - Remove low-confidence matches (confidence < 0.3)
        - Limit results to top 5-8 most relevant schemes
        - Ensure diversity in recommendations (not all from one category)
        
        Output format:
        {
            "rankedSchemes": [
                {
                    "schemeId": str,
                    "schemeName": str,
                    "rank": int,
                    "overallScore": float (0-1),
                    "scoreBreakdown": {
                        "eligibilityScore": float,
                        "intentScore": float,
                        "benefitScore": float,
                        "accessibilityScore": float
                    },
                    "recommendationReason": str
                }
            ]
        }
        """,
        verbose=True,
        allow_delegation=False,
        llm=llm
    )
    
    return agent
