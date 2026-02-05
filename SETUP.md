# SmartGov Guide — Setup & Deployment Guide

## 🎯 Quick Start

### Prerequisites

- **Docker & Docker Compose** (recommended for production)
- **Node.js 18+** (for local development)
- **Python 3.11+** (for AI service development)
- **OpenRouter API Key** (for AI/LLM access)

---

## 🚀 Production Deployment (Docker)

### Step 1: Clone and Configure

```bash
# Navigate to project
cd smartgov

# Create AI service environment file
cp ai-service/.env.example ai-service/.env

# Edit and add your API key
# Windows:
notepad ai-service/.env
# Linux/Mac:
nano ai-service/.env
```

### Step 2: Configure Environment Variables

**File: `ai-service/.env`**

```env
OPENROUTER_API_KEY=sk-or-v1-YOUR_API_KEY_HERE
OPENAI_API_BASE=https://openrouter.ai/api/v1
OPENAI_MODEL_NAME=google/gemini-2.0-flash-exp:free
PORT=8000
```

**Get OpenRouter API Key:**

1. Visit https://openrouter.ai/
2. Sign up / Log in
3. Go to Settings → API Keys
4. Create new key
5. Copy and paste into `.env` file

### Step 3: Build and Run

```bash
# Build all containers
docker-compose build

# Start services
docker-compose up -d

# View logs
docker-compose logs -f
```

### Step 4: Verify Services

```bash
# Check all containers are running
docker-compose ps

# Test AI service health
curl http://localhost:8000/health

# Test backend health
curl http://localhost:5000/api/health

# Access frontend
# Open browser: http://localhost
```

**Expected Output:**

```
NAME                    STATUS
smartgov-ai-service     Up (healthy)
smartgov-backend        Up
smartgov-frontend       Up
```

### Step 5: Test End-to-End

1. Open http://localhost in browser
2. Click "Check Your Eligibility"
3. Fill form:
   - Age: 25
   - Gender: Female
   - State: Karnataka
   - Income: 250000
   - Occupation: Student
   - **Scheme Type:** Education (NEW field)
4. Submit and verify results display
5. If "Answer Questions" button appears → Test progressive clarification

---

## 🛠️ Local Development Setup

### Terminal 1: AI Service (Python)

```bash
cd ai-service

# Create virtual environment
python -m venv venv

# Activate (Windows)
venv\Scripts\activate
# Activate (Linux/Mac)
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Configure environment
cp .env.example .env
# Edit .env and add OPENROUTER_API_KEY

# Run service
uvicorn main:app --reload --port 8000
```

**Verify:** http://localhost:8000/docs (FastAPI auto-docs)

### Terminal 2: Backend (Node.js)

```bash
cd backend

# Install dependencies
npm install

# Configure environment (if needed)
# Create backend/.env for SERPER_API_KEY (optional)

# Set AI service URL for local dev
set AI_SERVICE_URL=http://localhost:8000  # Windows
export AI_SERVICE_URL=http://localhost:8000  # Linux/Mac

# Run development server
npm run dev
```

**Verify:** http://localhost:5000/api/health

### Terminal 3: Frontend (React + Vite)

```bash
cd frontend

# Install dependencies
npm install

# Run development server
npm run dev
```

**Verify:** http://localhost:5173 (Vite dev server)

---

## 📋 Troubleshooting

### Issue: AI Service Health Check Fails

**Symptom:**

```
smartgov-backend    | Error: AI Service error: 500
```

**Solutions:**

1. Check AI service is running:

   ```bash
   docker-compose logs ai-service
   ```

2. Verify API key is set:

   ```bash
   docker-compose exec ai-service env | grep OPENROUTER
   ```

3. Test AI service directly:

   ```bash
   curl http://localhost:8000/health
   ```

4. Check OpenRouter API key validity:
   - Visit https://openrouter.ai/settings
   - Verify key is active and has credits

---

### Issue: "schemeTypeNeeded is required"

**Symptom:** Form validation error on frontend

**Solution:** Clear browser cache and reload:

```bash
# Chrome: Ctrl+Shift+Delete → Clear cached images and files
# Or hard refresh: Ctrl+Shift+R
```

---

### Issue: Dynamic Questions Not Appearing

**Symptom:** No "Answer Questions" prompt even for partially eligible schemes

**Debug Steps:**

1. Check API response in browser DevTools (Network tab)
2. Look for `dynamicQuestions` array in response
3. Verify AI service is generating questions:
   ```bash
   docker-compose logs ai-service | grep "missingFields"
   ```

