import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  User,
  Wallet,
  MapPin,
  Briefcase,
  Users,
  AlertTriangle,
} from "lucide-react";
import { checkEligibility } from "../services/api";

const STATES = [
  "Andhra Pradesh",
  "Arunachal Pradesh",
  "Assam",
  "Bihar",
  "Chhattisgarh",
  "Goa",
  "Gujarat",
  "Haryana",
  "Himachal Pradesh",
  "Jharkhand",
  "Karnataka",
  "Kerala",
  "Madhya Pradesh",
  "Maharashtra",
  "Manipur",
  "Meghalaya",
  "Mizoram",
  "Nagaland",
  "Odisha",
  "Punjab",
  "Rajasthan",
  "Sikkim",
  "Tamil Nadu",
  "Telangana",
  "Tripura",
  "Uttar Pradesh",
  "Uttarakhand",
  "West Bengal",
  "Andaman and Nicobar Islands",
  "Chandigarh",
  "Delhi",
  "Jammu and Kashmir",
  "Ladakh",
  "Lakshadweep",
  "Puducherry",
];

const CATEGORIES = [
  { value: "", label: "Prefer not to say" },
  { value: "general", label: "General" },
  { value: "obc", label: "OBC (Other Backward Classes)" },
  { value: "sc", label: "SC (Scheduled Caste)" },
  { value: "st", label: "ST (Scheduled Tribe)" },
  { value: "ews", label: "EWS (Economically Weaker Section)" },
];

const OCCUPATIONS = [
  { value: "farmer", label: "Farmer / Agricultural Worker" },
  { value: "student", label: "Student" },
  { value: "unemployed", label: "Unemployed" },
  { value: "self_employed", label: "Self-Employed / Business" },
  { value: "private_sector", label: "Private Sector Employee" },
  { value: "government", label: "Government Employee" },
  { value: "daily_wage", label: "Daily Wage Worker" },
  { value: "homemaker", label: "Homemaker" },
  { value: "retired", label: "Retired / Pensioner" },
  { value: "other", label: "Other" },
];

const SCHEME_TYPES = [
  { value: "Education", label: "Education" },
  { value: "Employment", label: "Employment" },
  { value: "Business / Startup", label: "Business / Startup" },
  { value: "Health", label: "Health" },
  { value: "Housing", label: "Housing" },
  { value: "Pension", label: "Pension" },
  { value: "Skill Development", label: "Skill Development" },
  { value: "Agriculture", label: "Agriculture" },
  { value: "Disability Support", label: "Disability Support" },
  { value: "Women Welfare", label: "Women Welfare" },
];

