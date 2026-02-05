const API_BASE = "/api";

export const checkEligibility = async (userData) => {
  try {
    const response = await fetch(`${API_BASE}/check-eligibility`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(userData),
    });

    if (!response.ok) {
      throw new Error("Failed to check eligibility");
    }

    return await response.json();
  } catch (error) {
    console.error("API Error:", error);
    throw error;
  }
};

export const answerDynamicQuestions = async (userData, answers) => {
  try {
    const response = await fetch(`${API_BASE}/answer-questions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        userData,
        answers,
      }),
    });

    if (!response.ok) {
      throw new Error("Failed to re-analyze eligibility");
    }

    return await response.json();
  } catch (error) {
    console.error("API Error:", error);
    throw error;
  }
};

export const searchSchemes = async (query) => {
  try {
    const response = await fetch(`${API_BASE}/schemes/search`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ query }),
    });

    if (!response.ok) {
      throw new Error("Failed to search schemes");
    }

    return await response.json();
  } catch (error) {
    console.error("API Error:", error);
    throw error;
  }
};