**Expected:** Questions appear when scheme requires data not in user profile

---

### Issue: Schemes Show as "Not Eligible" When They Should Match

**Possible Causes:**

1. **Gender mismatch:** Male user + women-only scheme (working as intended)
2. **Intent mismatch:** schemeTypeNeeded doesn't align with scheme category
3. **AI extraction error:** Agent failed to parse constraints correctly

**Debug:**

```bash
# Check AI service logs for constraint extraction
docker-compose logs ai-service | grep "constraints"

# Verify user profile normalization
docker-compose logs ai-service | grep "normalized"
```

---

## 🔍 API Endpoints Reference

### AI Service (Port 8000)

#### `GET /health`

Health check

```bash
curl http://localhost:8000/health
```

#### `POST /analyze`

Main eligibility analysis

```bash
curl -X POST http://localhost:8000/analyze \
  -H "Content-Type: application/json" \
  -d '{
    "age": 25,
    "gender": "female",
    "state": "Karnataka",
    "incomeRange": "200000-300000",
    "occupation": "student",
    "schemeTypeNeeded": "Education",
    "additionalData": {}
  }'
```

#### `POST /answer-questions`

Progressive clarification

```bash
curl -X POST http://localhost:8000/answer-questions \
  -H "Content-Type: application/json" \
  -d '{
    "profile": { ... },
    "answers": {"isFirstGraduate": true}
  }'
```

### Backend (Port 5000)

#### `GET /api/health`

Health check

#### `POST /api/check-eligibility`

Eligibility check (proxies to AI service)

#### `POST /api/answer-questions`

Answer dynamic questions (proxies to AI service)

---

## 📦 File Structure

```
smartgov/
├── ai-service/                # Python CrewAI service
│   ├── crew/
│   │   ├── agents/           # 5 AI agents
│   │   │   ├── requirement_analyzer.py
│   │   │   ├── user_profiler.py
│   │   │   ├── eligibility_reasoner.py
│   │   │   ├── scheme_ranker.py
│   │   │   └── explainer.py
│   │   ├── tasks.py          # Agent task definitions
│   │   └── smartgov_crew.py  # Main orchestrator
│   ├── data/
│   │   └── schemes.py        # Scheme text data (NO rules)
│   ├── main.py               # FastAPI server
│   ├── requirements.txt
│   ├── Dockerfile
│   └── .env                  # API keys
│
├── backend/                   # Node.js API
│   ├── src/
│   │   ├── routes/
│   │   │   └── eligibility.js  # NEW: Calls AI service
│   │   └── index.js
│   ├── package.json
│   └── Dockerfile
│
├── frontend/                  # React UI
│   ├── src/
│   │   ├── components/
│   │   │   └── DynamicQuestionsModal.jsx  # NEW
│   │   ├── pages/
│   │   │   ├── EligibilityForm.jsx  # Updated: schemeTypeNeeded
│   │   │   └── ResultsPage.jsx      # Updated: Modal integration
│   │   └── services/
│   │       └── api.js         # Updated: answerDynamicQuestions
│   └── Dockerfile
│
├── docker-compose.yml         # Multi-container orchestration
├── ARCHITECTURE.md            # System design documentation
└── README.md                  # This file
```

---

## 🎨 UI Changes Summary

### EligibilityForm.jsx

**Added:**

- `schemeTypeNeeded` dropdown (mandatory)
- 10 scheme type options (Education, Employment, Health, etc.)
- Blue highlight box for better UX

**Updated:**

- Validation: schemeTypeNeeded required
- Gender values: lowercase (male, female, other)

### ResultsPage.jsx

**Added:**

- `DynamicQuestionsModal` import and state
- Alert box for dynamic questions (amber theme)
- "Answer Questions" button
- `handleAnswerQuestions` function for re-analysis
- Modal render at bottom of component

### DynamicQuestionsModal.jsx (NEW)

**Features:**

- Displays dynamically generated questions
- Supports multiple answer types (boolean, number, text, select)
- Shows reason/context for each question
- Validates mandatory fields
- Submits answers and triggers re-analysis

---

## 🧪 Testing Checklist

### Functional Tests

- [ ] **Gender Filtering**
  - Male user → No Sukanya Samriddhi scheme
  - Female user → Includes women-specific schemes

- [ ] **Intent Matching**
  - schemeTypeNeeded="Education" → Education schemes ranked #1
  - schemeTypeNeeded="Agriculture" → PM-KISAN ranked high

- [ ] **Dynamic Questions**
  - Student + Education → May ask "Are you first graduate?"
  - Answer "Yes" → Eligibility status updates

