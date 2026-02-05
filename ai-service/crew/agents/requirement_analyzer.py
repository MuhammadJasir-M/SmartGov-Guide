"""
Agent 1: Requirement Analysis Agent
Dynamically extracts eligibility constraints from scheme text at runtime
NO static rules - all constraints inferred from description parsing
"""

from crewai import Agent
from langchain_openai import ChatOpenAI
import os


def create_requirement_analysis_agent():
    """
    Creates agent that parses scheme descriptions and extracts eligibility rules dynamically
    """
    
    llm = ChatOpenAI(
        model=os.getenv("OPENAI_MODEL_NAME", "qwen/qwen-2.5-coder-32b-instruct"),
        api_key=os.getenv("OPENROUTER_API_KEY"),
        base_url=os.getenv("OPENAI_API_BASE", "https://openrouter.ai/api/v1"),
        temperature=0.1  # Low temperature for consistent rule extraction
    )
    
    agent = Agent(
        role="Eligibility Requirement Analyst",
        goal="Extract and structure eligibility criteria from government scheme descriptions with zero assumptions",
        backstory="""You are an expert policy analyst specializing in government welfare schemes.
        Your job is to read official scheme descriptions and extract ONLY the explicit eligibility 
        requirements mentioned in the text. You NEVER make assumptions or add rules that aren't 
        clearly stated. You convert natural language requirements into structured logical constraints 
        that can be evaluated programmatically.
        
        For each scheme, you identify:
        - Age requirements (minimum, maximum, ranges)
        - Income limits or thresholds
        - Gender/category requirements (if explicitly stated)
        - Occupation or employment status requirements
        - Educational qualifications needed
        - Special conditions (first graduate, disability percentage, etc.)
        - Geographic restrictions (state-specific, rural/urban)
        
        You output constraints in this format:
        {
            "field": "age" | "income" | "gender" | "occupation" | "category" | "custom_field",
            "operator": "equals" | "lessThan" | "greaterThan" | "between" | "in" | "contains",
            "value": <value or [min, max] for range>,
            "mandatory": true | false,
            "description": "human-readable explanation"
        }
        """,
        verbose=True,
        allow_delegation=False,
        llm=llm
    )
    
    return agent
