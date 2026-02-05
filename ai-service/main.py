"""
SmartGov AI Service - FastAPI server for CrewAI multi-agent orchestration
Handles dynamic scheme analysis and eligibility reasoning
"""

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from typing import List, Optional, Dict, Any
import os
from dotenv import load_dotenv

from crew.smartgov_crew import SmartGovCrew

load_dotenv()

app = FastAPI(
    title="SmartGov AI Service",
    description="Dynamic multi-agent system for government scheme eligibility",
    version="2.0.0"
)

# CORS configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Configure properly in production
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# Request/Response Models
class UserProfile(BaseModel):
    age: int
    gender: str = Field(..., pattern="^(male|female|other)$")
    state: str
    incomeRange: str
    occupation: str
    schemeTypeNeeded: str = Field(
        ...,
        description="Primary scheme category: Education, Employment, Business/Startup, Health, Housing, Pension, Skill Development, Agriculture, Disability Support, Women Welfare"
    )
    # Dynamic additional fields collected during progressive clarification
    additionalData: Optional[Dict[str, Any]] = {}


class SchemeRecommendation(BaseModel):
    schemeName: str
    eligibilityStatus: str  # "eligible", "partially_eligible", "not_eligible"
    confidence: float
    missingFields: List[str]
    explanation: str
    benefits: List[str]
    applicationLink: Optional[str]


class AnalysisResponse(BaseModel):
    recommendations: List[SchemeRecommendation]
    dynamicQuestions: List[Dict[str, Any]]
    summary: str


@app.get("/health")
async def health_check():
    """Health check endpoint"""
    return {
        "status": "healthy",
        "service": "SmartGov AI Service",
        "version": "2.0.0"
    }


@app.post("/analyze", response_model=AnalysisResponse)
async def analyze_eligibility(profile: UserProfile):
    """
    Main endpoint for dynamic eligibility analysis
    Uses CrewAI multi-agent system to:
    1. Filter schemes by gender and intent
    2. Dynamically extract eligibility requirements
    3. Match user profile against requirements
    4. Generate contextual questions for missing data
    5. Rank and explain recommendations
    """
    try:
        # Initialize CrewAI crew
        crew = SmartGovCrew()
        
        # Run multi-agent analysis
        result = await crew.analyze_user_eligibility(profile.dict())
        
        return result
    
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Analysis failed: {str(e)}"
        )


@app.post("/answer-questions")
async def answer_dynamic_questions(
    profile: UserProfile,
    answers: Dict[str, Any]
):
    """
    Re-run analysis with additional answers to dynamic questions
    Updates user profile and re-evaluates eligibility
    """
    try:
        # Merge answers into profile
        updated_profile = profile.dict()
        updated_profile["additionalData"].update(answers)
        
        # Re-run analysis
        crew = SmartGovCrew()
        result = await crew.analyze_user_eligibility(updated_profile)
        
        return result
    
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Re-analysis failed: {str(e)}"
        )


if __name__ == "__main__":
    import uvicorn
    port = int(os.getenv("PORT", 8000))
    uvicorn.run(app, host="0.0.0.0", port=port)
