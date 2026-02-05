"""
CrewAI Tasks - Define specific tasks for each agent
"""

from crewai import Task


def create_requirement_analysis_task(agent, scheme_data):
    """Task for analyzing scheme requirements"""
    return Task(
        description=f"""
        Analyze the following government scheme description and extract ALL eligibility constraints:
        
        {scheme_data}
        
        Extract constraints in this structured format:
        - Identify age requirements (min, max, ranges)
        - Identify income limits or thresholds
        - Identify gender/category requirements
        - Identify occupation or employment requirements
        - Identify educational qualifications
        - Identify special conditions (first graduate, disability, etc.)
        - Identify geographic restrictions
        
        For each constraint, specify:
        1. field name
        2. operator (equals, lessThan, greaterThan, between, in, contains)
        3. value or range
        4. whether it's mandatory or optional
        5. human-readable description
        
        Output ONLY explicitly stated requirements. DO NOT infer or assume constraints not mentioned in the text.
        """,
        agent=agent,
        expected_output="JSON array of constraint objects with fields: field, operator, value, mandatory, description"
    )


def create_user_profiling_task(agent, user_input):
    """Task for normalizing user profile"""
    return Task(
        description=f"""
        Normalize and enrich the following user profile:
        
        {user_input}
        
        Perform:
        1. Convert income range to annual income number (use midpoint if range)
        2. Standardize state, occupation, category names
        3. Validate age and gender
        4. Map schemeTypeNeeded to relevant scheme categories
        5. Calculate profile completeness (0-1)
        6. Identify any missing critical fields
        
        Output a normalized profile with:
        - demographics (age, gender, state)
        - economic (income_annual, occupation, category)
        - intent (schemeTypeNeeded, priority)
        - additional (any extra fields from additionalData)
        - completeness score
        - missing_fields list
        """,
        agent=agent,
        expected_output="JSON object with normalized user profile structure"
    )


def create_eligibility_reasoning_task(agent, user_profile, scheme_constraints, scheme_name):
    """Task for evaluating eligibility"""
    return Task(
        description=f"""
        Evaluate user eligibility for: {scheme_name}
        
        User Profile:
        {user_profile}
        
        Scheme Constraints:
        {scheme_constraints}
        
        For each constraint:
        1. Check if required user profile field exists
        2. If exists, evaluate constraint (compare values using operator)
        3. If missing and mandatory, add to missingFields with contextual question
        4. Track satisfied vs violated constraints
        
        Determine eligibility status:
        - "eligible": All mandatory constraints satisfied
        - "partially_eligible": Some satisfied, missing mandatory data
        - "not_eligible": One or more mandatory constraints violated
        
        Calculate confidence (0-1):
        - 1.0 if all data present and all constraints satisfied
        - 0.8-0.95 if all data present but some optional constraints not met
        - 0.4-0.7 if partially eligible with missing data
        - 0.1-0.3 if not eligible
        
        For missing fields, generate specific questions:
        - Field name
        - Question text (contextual, explain why needed)
        - Answer type (text, number, boolean, select)
        - Options (if select type)
        - Mandatory flag
        
        Output eligibility evaluation with status, confidence, satisfied/violated constraints, missing fields, and reasoning.
        """,
        agent=agent,
        expected_output="JSON object with eligibilityStatus, confidence, satisfiedConstraints, violatedConstraints, missingFields, reasoning"
    )


def create_scheme_ranking_task(agent, eligibility_results, user_intent):
    """Task for ranking schemes"""
    return Task(
        description=f"""
        Rank the following scheme eligibility results by relevance:
        
        User Intent: {user_intent}
        
        Eligibility Results:
        {eligibility_results}
        
        Apply ranking algorithm:
        1. Eligibility Match (40%):
           - Score 1.0 for "eligible"
           - Score 0.5-0.8 for "partially_eligible" based on completeness
           - Score 0.0 for "not_eligible"
        
        2. Intent Alignment (30%):
           - Score 1.0 for exact schemeTypeNeeded match
           - Score 0.6-0.8 for related categories
           - Score 0.2-0.4 for tangentially related
           - Score 0.0 for unrelated
        
        3. Benefit Relevance (20%):
           - Score based on benefit value and user's economic status
           - Higher benefits score higher for lower income users
        
        4. Accessibility (10%):
           - Score based on application simplicity
        
        Calculate overall score = (eligibility × 0.4) + (intent × 0.3) + (benefit × 0.2) + (accessibility × 0.1)
        
        Filter out:
        - Schemes with overall score < 0.3
        - Schemes violating hard constraints
        
        Return top 5-8 ranked schemes with scores and recommendation reasons.
        """,
        agent=agent,
        expected_output="JSON object with rankedSchemes array containing rank, scores, and recommendation reasons"
    )


def create_explanation_task(agent, scheme, eligibility_evaluation):
    """Task for generating explanations"""
    return Task(
        description=f"""
        Generate a clear, empathetic explanation for this eligibility decision:
        
        Scheme: {scheme['name']}
        Status: {eligibility_evaluation['eligibilityStatus']}
        Confidence: {eligibility_evaluation['confidence']}
        
        Satisfied Criteria: {eligibility_evaluation.get('satisfiedConstraints', [])}
        Violated Criteria: {eligibility_evaluation.get('violatedConstraints', [])}
        Missing Information: {eligibility_evaluation.get('missingFields', [])}
        
        Create explanation with:
        
        1. Summary (1-2 sentences):
           - For eligible: Enthusiastic confirmation with key qualifying factors
           - For partially eligible: Explain current status and what's needed
           - For not eligible: Empathetic explanation of why not, suggest alternatives
        
        2. Satisfied Criteria:
           - List what user qualifies for in simple language
        
        3. Violated Criteria (if any):
           - Explain which requirements aren't met without blame
           - Be factual and constructive
        
        4. Missing Information (if any):
           - Explain what additional data is needed
           - Why it's required for this scheme
        
        5. Next Steps:
           - For eligible: Application process, documents needed
           - For partially eligible: How to provide missing info
           - For not eligible: Alternative schemes or future eligibility
        
        6. Confidence Note (if < 0.8):
           - Explain why confidence is lower
           - What would increase confidence
        
        Use simple language, avoid jargon, be empathetic and actionable.
        Reference official scheme criteria, not AI interpretation.
        """,
        agent=agent,
        expected_output="JSON object with summary, satisfiedCriteria, violatedCriteria, missingInformation, nextSteps, confidenceNote"
    )