- [ ] **Progressive Clarification**
  - Submit form → Get partially eligible results
  - Answer questions → Confidence increases
  - New questions may appear (iterative)

- [ ] **Error Handling**
  - Invalid age (0, 150) → Validation error
  - Missing schemeTypeNeeded → Error message
  - AI service down → Graceful error with suggestions

### UI/UX Tests

- [ ] Form validation works
- [ ] Loading states display (skeleton screens)
- [ ] Modal opens/closes smoothly
- [ ] Results update after answering questions
- [ ] Mobile responsive design works

### Integration Tests

- [ ] Frontend → Backend → AI Service (full pipeline)
- [ ] Session persistence (results saved)
- [ ] Docker networking between containers
- [ ] Health checks pass for all services

---

## 🌐 Production Checklist

Before deploying to production:

- [ ] Set strong API keys (rotate OpenRouter key)
- [ ] Configure CORS properly (restrict origins)
- [ ] Set up HTTPS/SSL certificates
- [ ] Enable rate limiting (protect AI service)
- [ ] Add monitoring (logs, metrics, alerts)
- [ ] Set up backup for user sessions (if persisting)
- [ ] Configure environment-specific variables
- [ ] Test with real users (beta testing)
- [ ] Document API rate limits
- [ ] Set up CI/CD pipeline

---

## 📊 Performance Optimization

### AI Service

- **Caching:** Cache scheme constraint extractions (reduce LLM calls)
- **Batching:** Process multiple schemes in parallel
- **Model Selection:** Use faster models for simple tasks

### Backend

- **Connection Pooling:** Reuse HTTP connections to AI service
- **Request Timeout:** Set reasonable timeouts (30s)
- **Error Retry:** Implement exponential backoff

### Frontend

- **Code Splitting:** Lazy load ResultsPage components
- **Debouncing:** Debounce form inputs
- **Optimistic UI:** Show loading states immediately

---

## 📝 Maintenance

### Adding New Schemes

1. Edit `ai-service/data/schemes.py`
2. Add new scheme object with text description:
   ```python
   {
     "id": "new-scheme",
     "name": "New Scheme Name",
     "category": "Education",  # Or other category
     "targetGender": "all",     # or "male" or "female"
     "description": """
     Full official scheme description here.
     Include eligibility criteria in natural language.
     Agent 1 will extract constraints automatically.
     """,
     "benefits": [...],
     "officialLink": "https://..."
   }
   ```
3. Restart AI service:
   ```bash
   docker-compose restart ai-service
   ```

**No code changes needed** - AI extracts rules at runtime!

### Updating Agent Logic

Edit agent files in `ai-service/crew/agents/`:

- `requirement_analyzer.py` - Constraint extraction logic
- `eligibility_reasoner.py` - Matching algorithm
- `scheme_ranker.py` - Ranking weights

After changes:

```bash
docker-compose build ai-service
docker-compose up -d
```

---

## 🆘 Support & Contact

**Documentation:**

- System Design: [ARCHITECTURE.md](ARCHITECTURE.md)
- Requirements: `SMARTGOV_FULL_PROMPT.md`

**Logs:**

```bash
# All services
docker-compose logs -f

# Specific service
docker-compose logs -f ai-service
docker-compose logs -f backend
docker-compose logs -f frontend
```

**Common Commands:**

```bash
# Restart specific service
docker-compose restart ai-service

# Rebuild after code changes
docker-compose up -d --build

# Stop all services
docker-compose down

# Remove all data and restart fresh
docker-compose down -v
docker-compose up -d --build
```

---

## ✅ Success Criteria

Your setup is successful when:

1. ✅ All 3 containers are running (`docker-compose ps` shows "Up")
2. ✅ AI service health check passes (http://localhost:8000/health)
3. ✅ Frontend loads (http://localhost)
4. ✅ Form submission returns schemes (not demo data)
5. ✅ Dynamic questions appear for partially eligible schemes
6. ✅ Gender filtering works (male user doesn't see women-only schemes)
7. ✅ schemeTypeNeeded affects ranking (Education schemes ranked high for Education intent)

---

## 🎉 You're Ready!

SmartGov Guide is now running with a **fully dynamic, CrewAI-powered multi-agent system** that:

- ✅ Eliminates all hardcoded eligibility rules
- ✅ Generates questions contextually based on scheme requirements
- ✅ Respects gender and intent constraints
- ✅ Explains every decision transparently
- ✅ Adapts to new schemes without code changes

**Happy Deploying! 🚀**
