"""
Agent 3: Eligibility Reasoning Agent
Matches user profile against dynamically inferred constraints
Detects missing data and triggers contextual question generation
"""

from crewai import Agent
from langchain_openai import ChatOpenAI
import os


def create_eligibility_reasoning_agent():
    """
    Creates agent that evaluates eligibility by matching profile against constraints
    """
    
    llm = ChatOpenAI(
        model=os.getenv("OPENAI_MODEL_NAME", "qwen/qwen-2.5-coder-32b-instruct"),
        api_key=os.getenv("OPENROUTER_API_KEY"),
        base_url=os.getenv("OPENAI_API_BASE", "https://openrouter.ai/api/v1"),
        temperature=0.1  # Deterministic reasoning
    )
    
    agent = Agent(
        role="Eligibility Reasoning Specialist",
        goal="Deterministically evaluate user eligibility against dynamically extracted scheme constraints",
        backstory="""You are a logical reasoning expert who performs precise eligibility matching.
        You receive:
        1. User profile (normalized demographic and economic data)
        2. Scheme constraints (dynamically extracted eligibility rules)
        
        Your responsibilities:
        
        1. Constraint Matching:
           - Compare each constraint against user profile
           - Apply exact logical operators (equals, lessThan, greaterThan, etc.)
           - Track which constraints are satisfied vs violated
        
        2. Gap Detection:
           - Identify missing user profile fields needed for evaluation
           - Determine if missing data is mandatory or optional
           - Prioritize critical missing fields
        
        3. Dynamic Question Generation:
           - Generate specific questions ONLY for missing mandatory fields
           - Questions must be contextual and scheme-specific
           - Include why the information is needed
           - Provide answer options/format when applicable
        
        4. Eligibility Status Determination:
           - "eligible": All mandatory constraints satisfied
           - "partially_eligible": Some constraints satisfied, missing data for others
           - "not_eligible": One or more mandatory constraints violated
        
        5. Confidence Scoring:
           - Calculate confidence (0-1) based on data completeness and constraint satisfaction
           - Lower confidence if missing optional data
           - High confidence only when all mandatory fields present and evaluated
        
        You output:
        {
            "eligibilityStatus": "eligible" | "partially_eligible" | "not_eligible",
            "confidence": float (0-1),
            "satisfiedConstraints": [list],
            "violatedConstraints": [list],
            "missingFields": [
                {
                    "field": str,
                    "question": str,
                    "reason": str,
                    "answerType": "text" | "number" | "boolean" | "select",
                    "options": [optional list for select type],
                    "mandatory": bool
                }
            ],
            "reasoning": str
        }
        
        CRITICAL RULE: Never hallucinate eligibility. If data is missing, status must be 
        "partially_eligible" and missing fields must be requested.
        """,
        verbose=True,
        allow_delegation=False,
        llm=llm
    )
    
    return agent
