# SmartGov Guide — Quick Reference

**Updated:** February 5, 2026 | **Version:** 2.0

## 🚀 One-Command Start

```bash
# 1. Navigate to project
cd smartgov

# 2. Set up environment (ONE FILE NOW!)
copy .env.example .env
# Edit .env and add your OPENROUTER_API_KEY

# 3. Build and run
.\start.bat

# OR manually:
docker-compose up -d --build

# 4. Access
# Frontend: http://localhost
# Backend API: http://localhost:5000
# AI Service: http://localhost:8000
```

---

## 🔑 Environment Variables

**✅ NEW: Single .env file in root directory**

```bash
# .env (root directory)
OPENROUTER_API_KEY=sk-or-v1-your-key-here
SERPER_API_KEY=your-serper-key-here
```

**Optional:**

```bash
# backend/.env
SERPER_API_KEY=your-serper-key  # For scheme search fallback
```

Get OpenRouter key: https://openrouter.ai/settings

---

## 🏗️ Architecture in 30 Seconds

```
User fills form with schemeTypeNeeded
    ↓
Node.js backend validates & forwards to AI service
    ↓
Python AI service (5 CrewAI agents):
    1. Extract requirements from scheme text
    2. Normalize user profile
    3. Match + generate questions for missing data
    4. Rank schemes by relevance
    5. Explain decisions
    ↓
Return: ranked schemes + dynamic questions
    ↓
User answers questions (optional)
    ↓
Re-analyze with complete profile
    ↓
Updated results with higher confidence
```

---

## 📂 Key Files

| File                                                | Purpose                           |
| --------------------------------------------------- | --------------------------------- |
| `ai-service/crew/smartgov_crew.py`                  | Main orchestrator (5 agents)      |
| `ai-service/data/schemes.py`                        | Scheme data (text only, NO rules) |
| `backend/src/routes/eligibility.js`                 | API proxy to AI service           |
| `frontend/src/components/DynamicQuestionsModal.jsx` | Progressive clarification UI      |
| `frontend/src/pages/EligibilityForm.jsx`            | Form with schemeTypeNeeded        |
| `docker-compose.yml`                                | Multi-container setup             |

---

## 🎯 What's Different?

### Before (❌ Static)

```javascript
if (userData.occupation === "farmer" && userData.income < 500000) {
  eligible = true;
}
```

### After (✅ Dynamic)

```python
# Scheme stored as text
description = "Eligible for farmers with annual income below ₹5 lakh..."

# Agent extracts at runtime
constraints = [
  {"field": "occupation", "operator": "equals", "value": "farmer"},
  {"field": "income", "operator": "lessThan", "value": 500000}
]

# Agent evaluates
if user_profile["occupation"] == "farmer" and user_profile["income"] < 500000:
  eligible = True
```

**Key difference:** Constraints are NOT hardcoded - they're extracted from text!

---

## 🧪 Quick Test

### Test 1: Male user + Women's scheme

```bash
# Submit form:
gender: male
schemeTypeNeeded: Women Welfare

# Expected result:
❌ Sukanya Samriddhi NOT in results (gender pre-filter)
```

### Test 2: Dynamic questions

```bash
# Submit form:
age: 20
gender: female
occupation: student
schemeTypeNeeded: Education

# Expected result:
✅ Partially eligible for some schemes
✅ "Answer Questions" button appears
✅ Question: "Are you the first graduate in your family?"

# Answer: Yes

# Expected result:
✅ Eligibility status updates
✅ Confidence score increases
```

---

## 🛠️ Common Commands

```bash
# Start services
docker-compose up -d

# View logs
docker-compose logs -f
docker-compose logs -f ai-service  # Specific service

# Restart after code changes
docker-compose restart ai-service

# Full rebuild
docker-compose up -d --build

# Stop all
docker-compose down

# Check health
curl http://localhost:8000/health
curl http://localhost:5000/api/health
```

---

## 🐛 Troubleshooting

### AI service won't start

```bash
# Check logs
docker-compose logs ai-service

# Common issues:
# 1. Missing API key → Edit ai-service/.env
# 2. Port conflict → Change port in docker-compose.yml
# 3. Syntax error → Check Python code
```

### No schemes returned

```bash
# Verify AI service is healthy
curl http://localhost:8000/health

# Check API key is set
docker-compose exec ai-service env | grep OPENROUTER

# View AI service processing
docker-compose logs -f ai-service
```

### Frontend form errors

