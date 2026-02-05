"""
SmartGov Crew - Main orchestration of multi-agent system
Coordinates all 5 agents to perform dynamic eligibility analysis
"""

from crewai import Crew, Process
from typing import Dict, Any, List
import json
import asyncio

from crew.agents.requirement_analyzer import create_requirement_analysis_agent
from crew.agents.user_profiler import create_user_profiling_agent
from crew.agents.eligibility_reasoner import create_eligibility_reasoning_agent
from crew.agents.scheme_ranker import create_scheme_ranking_agent
from crew.agents.explainer import create_explanation_agent
from crew.tasks import (
    create_requirement_analysis_task,
    create_user_profiling_task,
    create_eligibility_reasoning_task,
    create_scheme_ranking_task,
    create_explanation_task
)
from data.schemes import get_all_schemes, get_schemes_by_gender


class SmartGovCrew:
    """Main crew orchestrator for SmartGov eligibility analysis"""
    
    def __init__(self):
        """Initialize all agents"""
        self.requirement_analyzer = create_requirement_analysis_agent()
        self.user_profiler = create_user_profiling_agent()
        self.eligibility_reasoner = create_eligibility_reasoning_agent()
        self.scheme_ranker = create_scheme_ranking_agent()
        self.explainer = create_explanation_agent()
    
    async def analyze_user_eligibility(self, user_profile: Dict[str, Any]) -> Dict[str, Any]:
        """
        Main orchestration method - runs complete eligibility analysis pipeline
        
        Pipeline:
        1. Apply gender pre-filtering (hard constraint)
        2. Normalize user profile
        3. For each relevant scheme:
           a. Extract requirements dynamically
           b. Evaluate eligibility
           c. Generate explanation
        4. Rank schemes by relevance
        5. Return recommendations + dynamic questions
        """
        
        # Step 1: Gender-aware pre-filtering (BEFORE AI analysis)
        gender = user_profile.get("gender", "").lower()
        filtered_schemes = get_schemes_by_gender(gender)
        
        # Further filter by schemeTypeNeeded if provided
        scheme_type_needed = user_profile.get("schemeTypeNeeded")
        if scheme_type_needed:
            # Keep exact matches + related categories
            filtered_schemes = self._filter_by_intent(filtered_schemes, scheme_type_needed)
        
        print(f"Pre-filtered to {len(filtered_schemes)} schemes based on gender={gender} and intent={scheme_type_needed}")
        
        # Step 2: Normalize user profile
        normalized_profile = await self._normalize_user_profile(user_profile)
        
        # Step 3: Analyze each scheme
        scheme_evaluations = []
        all_dynamic_questions = []
        
        for scheme in filtered_schemes:
            try:
                # Extract requirements from scheme description
                constraints = await self._extract_requirements(scheme)
                
                # Evaluate eligibility
                evaluation = await self._evaluate_eligibility(
                    normalized_profile,
                    constraints,
                    scheme
                )
                
                # Generate explanation
                explanation = await self._generate_explanation(scheme, evaluation)
                
                # Collect dynamic questions
                if evaluation.get("missingFields"):
                    all_dynamic_questions.extend(evaluation["missingFields"])
                
                scheme_evaluations.append({
                    "scheme": scheme,
                    "evaluation": evaluation,
                    "explanation": explanation
                })
                
            except Exception as e:
                print(f"Error analyzing scheme {scheme['name']}: {e}")
                continue
        
        # Step 4: Rank schemes
        ranked_results = await self._rank_schemes(
            scheme_evaluations,
            normalized_profile
        )
        
        # Step 5: Format final response
        recommendations = []
        for item in ranked_results:
            scheme = item["scheme"]
            evaluation = item["evaluation"]
            explanation = item["explanation"]
            
            recommendations.append({
                "schemeName": scheme["name"],
                "schemeId": scheme["id"],
                "category": scheme["category"],
                "eligibilityStatus": evaluation["eligibilityStatus"],
                "confidence": evaluation["confidence"],
                "missingFields": [q["field"] for q in evaluation.get("missingFields", [])],
                "explanation": explanation.get("summary", ""),
                "detailedExplanation": explanation,
                "benefits": scheme["benefits"],
                "applicationLink": scheme.get("officialLink"),
                "rank": item.get("rank", 0),
                "relevanceScore": item.get("overallScore", 0)
            })
        
        # Deduplicate dynamic questions
        unique_questions = self._deduplicate_questions(all_dynamic_questions)
        
        return {
            "recommendations": recommendations[:8],  # Top 8 only
            "dynamicQuestions": unique_questions[:5],  # Max 5 questions at a time
            "summary": self._generate_summary(recommendations, normalized_profile)
        }
    
    async def _normalize_user_profile(self, user_profile: Dict) -> Dict:
        """Normalize user profile using User Profiling Agent"""
        try:
            # Create task
            task = create_user_profiling_task(self.user_profiler, json.dumps(user_profile, indent=2))
            
            # Execute task using Crew (single agent, single task)
            crew = Crew(
                agents=[self.user_profiler],
                tasks=[task],
                process=Process.sequential,
                verbose=False
            )
            
            result = crew.kickoff()
            
            # Parse result
            if isinstance(result, str):
                # Try to extract JSON from result
                normalized = self._extract_json(result)
            else:
                normalized = result
            
            return normalized if normalized else user_profile
            
        except Exception as e:
            print(f"Profile normalization failed, using original: {e}")
            return user_profile
    
    async def _extract_requirements(self, scheme: Dict) -> List[Dict]:
        """Extract requirements from scheme using Requirement Analysis Agent"""
        try:
            # Create task
            task = create_requirement_analysis_task(
                self.requirement_analyzer,
                scheme["description"]
            )
            
            # Execute
            crew = Crew(
                agents=[self.requirement_analyzer],
                tasks=[task],
                process=Process.sequential,
                verbose=False
            )
            
            result = crew.kickoff()
            
            # Parse result
            if isinstance(result, str):
                constraints = self._extract_json(result)
            else:
                constraints = result
            
            return constraints if isinstance(constraints, list) else []
            
        except Exception as e:
            print(f"Requirement extraction failed for {scheme['name']}: {e}")
            return []
    
    async def _evaluate_eligibility(
        self,
        user_profile: Dict,
        constraints: List[Dict],
        scheme: Dict
    ) -> Dict:
        """Evaluate eligibility using Eligibility Reasoning Agent"""
        try:
            task = create_eligibility_reasoning_task(
                self.eligibility_reasoner,
                json.dumps(user_profile, indent=2),
                json.dumps(constraints, indent=2),
                scheme["name"]
            )
            
            crew = Crew(
                agents=[self.eligibility_reasoner],
                tasks=[task],
                process=Process.sequential,
                verbose=False
            )
            
            result = crew.kickoff()
            
            if isinstance(result, str):
                evaluation = self._extract_json(result)
            else:
                evaluation = result
            
            return evaluation if evaluation else {
                "eligibilityStatus": "not_eligible",
                "confidence": 0.1,
                "reasoning": "Evaluation failed"
            }
            
        except Exception as e:
            print(f"Eligibility evaluation failed for {scheme['name']}: {e}")
            return {
                "eligibilityStatus": "not_eligible",
                "confidence": 0.1,
                "reasoning": f"Error: {str(e)}"
            }
    
    async def _generate_explanation(self, scheme: Dict, evaluation: Dict) -> Dict:
        """Generate explanation using Explanation Agent"""
        try:
            task = create_explanation_task(
                self.explainer,
                scheme,
                evaluation
            )
            
            crew = Crew(
                agents=[self.explainer],
                tasks=[task],
                process=Process.sequential,
                verbose=False
            )
            
            result = crew.kickoff()
            
            if isinstance(result, str):
                explanation = self._extract_json(result)
            else:
                explanation = result
            
            return explanation if explanation else {"summary": "No explanation available"}
            
        except Exception as e:
            print(f"Explanation generation failed: {e}")
            return {"summary": "Explanation unavailable"}
    
    async def _rank_schemes(self, scheme_evaluations: List[Dict], user_profile: Dict) -> List[Dict]:
        """Rank schemes using Scheme Ranking Agent"""
        try:
            # Prepare data
            eligibility_results = [
                {
                    "schemeId": item["scheme"]["id"],
                    "schemeName": item["scheme"]["name"],
                    "category": item["scheme"]["category"],
                    "evaluation": item["evaluation"]
                }
                for item in scheme_evaluations
            ]
            
            user_intent = {
                "schemeTypeNeeded": user_profile.get("intent", {}).get("schemeTypeNeeded") or user_profile.get("schemeTypeNeeded"),
                "age": user_profile.get("demographics", {}).get("age") or user_profile.get("age"),
                "income": user_profile.get("economic", {}).get("income_annual") or 0
            }
            
            task = create_scheme_ranking_task(
                self.scheme_ranker,
                json.dumps(eligibility_results, indent=2),
                json.dumps(user_intent, indent=2)
            )
            
            crew = Crew(
                agents=[self.scheme_ranker],
                tasks=[task],
                process=Process.sequential,
                verbose=False
            )
            
            result = crew.kickoff()
            
            if isinstance(result, str):
                ranking = self._extract_json(result)
            else:
                ranking = result
            
            # Merge ranking back with evaluations
            ranked_schemes = ranking.get("rankedSchemes", []) if ranking else []
            
            # Map back to original evaluations
            ranked_evaluations = []
            for ranked in ranked_schemes:
                for item in scheme_evaluations:
                    if item["scheme"]["id"] == ranked["schemeId"]:
                        ranked_evaluations.append({
                            **item,
                            "rank": ranked.get("rank"),
                            "overallScore": ranked.get("overallScore")
                        })
                        break
            
            return ranked_evaluations
            
        except Exception as e:
            print(f"Ranking failed, returning unranked: {e}")
            # Return as-is sorted by confidence
            return sorted(
                scheme_evaluations,
                key=lambda x: x["evaluation"].get("confidence", 0),
                reverse=True
            )
    
    def _filter_by_intent(self, schemes: List[Dict], intent: str) -> List[Dict]:
        """Filter schemes by user intent (schemeTypeNeeded)"""
        # Exact match
        exact_matches = [s for s in schemes if s["category"].lower() == intent.lower()]
        
        # Related matches
        related = []
        intent_lower = intent.lower()
        
        # Define related categories
        relations = {
            "employment": ["skill development", "education"],
            "business / startup": ["skill development", "employment"],
            "education": ["employment", "skill development"],
            "skill development": ["employment", "education"],
            "women welfare": ["education", "business / startup", "health"]
        }
        
        related_categories = relations.get(intent_lower, [])
        for scheme in schemes:
            if scheme not in exact_matches:
                if any(rel in scheme["category"].lower() for rel in related_categories):
                    related.append(scheme)
        
        # Return exact + related (prioritize exact)
        return exact_matches + related
    
    def _deduplicate_questions(self, questions: List[Dict]) -> List[Dict]:
        """Remove duplicate questions"""
        seen = set()
        unique = []
        for q in questions:
            field = q.get("field")
            if field and field not in seen:
                seen.add(field)
                unique.append(q)
        return unique
    
    def _generate_summary(self, recommendations: List[Dict], profile: Dict) -> str:
        """Generate overall summary"""
        eligible_count = sum(1 for r in recommendations if r["eligibilityStatus"] == "eligible")
        partial_count = sum(1 for r in recommendations if r["eligibilityStatus"] == "partially_eligible")
        
        if eligible_count > 0:
            return f"Found {eligible_count} scheme(s) you're eligible for and {partial_count} that need more information."
        elif partial_count > 0:
            return f"Found {partial_count} scheme(s) you may be eligible for - just need a few more details."
        else:
            return "No exact matches found, but we've identified similar schemes that might help."
    
    def _extract_json(self, text: str) -> Any:
        """Extract JSON from text that might contain markdown or extra text"""
        try:
            # Try direct parse first
            return json.loads(text)
        except:
            # Try to find JSON in text
            import re
            # Look for JSON object or array
            json_match = re.search(r'(\{.*\}|\[.*\])', text, re.DOTALL)
            if json_match:
                try:
                    return json.loads(json_match.group(1))
                except:
                    pass
        return None
