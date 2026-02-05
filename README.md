# SmartGov Guide

> **Dynamic Multi-Agent AI for Government Welfare Eligibility**
>
> _Fully explainable, zero hardcoded rules, context-aware recommendations._

> 🎉 **Latest Update (Feb 5, 2026):** System optimized! Single `.env` configuration, redundant code removed (759 lines), all bugs fixed. [See FIXES_APPLIED.md](FIXES_APPLIED.md) for details.

A **production-ready GovTech AI platform** powered by **CrewAI multi-agent system** that eliminates static eligibility logic and delivers transparent, intelligent welfare scheme recommendations.

![SmartGov Guide](https://img.shields.io/badge/SmartGov-Guide-blue?style=for-the-badge)
![Python](https://img.shields.io/badge/Python-3.11-3776AB?style=flat-square&logo=python)
![CrewAI](https://img.shields.io/badge/CrewAI-Multi--Agent-FF6B6B?style=flat-square)
![React](https://img.shields.io/badge/React-18-61DAFB?style=flat-square&logo=react)
![Node.js](https://img.shields.io/badge/Node.js-Express-339933?style=flat-square&logo=node.js)
![Tailwind](https://img.shields.io/badge/Tailwind-CSS-38B2AC?style=flat-square&logo=tailwind-css)

---

## 🎯 What Makes This Different?

### Traditional Systems (❌)

```javascript
// Hardcoded rules that break when policies change
if (user.occupation === "farmer" && user.income < 500000) {
  eligible = true;
}
```

### SmartGov Guide (✅)

```python
# Schemes stored as text, constraints extracted at runtime
description = "Eligible for farmers with income below ₹5 lakh"
# AI Agent reads → extracts → evaluates → explains
# NO code changes when policies update!
```

---

## 🤖 Multi-Agent Architecture

SmartGov Guide uses **5 specialized AI agents** (CrewAI framework):

1. **Requirement Analysis Agent** - Reads scheme text → Extracts eligibility constraints dynamically
2. **User Profiling Agent** - Normalizes input → Maps intent → Detects missing fields
3. **Eligibility Reasoning Agent** - Matches profile to constraints → Generates contextual questions
4. **Scheme Ranking Agent** - Scores by eligibility (40%) + intent (30%) + benefits (20%) + accessibility (10%)
5. **Explanation Agent** - Generates transparent, empathetic explanations

**Zero hallucination. Zero assumptions. Only explicit, verifiable logic.**

---

## ✨ Key Features

### 🎯 Intent-Driven Recommendations

- **What you need matters:** schemeTypeNeeded field drives filtering and ranking
- **Example:** "Education" intent → Education schemes ranked #1, others deprioritized

### 🔄 Progressive Clarification

- **Dynamic questions:** Asked only when needed for missing mandatory data
- **Example:** "Are you the first graduate in your family?" (for Pragati Scholarship)
- **Re-analysis:** Answer → Updated results with higher confidence

### 🚺 Gender-Aware Filtering

- **Pre-filtering:** Male users never see women-only schemes (hard constraint)
- **Inclusive:** Women see all schemes (general + women-specific)

### 📋 Explainable AI

- **Rule-by-rule breakdown:** See exactly which criteria you satisfy or violate
- **Plain English:** No jargon, empathetic messaging
- **Confidence scores:** Know how certain the recommendation is

### 🔗 Verified Sources

- **Official portals only:** All scheme data from .gov.in sources
- **Direct links:** Jump to official application pages
- **No hallucination:** AI explains but never invents schemes

---

## 🚀 Quick Start

### One-Command Launch

```bash
# 1. Set up API key
cp ai-service/.env.example ai-service/.env
# Edit ai-service/.env and add OPENROUTER_API_KEY

# 2. Build and run
docker-compose up -d --build

# 3. Access
# Frontend: http://localhost
# Backend API: http://localhost:5000
# AI Service: http://localhost:8000
```

**Get OpenRouter API Key:** https://openrouter.ai/settings

---

## 📚 Documentation

| File                                   | Purpose                                 | Read Time |
| -------------------------------------- | --------------------------------------- | --------- |
| **[QUICKSTART.md](QUICKSTART.md)**     | Quick reference & common commands       | 2 min     |
| **[SETUP.md](SETUP.md)**               | Full deployment guide + troubleshooting | 10 min    |
| **[ARCHITECTURE.md](ARCHITECTURE.md)** | System design deep dive                 | 15 min    |
| **[CHANGES.md](CHANGES.md)**           | Transformation from static → dynamic    | 8 min     |

---

## 🏗️ Architecture Overview

```
┌─────────────────────┐
│   React Frontend    │  Port 80
│   - Form + Modal    │
└──────────┬──────────┘
           │ HTTP
           ▼
┌─────────────────────┐
│  Node.js Backend    │  Port 5000
│   - API Proxy       │
└──────────┬──────────┘
           │ HTTP
           ▼
┌─────────────────────┐
│ Python AI Service   │  Port 8000
│   - 5 CrewAI Agents │
│   - FastAPI Server  │
└─────────────────────┘
```

**Flow:**

1. User fills form with `schemeTypeNeeded` (Education, Health, etc.)
2. Backend validates → Forwards to AI service
3. AI agents:
   - Pre-filter by gender + intent
   - Extract requirements from scheme text
   - Match user profile → Detect gaps → Generate questions
   - Rank schemes → Generate explanations
4. Return: Ranked schemes + dynamic questions
5. User answers questions → Re-analysis → Updated results

---

## 🎯 Core Principles

### 1. Zero Hardcoded Rules

**Problem:** Code breaks when government policies change  
**Solution:** Schemes stored as text, constraints extracted at runtime

### 2. Context-Aware Questions

**Problem:** Generic forms ask irrelevant questions  
**Solution:** AI asks only what's needed based on actual scheme requirements

### 3. Transparent Decisions

**Problem:** Users don't know why they're rejected  
**Solution:** Explanation agent shows satisfied/violated criteria in plain English

### 4. Intent Respect

**Problem:** Flood users with irrelevant schemes  
**Solution:** schemeTypeNeeded drives filtering + ranking (30% weight)

---

## 🛠️ Tech Stack

### AI Layer (NEW)

- **Framework:** CrewAI 0.28.8 (Multi-agent orchestration)
- **LLM:** OpenRouter (Gemini 2.0 Flash)
- **API:** FastAPI + Uvicorn
- **Language:** Python 3.11

### Backend

- **Runtime:** Node.js 18+ (Express)
- **Role:** API orchestrator (no business logic)

### Frontend

- **Framework:** React 18 + Vite
- **Styling:** Tailwind CSS
- **Components:** Dynamic Questions Modal (new)

### Infrastructure

- **Containerization:** Docker + Docker Compose
- **Networking:** Multi-container bridge network
- **Health Checks:** Built-in monitoring

---

## 🧪 Testing

### Quick Validation

```bash
# Health checks
curl http://localhost:8000/health  # AI service
curl http://localhost:5000/api/health  # Backend

# Test eligibility check
curl -X POST http://localhost:5000/api/check-eligibility \
  -H "Content-Type: application/json" \
  -d '{
    "age": 25,
    "gender": "female",
    "state": "Karnataka",
    "incomeRange": "200000-300000",
    "occupation": "student",
    "schemeTypeNeeded": "Education"
  }'
```

### Test Scenarios

1. **Gender Filter:** Male user + "Women Welfare" → Sukanya Samriddhi excluded
2. **Dynamic Questions:** Student + "Education" → "First graduate?" question
3. **Progressive Clarification:** Answer "Yes" → Eligibility status updates
4. **Intent Ranking:** "Agriculture" → PM-KISAN ranked #1

---

## 📦 Prerequisites

### Minimum Requirements

- Docker 20.10+ & Docker Compose 2.0+
- 4 GB RAM
- 10 GB disk space

### For Local Development

- Python 3.11+ (for AI service)
- Node.js 18+ (for backend/frontend)
- OpenRouter API key (required)

---

## 🚀 Deployment

### Production (Docker)

```bash
# Configure
cp ai-service/.env.example ai-service/.env
# Add OPENROUTER_API_KEY to ai-service/.env

# Deploy
docker-compose up -d --build

# Monitor
docker-compose logs -f
docker-compose ps  # Check all services "Up (healthy)"
```

### Development (Local)bash

# Clone the repository

git clone https://github.com/your-username/smartgov-guide.git
cd smartgov-guide

# Quick start (works without API keys)

docker-compose up -d

# OR use setup script with API key validation

# Windows:

setup.bat

# Linux/Mac:

chmod +x setup.sh
./setup.sh

````

**Access:**

- Frontend: http://localhost
- Backend API: http://localhost:5000

### Option 2: Local Development

```bash
# Install dependencies
cd backend && npm install
cd ../frontend && npm install

# Setup environment (optional)
cp backend/.env.example backend/.env
# Edit backend/.env with API keys if desired

# Terminal 1 - Backend
cd backend
npm start

# Terminal 2 - Frontend
cd frontend
npm run dev
````

**Access:** http://localhost:3000

### 🔑 API Keys (Optional)

See [ENV_SETUP.md](ENV_SETUP.md) for detailed configuration guide.

**Works without API keys** using fallback mode:

- ✅ 8 pre-configured national schemes
- ✅ Deterministic rule evaluation
- ✅ Programmatic explanations

---

## 📁 Project Structure

```
smart help/
├── frontend/                 # React + Tailwind
│   ├── src/
│   │   ├── pages/            # Landing, Form, Results
│   │   ├── services/         # API calls
│   │   └── index.css         # Design system
│   └── package.json
│
├── backend/                  # Node.js + Express
│   ├── src/
│   │   ├── routes/           # API endpoints
│   │   ├── services/
│   │   │   ├── schemeDiscovery.js
│   │   │   └── eligibilityEngine.js
│   │   └── index.js
│   └── package.json
│
└── README.md
```

---

## 🔒 Privacy & Scope

**We DO:**

- ✅ Explain eligibility clearly
- ✅ Show verified official links
- ✅ Suggest next steps & alternatives

**We DO NOT:**

- ❌ Submit applications
- ❌ Track application status
- ❌ Collect Aadhaar, bank details, OTPs, or documents
- ❌ Replace government portals

---

---

## 🚀 Deployment (Continued)

### Development (Local)

See [SETUP.md](SETUP.md#local-development-setup) for detailed local dev instructions.

---

## 📊 What Changed from Static System?

| Aspect           | Before (Static)       | After (Dynamic)                  |
| ---------------- | --------------------- | -------------------------------- |
| **Rules**        | Hardcoded in JS       | Extracted at runtime from text   |
| **Updates**      | Code changes required | Just update scheme text          |
| **Questions**    | Generic form          | Contextual, generated per scheme |
| **Explanations** | Basic status          | Full reasoning with confidence   |
| **Agents**       | None                  | 5 specialized CrewAI agents      |
| **Ranking**      | Simple filter         | Intent-based (4 factors)         |

**Migration Details:** See [CHANGES.md](CHANGES.md)

---

## 🎨 User Experience Flow

1. **Smart Form** → schemeTypeNeeded + demographics
2. **AI Analysis** → 5 agents process in pipeline
3. **Results** → Ranked schemes with confidence scores
4. **Questions** (if needed) → Answer → Re-analysis
5. **Explanations** → Rule-by-rule breakdown

---

## 🔒 Privacy & Security

✅ **No sensitive data collected** (no Aadhaar, bank details)  
✅ **Session-only processing** (no database storage)  
✅ **Official sources only** (.gov.in portals)  
✅ **API keys protected** (environment variables)

**NOT an application portal** - Decision support only.

---

## 🤝 Contributing

### Adding New Schemes

```python
# Edit: ai-service/data/schemes.py
GOVERNMENT_SCHEMES.append({
    "id": "new-scheme",
    "name": "Scheme Name",
    "category": "Education",  # Or Employment, Health, etc.
    "targetGender": "all",
    "description": "Full text with eligibility criteria...",
    "benefits": ["Benefit 1"],
    "officialLink": "https://scheme.gov.in"
})
# Restart: docker-compose restart ai-service
```

No code changes needed - AI extracts rules automatically!

---

## 🐛 Troubleshooting

**AI Service errors?**

```bash
docker-compose logs ai-service
docker-compose exec ai-service env | grep OPENROUTER
```

**No results?**

- Check OpenRouter API key is valid (https://openrouter.ai/settings)
- Verify services are healthy: `docker-compose ps`

**Full guide:** [SETUP.md#troubleshooting](SETUP.md#troubleshooting)

---

## 📈 Performance

- **Analysis:** 5-15s (initial), 3-8s (re-analysis)
- **Frontend:** <1s load time
- **Optimization:** Cache constraints, batch processing

---

## 🎯 Roadmap

✅ **Phase 1 (Complete):** Multi-agent system, dynamic rules, progressive clarification  
📋 **Phase 2 (Planned):** PDF parsing, multi-language, voice interface  
🔮 **Phase 3 (Future):** User feedback, notifications, mobile app

---

## 🛠️ Tech Stack

| Component          | Technology                          |
| ------------------ | ----------------------------------- |
| **AI Layer**       | CrewAI 0.28.8, Python 3.11, FastAPI |
| **Backend**        | Node.js 18, Express                 |
| **Frontend**       | React 18, Vite, Tailwind CSS        |
| **LLM**            | OpenRouter (Gemini 2.0 Flash)       |
| **Infrastructure** | Docker, Docker Compose              |

---

## 📸 Screenshots

### Landing Page

Premium hero section with value proposition and trust indicators

### Eligibility Form

Clean card-based form with **schemeTypeNeeded** (NEW)

### Results Page

Rule-by-rule breakdown + **Dynamic Questions modal** (NEW)

---

## 👨‍💻 Built For

**GovTech AI Hackathon** - Production-ready system demonstrating:

- ✅ Zero hardcoded rules (fully dynamic)
- ✅ Explainable AI (transparent decisions)
- ✅ Intent-driven recommendations
- ✅ Progressive clarification

---

## 📄 License

MIT License - Built for hackathon, designed for public good.

---

## 📞 Quick Links

- 📖 **[QUICKSTART.md](QUICKSTART.md)** - Get running in 5 minutes
- 🏗️ **[ARCHITECTURE.md](ARCHITECTURE.md)** - System design deep dive
- 🛠️ **[SETUP.md](SETUP.md)** - Deployment & troubleshooting
- 📝 **[CHANGES.md](CHANGES.md)** - What changed from static system

---

<p align="center">
  <strong>SmartGov Guide</strong><br>
  Built with CrewAI | Powered by Intent | Driven by Explainability<br>
  ✅ Production Ready | 🚀 Fully Dynamic | 🤖 AI-Powered | 🔍 Explainable
</p>

<p align="center">
  <em>Decision Support, Not Application Submission</em>
</p>
