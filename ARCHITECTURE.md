# SmartGov Guide — Dynamic Multi-Agent AI Architecture

## 🎯 Overview

SmartGov Guide has been **completely redesigned** to implement a **fully dynamic, CrewAI-based multi-agent system** that eliminates all hardcoded eligibility rules and implements explainable AI for government welfare scheme recommendations.

---

## 🏗️ Architecture

### System Components

```
┌─────────────────────┐
│   React Frontend    │  - User interface
│   (Port 80)         │  - Dynamic form with schemeTypeNeeded
└──────────┬──────────┘  - Progressive clarification modal
           │
           ▼
┌─────────────────────┐
│  Node.js Backend    │  - API orchestrator
│   (Port 5000)       │  - Request validation
└──────────┬──────────┘  - Session management
           │
           ▼
┌─────────────────────┐
│ Python AI Service   │  - CrewAI multi-agent system
│   (Port 8000)       │  - Dynamic rule extraction
└─────────────────────┘  - Runtime constraint evaluation
```

---

## 🤖 Multi-Agent System (CrewAI)

### Agent 1: Requirement Analysis Agent

**Role:** Extract eligibility constraints from scheme descriptions

**Input:** Raw scheme text (unstructured)  
**Output:** Structured constraints

```json
{
  "field": "age",
  "operator": "greaterThan",
  "value": 18,
  "mandatory": true,
  "description": "Must be 18 years or older"
}
```

**Key Rule:** NO assumptions - only extract explicitly stated requirements

---

### Agent 2: User Profiling Agent

**Role:** Normalize and enrich user profile

**Responsibilities:**

- Convert income ranges to numerical values
- Standardize state names, occupations
- Map `schemeTypeNeeded` to categories
- Calculate profile completeness (0-1)
- Track missing critical fields

**Output:**

```json
{
  "demographics": { "age": 25, "gender": "female", "state": "Karnataka" },
  "economic": { "income_annual": 250000, "occupation": "student" },
  "intent": { "schemeTypeNeeded": "Education" },
  "completeness": 0.85,
  "missing_fields": []
}
```

---

### Agent 3: Eligibility Reasoning Agent

**Role:** Match user profile against dynamically extracted constraints

**Process:**

1. For each constraint, check if user profile has required field
2. If present → evaluate (compare using operator)
3. If missing and mandatory → generate contextual question
4. Track satisfied vs violated constraints

**Output:**

```json
{
  "eligibilityStatus": "partially_eligible",
  "confidence": 0.7,
  "satisfiedConstraints": [...],
  "violatedConstraints": [],
  "missingFields": [
    {
      "field": "isFirstGraduate",
      "question": "Are you the first graduate in your family?",
      "reason": "Required for Pragati Scholarship eligibility",
      "answerType": "boolean",
      "mandatory": true
    }
  ]
}
```

**Critical Rule:** Status = `"partially_eligible"` if ANY mandatory data is missing

---

### Agent 4: Scheme Prediction & Ranking Agent

**Role:** Score and rank schemes by relevance

**Ranking Algorithm:**

- **Eligibility Match (40%):** Fully eligible = 1.0, partially = 0.5-0.8, not eligible = 0.0
- **Intent Alignment (30%):** Exact `schemeTypeNeeded` match = 1.0, related = 0.6-0.8
- **Benefit Relevance (20%):** Higher benefits for lower income users
- **Accessibility (10%):** Simpler application processes ranked higher

**Filters:**

- Remove schemes with overall score < 0.3
- Remove gender-incompatible schemes (pre-filtered)
- Limit to top 5-8 schemes

---

### Agent 5: Explanation & Transparency Agent

**Role:** Generate plain-English explanations

**Explanation Types:**

- **Eligible:** Enthusiastic confirmation + key qualifying factors
- **Partially Eligible:** Current status + what's needed
- **Not Eligible:** Empathetic explanation + suggest alternatives

**Output:**

```json
{
  "summary": "You qualify for this scheme based on your student status and income",
  "satisfiedCriteria": ["Age 18+", "Student occupation", "Income below ₹3L"],
  "violatedCriteria": [],
  "missingInformation": ["First graduate status"],
  "nextSteps": "Visit the official portal and complete the online application",
  "confidenceNote": "Confidence is 70% - answer 1 more question to increase"
}
```

---

## 🔄 Request Flow

### Initial Eligibility Check

