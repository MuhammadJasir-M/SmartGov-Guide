import express from "express";
import fetch from "node-fetch";

const router = express.Router();

// AI Service URL
const AI_SERVICE_URL = process.env.AI_SERVICE_URL || "http://ai-service:8000";

/**
 * POST /api/check-eligibility
 * Main endpoint - receives user data and forwards to AI service for dynamic analysis
 * COMPLETELY REDESIGNED: No static rules, all logic handled by CrewAI multi-agent system
 */
router.post("/check-eligibility", async (req, res) => {
  try {
    const userData = req.body;

    // Validate required fields
    const requiredFields = [
      "age",
      "state",
      "occupation",
      "gender",
      "schemeTypeNeeded",
    ];
    const missingFields = requiredFields.filter((field) => !userData[field]);

    if (missingFields.length > 0) {
      return res.status(400).json({
        error: "Missing required fields",
        missingFields,
      });
    }

    console.log("Processing dynamic eligibility check for:", {
      age: userData.age,
      gender: userData.gender,
      state: userData.state,
      occupation: userData.occupation,
      schemeTypeNeeded: userData.schemeTypeNeeded,
    });

    // Transform to AI service format
    const aiServicePayload = {
      age: parseInt(userData.age),
      gender: userData.gender,
      state: userData.state,
      incomeRange:
        userData.incomeRange || userData.annualIncome?.toString() || "0",
      occupation: userData.occupation,
      schemeTypeNeeded: userData.schemeTypeNeeded,
      additionalData: {
        category: userData.category,
        ...(userData.additionalData || {}),
      },
    };

    // Call AI service
    const aiResponse = await fetch(`${AI_SERVICE_URL}/analyze`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(aiServicePayload),
    });

    if (!aiResponse.ok) {
      const errorText = await aiResponse.text();
      throw new Error(`AI Service error: ${aiResponse.status} - ${errorText}`);
    }

    const analysisResult = await aiResponse.json();

    // Return structured results
    res.json({
      success: true,
      userData: {
        age: userData.age,
        gender: userData.gender,
        state: userData.state,
        category: userData.category || null,
        occupation: userData.occupation,
        schemeTypeNeeded: userData.schemeTypeNeeded,
      },
      schemes: analysisResult.recommendations,
      dynamicQuestions: analysisResult.dynamicQuestions || [],
      summary: analysisResult.summary,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error("Eligibility check failed:", error);
    res.status(500).json({
      error: "Failed to check eligibility",
      message: error.message,
      suggestion: "Please verify AI service is running and accessible",
    });
  }
});

/**
 * POST /api/answer-questions
 * Re-run analysis with answers to dynamic questions
 * Implements progressive clarification
 */
router.post("/answer-questions", async (req, res) => {
  try {
    const { userData, answers } = req.body;

    if (!userData || !answers) {
      return res.status(400).json({
        error: "Missing required fields: userData and answers",
      });
    }

    console.log(
      "Re-running analysis with additional answers:",
      Object.keys(answers),
    );

    // Call AI service with updated profile
    const aiServicePayload = {
      age: parseInt(userData.age),
      gender: userData.gender,
      state: userData.state,
      incomeRange:
        userData.incomeRange || userData.annualIncome?.toString() || "0",
      occupation: userData.occupation,
      schemeTypeNeeded: userData.schemeTypeNeeded,
      additionalData: {
        category: userData.category,
        ...(userData.additionalData || {}),
        ...answers, // Merge new answers
      },
    };

    const aiResponse = await fetch(`${AI_SERVICE_URL}/answer-questions`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        profile: aiServicePayload,
        answers: answers,
      }),
    });

    if (!aiResponse.ok) {
      const errorText = await aiResponse.text();
      throw new Error(`AI Service error: ${aiResponse.status} - ${errorText}`);
    }

    const analysisResult = await aiResponse.json();

    res.json({
      success: true,
      schemes: analysisResult.recommendations,
      dynamicQuestions: analysisResult.dynamicQuestions || [],
      summary: analysisResult.summary,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error("Re-analysis failed:", error);
    res.status(500).json({
      error: "Failed to re-analyze with new answers",
      message: error.message,
    });
  }
});

/**
 * POST /api/schemes/search
 * Legacy endpoint - kept for backwards compatibility
 */
router.post("/schemes/search", async (req, res) => {
  try {
    const { query } = req.body;

    if (!query) {
      return res.status(400).json({ error: "Query is required" });
    }

    // Note: This endpoint is now a lightweight wrapper
    // Real discovery happens in AI service dynamically
    res.json({
      success: true,
      message: "Scheme search now integrated into main eligibility check",
      query,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error("Scheme search failed:", error);
    res.status(500).json({
      error: "Failed to search schemes",
      message: error.message,
    });
  }
});

export default router;