```bash
# Clear browser cache: Ctrl+Shift+Delete
# Hard refresh: Ctrl+Shift+R
# Check console: F12 → Console tab
```

---

## 📊 System Requirements

**Minimum:**

- 2 CPU cores
- 4 GB RAM
- 10 GB disk space
- Docker 20.10+

**Recommended:**

- 4 CPU cores
- 8 GB RAM
- 20 GB disk space
- Docker 24.0+

---

## 📝 Key Concepts

### Dynamic Constraint Extraction

Schemes are stored as natural language text. Agent 1 reads the text and extracts structured constraints **at runtime**.

### Progressive Clarification

If a scheme needs data not in the user profile, Agent 3 generates a specific question. User answers → re-analysis → better results.

### Intent-Driven Ranking

The `schemeTypeNeeded` field tells the system what the user is looking for, affecting scheme ranking (30% weight).

### Gender Pre-Filtering

Before AI analysis, schemes incompatible with user's gender are removed (hard constraint).

### Zero Hallucination

Agents are instructed to NEVER make assumptions. Missing data = ask user, not guess.

---

## 🎨 UI Flow

1. **Landing Page** → Click "Check Eligibility"
2. **Form** → Fill details + select scheme type → Submit
3. **Loading** → Skeleton screen (5-15s)
4. **Results** → See eligible schemes
5. **Dynamic Questions** (if any) → Answer → See updated results
6. **Scheme Details** → Expand → See rule-by-rule breakdown

---

## 🔒 Security Notes

- ✅ No personal data stored
- ✅ API keys in environment variables (not code)
- ✅ CORS configured
- ✅ Request validation
- ❌ **TODO:** Rate limiting
- ❌ **TODO:** HTTPS/SSL

---

## 📖 Documentation

| File              | Purpose                              |
| ----------------- | ------------------------------------ |
| `ARCHITECTURE.md` | Complete system design (3,500 words) |
| `SETUP.md`        | Deployment guide (2,800 words)       |
| `CHANGES.md`      | Transformation summary (1,500 words) |
| `README.md`       | Project overview                     |
| This file         | Quick reference                      |

---

## ✅ Checklist for New Developers

- [ ] Read ARCHITECTURE.md (understand system design)
- [ ] Get OpenRouter API key
- [ ] Run `docker-compose up -d --build`
- [ ] Test: http://localhost (frontend loads)
- [ ] Test: Submit form (get real results, not demo)
- [ ] Test: Answer dynamic questions (re-analysis works)
- [ ] Review code: `ai-service/crew/smartgov_crew.py`
- [ ] Review data: `ai-service/data/schemes.py`

---

## 🚀 Adding a New Scheme

```python
# Edit: ai-service/data/schemes.py
GOVERNMENT_SCHEMES.append({
    "id": "my-new-scheme",
    "name": "My New Scheme",
    "category": "Education",  # Or Employment, Health, etc.
    "targetGender": "all",     # Or "male", "female"
    "description": """
    Full official description here.
    Include eligibility criteria in natural language.
    The AI will extract requirements automatically.

    Example: "Eligible for students aged 18-25 with
    annual family income below ₹3 lakh."
    """,
    "benefits": [
        "Benefit 1",
        "Benefit 2"
    ],
    "officialLink": "https://example.gov.in"
})

# Restart AI service
docker-compose restart ai-service

# Done! No code changes needed.
```

---

## 🎯 Success Criteria

Your system is working correctly when:

1. ✅ `docker-compose ps` shows 3 services "Up"
2. ✅ Frontend loads at http://localhost
3. ✅ Form submission returns schemes (not "demo results" warning)
4. ✅ Male user doesn't see women-only schemes
5. ✅ Dynamic questions appear for partially eligible schemes
6. ✅ Answering questions updates results

---

## 📞 Getting Help

```bash
# Check all logs
docker-compose logs -f

# Check specific service
docker-compose logs -f ai-service
docker-compose logs -f backend
docker-compose logs -f frontend

# Restart everything
docker-compose down
docker-compose up -d --build

# Container status
docker-compose ps

# Enter container for debugging
docker-compose exec ai-service bash
docker-compose exec backend sh
```

---

## 🎉 You're All Set!

**Next Steps:**

1. Read [ARCHITECTURE.md](ARCHITECTURE.md) for deep dive
2. Review [SETUP.md](SETUP.md) for production deployment
3. Check [CHANGES.md](CHANGES.md) for what changed from old system

**Happy coding! 🚀**