```
1. User submits form with:
   - age, gender, state, occupation, income
   - schemeTypeNeeded (NEW: mandatory field)

2. Frontend → Node.js Backend
   POST /api/check-eligibility

3. Backend → Python AI Service
   POST http://ai-service:8000/analyze
   {
     "age": 25,
     "gender": "female",
     "state": "Karnataka",
     "incomeRange": "200000-300000",
     "occupation": "student",
     "schemeTypeNeeded": "Education"
   }

4. AI Service Pipeline:
   a. Gender pre-filtering (hard constraint)
   b. Intent-based filtering (schemeTypeNeeded)
   c. For each relevant scheme:
      - Agent 1: Extract requirements → constraints
      - Agent 2: Normalize user profile
      - Agent 3: Evaluate eligibility + detect missing fields
      - Agent 5: Generate explanation
   d. Agent 4: Rank all results

5. Response:
   {
     "recommendations": [
       {
         "schemeName": "Pragati Scholarship",
         "eligibilityStatus": "partially_eligible",
         "confidence": 0.7,
         "missingFields": ["isFirstGraduate"],
         "explanation": "You may qualify - need 1 more detail",
         ...
       }
     ],
     "dynamicQuestions": [
       {
         "field": "isFirstGraduate",
         "question": "Are you the first graduate in your family?",
         "answerType": "boolean",
         "mandatory": true
       }
     ],
     "summary": "Found 3 schemes you may be eligible for..."
   }
```

### Progressive Clarification

```
1. User clicks "Answer Questions" button

2. Modal displays dynamically generated questions

3. User submits answers

4. Frontend → Backend
   POST /api/answer-questions
   {
     "userData": {...},
     "answers": {"isFirstGraduate": true}
   }

5. Backend → AI Service
   POST http://ai-service:8000/answer-questions
   - Merges answers into user profile
   - Re-runs entire analysis pipeline
   - Returns updated recommendations

6. Frontend updates results
   - New schemes may become fully eligible
   - Confidence scores increase
   - May generate new questions (if needed)
```

---

## 🚫 What Was Removed (Static Logic)

### Before (❌ Hardcoded):

```javascript
// eligibilityEngine.js - OLD
const PM_KISAN_RULES = {
  occupation: "farmer",
  incomeBelow: null,
  requiresFirstGraduate: false,
};
```

### After (✅ Dynamic):

```python
# schemes.py - NEW
GOVERNMENT_SCHEMES = [
  {
    "id": "pm-kisan",
    "description": """
    The Pradhan Mantri Kisan Samman Nidhi provides income support
    to all landholding farmers' families. Eligible farmer families
    receive Rs. 6000 per year...

    Eligibility: All landholding farmers...
    Exclusions: Constitutional post holders, pensioners with
    monthly pension ≥ Rs. 10,000...
    """
  }
]
```

**Agent 1 extracts at runtime:**

```json
[
  {
    "field": "occupation",
    "operator": "equals",
    "value": "farmer",
    "mandatory": true
  },
  {
    "field": "pension",
    "operator": "lessThan",
    "value": 10000,
    "mandatory": false
  }
]
```

---

## 📦 New Dependencies

### Python AI Service

```
crewai==0.28.8
langchain==0.1.20
langchain-openai==0.1.7
fastapi==0.110.0
uvicorn==0.29.0
```

### Backend (Node.js)

- `node-fetch` (already present)

### Frontend (React)

- No new dependencies
- New component: `DynamicQuestionsModal.jsx`

---

## 🐳 Docker Setup

```yaml
services:
  ai-service:
    build: ./ai-service
    ports: ["8000:8000"]
    environment:
      - OPENROUTER_API_KEY=${OPENROUTER_API_KEY}
      - OPENAI_MODEL_NAME=google/gemini-2.0-flash-exp:free
    healthcheck:
      test: ["CMD", "curl", "-f", "http://localhost:8000/health"]

  backend:
    depends_on:
      ai-service:
        condition: service_healthy
    environment:
      - AI_SERVICE_URL=http://ai-service:8000
```

---

## 🔐 Environment Variables

### `ai-service/.env`

```bash
OPENROUTER_API_KEY=your_key_here
OPENAI_API_BASE=https://openrouter.ai/api/v1
OPENAI_MODEL_NAME=google/gemini-2.0-flash-exp:free
PORT=8000
```

### `backend/.env`

```bash
SERPER_API_KEY=your_serper_key
AI_SERVICE_URL=http://ai-service:8000  # In Docker
# AI_SERVICE_URL=http://localhost:8000  # For local dev
```