function EligibilityForm() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [loadingStep, setLoadingStep] = useState("");
  const [error, setError] = useState(null);
  const [formData, setFormData] = useState({
    age: "",
    annualIncome: "",
    state: "",
    category: "",
    occupation: "",
    gender: "",
    schemeTypeNeeded: "", // NEW: Required field for intent-driven analysis
  });
  const [errors, setErrors] = useState({});

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }
    // Clear API error on any change
    if (error) {
      setError(null);
    }
  };

  const validate = () => {
    const newErrors = {};

    if (!formData.age || formData.age < 1 || formData.age > 120) {
      newErrors.age = "Please enter a valid age (1-120)";
    }

    if (!formData.annualIncome || formData.annualIncome < 0) {
      newErrors.annualIncome = "Please enter a valid income";
    }

    if (!formData.state) {
      newErrors.state = "Please select your state";
    }

    if (!formData.occupation) {
      newErrors.occupation = "Please select your occupation";
    }

    if (!formData.gender) {
      newErrors.gender = "Please select your gender";
    }

    if (!formData.schemeTypeNeeded) {
      newErrors.schemeTypeNeeded = "Please select the type of scheme you need";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validate()) return;

    setLoading(true);
    setError(null);

    try {
      // Step 1: Preparing data
      setLoadingStep("Preparing your profile...");

      const userData = {
        age: parseInt(formData.age),
        annualIncome: parseInt(formData.annualIncome),
        state: formData.state,
        category: formData.category || null,
        occupation: formData.occupation,
        gender: formData.gender,
      };

      // Step 2: Searching schemes
      await new Promise((resolve) => setTimeout(resolve, 500));
      setLoadingStep("Searching government schemes...");

      // Step 3: Call the API
      await new Promise((resolve) => setTimeout(resolve, 500));
      setLoadingStep("Evaluating eligibility rules...");

      const result = await checkEligibility(userData);

      // Step 4: Processing results
      setLoadingStep("Generating explanations...");
      await new Promise((resolve) => setTimeout(resolve, 300));

      // Store both the API response and user data
      sessionStorage.setItem("eligibilityResult", JSON.stringify(result));
      sessionStorage.setItem("eligibilityData", JSON.stringify(formData));

      navigate("/results");
    } catch (err) {
      console.error("Eligibility check failed:", err);

      // Determine error type and provide specific guidance
      let errorMessage = "Unable to check eligibility";
      let errorDetails = err.message || "An unexpected error occurred.";
      let errorSuggestions = [];

      if (err.message && err.message.includes("fetch")) {
        errorMessage = "Connection Error";
        errorDetails = "Unable to connect to the backend server.";
        errorSuggestions = [
          "Check if Docker containers are running",
          "Verify backend is accessible at http://localhost:5000",
          "Check your internet connection",
        ];
      } else if (err.message && err.message.includes("timeout")) {
        errorMessage = "Request Timeout";
        errorDetails = "The server took too long to respond.";
        errorSuggestions = [
          "The server might be busy processing",
          "Try again in a few moments",
          "Check if API keys are configured correctly",
        ];
      } else {
        errorSuggestions = [
          "Please try again in a few moments",
          "Check your internet connection",
          "If the problem persists, contact support",
        ];
      }

      setError({
        title: errorMessage,
        details: errorDetails,
        suggestions: errorSuggestions,
      });
      setLoading(false);
    }
  };

  const formatIncome = (value) => {
    if (!value) return "";
    const num = parseInt(value);
    if (num >= 100000) {
      return `₹${(num / 100000).toFixed(1)}L`;
    }
    return `₹${num.toLocaleString("en-IN")}`;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-govblue-50 to-accent-50 py-8 px-6">
      <div className="max-w-2xl mx-auto">
        {/* Back Button */}
        <button
          onClick={() => navigate("/")}
          className="flex items-center gap-2 text-gray-600 hover:text-gray-900 transition-colors mb-8"
        >
          <ArrowLeft className="w-5 h-5" />
          <span>Back to Home</span>
        </button>

        {/* Form Card */}
        <div className="card animate-fade-in">
          {/* Header */}
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">
              Check Your Eligibility
            </h1>
            <p className="text-gray-600">
              Enter your basic details to discover government schemes you may
              qualify for
            </p>
          </div>

          {/* Progress Indicator */}
          <div className="flex items-center justify-center gap-2 mb-8">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-govblue-500 text-white flex items-center justify-center text-sm font-medium">
                1
              </div>
              <span className="text-sm font-medium text-gray-700">
                Your Details
              </span>
            </div>
            <div className="w-16 h-0.5 bg-gray-200"></div>
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-gray-200 text-gray-500 flex items-center justify-center text-sm font-medium">
                2
              </div>
              <span className="text-sm text-gray-500">Results</span>
            </div>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Age */}
            <div>
              <label className="label flex items-center gap-2">
                <User className="w-4 h-4 text-govblue-500" />
                Age <span className="text-red-500">*</span>
              </label>
              <input
                type="number"
                name="age"
                value={formData.age}
                onChange={handleChange}
                placeholder="Enter your age"
                className={`input-field ${errors.age ? "border-red-400" : ""}`}
                min="1"
                max="120"
              />
              {errors.age && (
                <p className="mt-1 text-sm text-red-500">{errors.age}</p>
              )}
            </div>

            {/* Gender */}
            <div>
              <label className="label flex items-center gap-2">
                <Users className="w-4 h-4 text-govblue-500" />
                Gender <span className="text-red-500">*</span>
              </label>
              <select
                name="gender"
                value={formData.gender}
                onChange={handleChange}
                className={`input-field ${errors.gender ? "border-red-400" : ""}`}
              >
                <option value="">Select your gender</option>
                <option value="male">Male</option>
                <option value="female">Female</option>
                <option value="other">Other</option>
              </select>
              {errors.gender && (
                <p className="mt-1 text-sm text-red-500">{errors.gender}</p>
              )}
            </div>

            {/* Scheme Type Needed - NEW REQUIRED FIELD */}
            <div className="bg-govblue-50 rounded-xl p-4 border border-govblue-200">
              <label className="label flex items-center gap-2">
                <Briefcase className="w-4 h-4 text-govblue-500" />
                What type of scheme are you looking for?{" "}
                <span className="text-red-500">*</span>
              </label>
              <select
                name="schemeTypeNeeded"
                value={formData.schemeTypeNeeded}
                onChange={handleChange}
                className={`input-field ${errors.schemeTypeNeeded ? "border-red-400" : ""}`}
              >
                <option value="">Select scheme type</option>
                {SCHEME_TYPES.map((type) => (
                  <option key={type.value} value={type.value}>
                    {type.label}
                  </option>
                ))}
              </select>
              <p className="mt-2 text-sm text-govblue-700">
                This helps us find the most relevant schemes for your specific
                needs.
              </p>
              {errors.schemeTypeNeeded && (
                <p className="mt-1 text-sm text-red-500">
                  {errors.schemeTypeNeeded}
                </p>
              )}
            </div>

            {/* Annual Income */}
            <div>
              <label className="label flex items-center gap-2">
                <Wallet className="w-4 h-4 text-govblue-500" />
                Annual Household Income (₹){" "}
                <span className="text-red-500">*</span>
              </label>
              <input
                type="number"
                name="annualIncome"
                value={formData.annualIncome}
                onChange={handleChange}
                placeholder="Enter annual income in rupees"
                className={`input-field ${errors.annualIncome ? "border-red-400" : ""}`}
                min="0"
              />
              {formData.annualIncome && (
                <p className="mt-1 text-sm text-gray-500">
                  {formatIncome(formData.annualIncome)} per year
                </p>
              )}
              {errors.annualIncome && (
                <p className="mt-1 text-sm text-red-500">
                  {errors.annualIncome}
                </p>
              )}
            </div>

            {/* State */}
            <div>
              <label className="label flex items-center gap-2">
                <MapPin className="w-4 h-4 text-govblue-500" />
                State / UT <span className="text-red-500">*</span>
              </label>
              <select
                name="state"
                value={formData.state}
                onChange={handleChange}
                className={`input-field ${errors.state ? "border-red-400" : ""}`}
              >
                <option value="">Select your state</option>
                {STATES.map((state) => (
                  <option key={state} value={state}>
                    {state}
                  </option>
                ))}
              </select>
              {errors.state && (
                <p className="mt-1 text-sm text-red-500">{errors.state}</p>
              )}
            </div>

            {/* Category (Optional) */}
            <div>
              <label className="label flex items-center gap-2">
                <Users className="w-4 h-4 text-govblue-500" />
                Category{" "}
                <span className="text-gray-400 text-xs">(Optional)</span>
              </label>
              <select
                name="category"
                value={formData.category}
                onChange={handleChange}
                className="input-field"
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat.value} value={cat.value}>
                    {cat.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Occupation */}
            <div>
              <label className="label flex items-center gap-2">
                <Briefcase className="w-4 h-4 text-govblue-500" />
                Occupation <span className="text-red-500">*</span>
              </label>
              <select
                name="occupation"
                value={formData.occupation}
                onChange={handleChange}
                className={`input-field ${errors.occupation ? "border-red-400" : ""}`}
              >
                <option value="">Select your occupation</option>
                {OCCUPATIONS.map((occ) => (
                  <option key={occ.value} value={occ.value}>
                    {occ.label}
                  </option>
                ))}
              </select>
              {errors.occupation && (
                <p className="mt-1 text-sm text-red-500">{errors.occupation}</p>
              )}
            </div>

            {/* Privacy Note */}
            <div className="bg-accent-50 rounded-xl p-4 border border-accent-200">
              <p className="text-sm text-accent-800">
                🔒 <strong>Your privacy matters.</strong> We do not collect
                Aadhaar, bank details, documents, or any other sensitive
                information. This data is used only to check scheme eligibility.
              </p>
            </div>

            {/* Error Message */}
            {error && (
              <div className="bg-red-50 rounded-xl p-4 border border-red-200">
                <div className="flex items-start gap-3 mb-3">
                  <AlertTriangle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
                  <div className="flex-1">
                    <p className="text-sm font-semibold text-red-800">
                      {typeof error === "object"
                        ? error.title
                        : "Unable to check eligibility"}
                    </p>
                    <p className="text-sm text-red-700 mt-1">
                      {typeof error === "object" ? error.details : error}
                    </p>
                  </div>
                </div>
                {typeof error === "object" &&
                  error.suggestions &&
                  error.suggestions.length > 0 && (
                    <div className="mt-3 pt-3 border-t border-red-200">
                      <p className="text-xs font-medium text-red-800 mb-2">
                        Try these steps:
                      </p>
                      <ul className="space-y-1">
                        {error.suggestions.map((suggestion, idx) => (
                          <li
                            key={idx}
                            className="text-xs text-red-700 flex items-start gap-2"
                          >
                            <span className="text-red-400 mt-0.5">•</span>
                            <span>{suggestion}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
              </div>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full btn-primary flex items-center justify-center gap-2 py-4"
            >
              {loading ? (
                <>
                  <div className="spinner"></div>
                  <span>{loadingStep || "Checking Eligibility..."}</span>
                </>
              ) : (
                <>
                  <span>Check My Eligibility</span>
                  <ArrowRight className="w-5 h-5" />
                </>
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

export default EligibilityForm;