---

## 🧪 Testing Scenarios

### Test 1: Male user looking for Education schemes

**Expected:** Women-only schemes (Sukanya Samriddhi) excluded BEFORE analysis

### Test 2: Female student with partial data

**Expected:** Dynamic question: "Are you the first graduate?" for Pragati Scholarship

### Test 3: User with schemeTypeNeeded="Agriculture"

**Expected:** PM-KISAN ranked #1, education schemes ranked lower or excluded

### Test 4: Progressive clarification

**Expected:** After answering questions, eligibility status changes from `partially_eligible` → `eligible`

---

## 📊 Completeness Status

| Component                     | Status      | Notes                                  |
| ----------------------------- | ----------- | -------------------------------------- |
| Python AI Service             | ✅ Complete | All 5 agents implemented               |
| Dynamic Constraint Extraction | ✅ Complete | Agent 1 parses scheme text             |
| Gender Pre-filtering          | ✅ Complete | Hard constraint before AI              |
| Intent-based Filtering        | ✅ Complete | schemeTypeNeeded drives ranking        |
| Progressive Clarification UI  | ✅ Complete | Modal + re-analysis flow               |
| Backend Orchestration         | ✅ Complete | Calls AI service, no static rules      |
| Frontend schemeTypeNeeded     | ✅ Complete | Mandatory dropdown added               |
| Docker Configuration          | ✅ Complete | Multi-container setup                  |
| Dynamic Question Generation   | ✅ Complete | Agent 3 generates contextual questions |
| Explanation Engine            | ✅ Complete | Agent 5 explains all decisions         |

---

## 🚀 Running the System

### Development

```bash
# Terminal 1: AI Service
cd ai-service
pip install -r requirements.txt
cp .env.example .env  # Add your OPENROUTER_API_KEY
uvicorn main:app --reload --port 8000

# Terminal 2: Backend
cd backend
npm install
npm run dev

# Terminal 3: Frontend
cd frontend
npm install
npm run dev
```

### Production (Docker)

```bash
# Set environment variables
cp ai-service/.env.example ai-service/.env
# Edit ai-service/.env and add OPENROUTER_API_KEY

# Build and run
docker-compose up --build
```

**Access:**

- Frontend: http://localhost
- Backend API: http://localhost:5000
- AI Service: http://localhost:8000
- AI Service Docs: http://localhost:8000/docs

---

## ✅ Compliance with Requirements

| Requirement                   | Implementation                                                | Status |
| ----------------------------- | ------------------------------------------------------------- | ------ |
| No static eligibility rules   | Schemes stored as text, constraints extracted at runtime      | ✅     |
| Dynamic question generation   | Agent 3 generates questions only for missing mandatory fields | ✅     |
| Gender-aware filtering        | Pre-filter before AI analysis                                 | ✅     |
| Intent-driven recommendations | schemeTypeNeeded drives filtering + ranking (30% weight)      | ✅     |
| Multi-agent architecture      | 5 CrewAI agents with strict role separation                   | ✅     |
| Progressive clarification     | Answer modal → re-analysis → updated results                  | ✅     |
| Explainable AI                | Agent 5 explains every decision transparently                 | ✅     |
| Runtime constraint evaluation | Agent 3 evaluates constraints dynamically                     | ✅     |

---

## 📝 Next Steps (Optional Enhancements)

1. **PDF Parsing:** Implement actual PDF extraction for real-time scheme updates
2. **Caching:** Cache scheme constraint extractions to reduce LLM calls
3. **Confidence Tuning:** Adjust ranking weights based on user feedback
4. **Voice Interface:** Add speech-to-text for form input
5. **Multi-language:** Translate questions and explanations to regional languages
6. **Analytics:** Track which dynamic questions are most commonly asked

---

## 🎉 Summary

SmartGov Guide is now a **production-ready, fully dynamic AI system** that:

- ✅ **Eliminates all hardcoded rules** - Schemes are analyzed at runtime
- ✅ **Respects user intent** - schemeTypeNeeded drives recommendations
- ✅ **Asks only necessary questions** - Context-aware progressive clarification
- ✅ **Gender-aware** - Hard constraints applied before AI analysis
- ✅ **Fully explainable** - Every decision is transparent and justified
- ✅ **Scalable** - Add new schemes without code changes (just text descriptions)

**This architecture follows the SMARTGOV_FULL_PROMPT.md requirements exactly.**
