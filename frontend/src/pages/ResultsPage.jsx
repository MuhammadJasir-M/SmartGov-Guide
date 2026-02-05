import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  CheckCircle,
  XCircle,
  AlertCircle,
  ExternalLink,
  Shield,
  Lightbulb,
  RefreshCw,
  ChevronDown,
  ChevronUp,
  Info,
  HelpCircle,
  Sparkles,
} from "lucide-react";
import DynamicQuestionsModal from "../components/DynamicQuestionsModal";
import { answerDynamicQuestions } from "../services/api";

// Demo data - Only used as true fallback when API is unavailable
const DEMO_SCHEMES = [
  {
    id: 1,
    name: "PM-KISAN (Pradhan Mantri Kisan Samman Nidhi)",
    description:
      "Direct income support of ₹6,000 per year to eligible farmer families.",
    eligible: true,
    officialUrl: "https://pmkisan.gov.in/",
    rules: [
      {
        name: "Occupation",
        requirement: "Must be a farmer",
        userValue: "Farmer",
        met: true,
        explanation: "You are registered as a farmer.",
      },
      {
        name: "Income Limit",
        requirement: "No upper income limit under revised guidelines",
        userValue: "₹2,00,000",
        met: true,
        explanation: "Income criteria satisfied.",
      },
    ],
    nextSteps: [
      "Visit the official PM-KISAN portal",
      "Register with your Aadhaar and land records",
    ],
    category: "Agriculture",
  },
];

function ResultsPage() {
  const navigate = useNavigate();
  const [userData, setUserData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [schemes, setSchemes] = useState([]);
  const [expandedScheme, setExpandedScheme] = useState(null);
  const [aiSummary, setAiSummary] = useState(null);
  const [isApiData, setIsApiData] = useState(false);

  // NEW: Dynamic questions state
  const [dynamicQuestions, setDynamicQuestions] = useState([]);
  const [showQuestionsModal, setShowQuestionsModal] = useState(false);
  const [answeringQuestions, setAnsweringQuestions] = useState(false);

  useEffect(() => {
    // First try to load the API result
    const apiResult = sessionStorage.getItem("eligibilityResult");
    const formData = sessionStorage.getItem("eligibilityData");

    if (apiResult) {
      try {
        const result = JSON.parse(apiResult);
        if (result.success && result.schemes && result.schemes.length > 0) {
          setSchemes(result.schemes);
          setUserData(result.userData);
          setIsApiData(true);

          // NEW: Load dynamic questions if present
          if (result.dynamicQuestions && result.dynamicQuestions.length > 0) {
            setDynamicQuestions(result.dynamicQuestions);
          }

          // Extract AI summary from first scheme if available
          if (result.schemes[0] && result.schemes[0].aiSummary) {
            setAiSummary(result.schemes[0].aiSummary);
          }
          // NEW: Also check for summary at root level
          if (result.summary) {
            setAiSummary(result.summary);
          }

          setLoading(false);
          return;
        }
      } catch (e) {
        console.error("Failed to parse API result:", e);
      }
    }

    // Fallback: Try loading form data and calling API
    if (formData) {
      const data = JSON.parse(formData);
      setUserData(data);
      fetchEligibility(data);
    } else {
      // No data at all, use demo
      setTimeout(() => {
        setSchemes(DEMO_SCHEMES);
        setLoading(false);
      }, 1000);
    }
  }, []);

  const fetchEligibility = async (data) => {
    try {
      const response = await fetch("/api/check-eligibility", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          age: parseInt(data.age),
          annualIncome: parseInt(data.annualIncome),
          state: data.state,
          category: data.category || null,
          occupation: data.occupation,
        }),
      });

      if (response.ok) {
        const result = await response.json();
        if (result.schemes && result.schemes.length > 0) {
          setSchemes(result.schemes);
          setIsApiData(true);

          if (result.schemes[0] && result.schemes[0].aiSummary) {
            setAiSummary(result.schemes[0].aiSummary);
          }
        } else {
          setSchemes(DEMO_SCHEMES);
        }
      } else {
        setSchemes(DEMO_SCHEMES);
      }
    } catch (error) {
      console.log("API not available, using demo data");
      setSchemes(DEMO_SCHEMES);
    } finally {
      setLoading(false);
    }
  };

  // NEW: Handle dynamic question answers
  const handleAnswerQuestions = async (answers) => {
    setAnsweringQuestions(true);

    try {
      const result = await answerDynamicQuestions(userData, answers);

      if (result.success) {
        // Update schemes with new results
        setSchemes(result.schemes);

        // Update dynamic questions (may have new ones or none)
        setDynamicQuestions(result.dynamicQuestions || []);

        // Update summary
        if (result.summary) {
          setAiSummary(result.summary);
        }

        // Close modal
        setShowQuestionsModal(false);

        // Save updated result to session storage
        sessionStorage.setItem("eligibilityResult", JSON.stringify(result));
      }
    } catch (error) {
      console.error("Failed to re-analyze:", error);
      alert("Failed to update results. Please try again.");
    } finally {
      setAnsweringQuestions(false);
    }
  };

  // Categorize schemes
  const eligibleSchemes = schemes.filter((s) => s.eligible === true);
  const pendingSchemes = schemes.filter((s) => s.eligible === "pending");
  const fixableSchemes = schemes.filter(
    (s) => s.eligible === false && s.rejectionFixable,
  );
  const notEligibleSchemes = schemes.filter(
    (s) => s.eligible === false && !s.rejectionFixable,
  );

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-govblue-50 to-accent-50 py-8 px-6">
        <div className="max-w-4xl mx-auto">
          {/* Header Skeleton */}
          <div className="text-center mb-8 animate-pulse">
            <div className="h-8 bg-gray-300 rounded-lg w-64 mx-auto mb-2"></div>
            <div className="h-4 bg-gray-200 rounded w-96 mx-auto"></div>
          </div>

          {/* Summary Cards Skeleton */}
          <div className="grid md:grid-cols-4 gap-4 mb-8">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="card animate-pulse">
                <div className="h-10 w-10 bg-gray-200 rounded-full mx-auto mb-2"></div>
                <div className="h-8 bg-gray-300 rounded w-12 mx-auto mb-2"></div>
                <div className="h-3 bg-gray-200 rounded w-20 mx-auto"></div>
              </div>
            ))}
          </div>

          {/* Scheme Cards Skeleton */}
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="card animate-pulse">
                <div className="flex items-start justify-between">
                  <div className="flex-1 space-y-3">
                    <div className="h-5 bg-gray-200 rounded w-24"></div>
                    <div className="h-6 bg-gray-300 rounded w-3/4"></div>
                    <div className="h-4 bg-gray-200 rounded w-full"></div>
                    <div className="h-4 bg-gray-200 rounded w-5/6"></div>
                  </div>
                  <div className="h-10 w-10 bg-gray-200 rounded-lg"></div>
                </div>
              </div>
            ))}
          </div>

          {/* Loading Message */}
          <div className="text-center mt-8">
            <div className="inline-flex items-center gap-2 text-govblue-600">
              <div className="w-4 h-4 border-2 border-govblue-200 border-t-govblue-600 rounded-full animate-spin"></div>
              <span className="text-sm font-medium">
                Analyzing eligibility across government schemes...
              </span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-govblue-50 to-accent-50 py-8 px-6">
      <div className="max-w-4xl mx-auto">
        {/* Back Button */}
        <button
          onClick={() => navigate("/check")}
          className="flex items-center gap-2 text-gray-600 hover:text-gray-900 transition-colors mb-8"
        >
          <ArrowLeft className="w-5 h-5" />
          <span>Modify Details</span>
        </button>

        {/* Header */}
        <div className="text-center mb-8 animate-fade-in">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Your Eligibility Results
          </h1>
          <p className="text-gray-600">
            Based on your details, here's what we found from official government
            sources
          </p>
          {!isApiData && (
            <p className="text-sm text-amber-600 mt-2">
              ⚠️ Showing demo results. Connect to backend for personalized
              analysis.
            </p>
          )}
        </div>

        {/* AI Summary */}
        {aiSummary && (
          <div className="card mb-8 bg-gradient-to-r from-govblue-50 to-accent-50 border border-govblue-200 animate-fade-in">
            <div className="flex items-start gap-3">
              <Sparkles className="w-6 h-6 text-govblue-600 flex-shrink-0 mt-0.5" />
              <div>
                <h3 className="font-semibold text-govblue-800 mb-2">
                  AI Summary
                </h3>
                <p className="text-govblue-700">{aiSummary}</p>
              </div>
            </div>
          </div>
        )}

        {/* Dynamic Questions Alert - NEW */}
        {dynamicQuestions.length > 0 && (
          <div className="card mb-8 bg-gradient-to-r from-amber-50 to-orange-50 border border-amber-300 animate-fade-in">
            <div className="flex items-start gap-3">
              <HelpCircle className="w-6 h-6 text-amber-600 flex-shrink-0 mt-0.5" />
              <div className="flex-1">
                <h3 className="font-semibold text-amber-800 mb-2">
                  Answer {dynamicQuestions.length} Question
                  {dynamicQuestions.length > 1 ? "s" : ""} for Better Results
                </h3>
                <p className="text-amber-700 mb-3">
                  We need a bit more information to provide more accurate
                  eligibility results for some schemes.
                </p>
                <button
                  onClick={() => setShowQuestionsModal(true)}
                  className="px-4 py-2 bg-amber-600 text-white rounded-lg hover:bg-amber-700 transition-colors flex items-center gap-2"
                >
                  <HelpCircle className="w-4 h-4" />
                  Answer Questions
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Summary Cards */}
        <div className="grid md:grid-cols-4 gap-4 mb-8">
          <SummaryCard
            icon={<CheckCircle className="w-6 h-6 text-accent-600" />}
            label="Eligible"
            count={eligibleSchemes.length}
            color="accent"
          />
          <SummaryCard
            icon={<HelpCircle className="w-6 h-6 text-blue-600" />}
            label="Pending Info"
            count={pendingSchemes.length}
            color="blue"
          />
          <SummaryCard
            icon={<AlertCircle className="w-6 h-6 text-amber-600" />}
            label="Fixable"
            count={fixableSchemes.length}
            color="amber"
          />
          <SummaryCard
            icon={<XCircle className="w-6 h-6 text-red-500" />}
            label="Not Eligible"
            count={notEligibleSchemes.length}
            color="red"
          />
        </div>

        {/* User Profile Summary */}
        {userData && (
          <div className="card mb-8 bg-govblue-50 border border-govblue-200">
            <div className="flex items-center gap-2 text-govblue-800 mb-3">
              <Info className="w-5 h-5" />
              <span className="font-semibold">Your Profile</span>
            </div>
            <div className="flex flex-wrap gap-4 text-sm text-govblue-700">
              <span>
                Age: <strong>{userData.age}</strong>
              </span>
              <span>
                Income:{" "}
                <strong>
                  ₹{parseInt(userData.annualIncome).toLocaleString("en-IN")}
                </strong>
              </span>
              <span>
                State: <strong>{userData.state}</strong>
              </span>
              <span>
                Occupation:{" "}
                <strong>{String(userData.occupation).replace("_", " ")}</strong>
              </span>
              {userData.category && (
                <span>
                  Category: <strong>{userData.category.toUpperCase()}</strong>
                </span>
              )}
            </div>
          </div>
        )}

        {/* Eligible Schemes */}
        {eligibleSchemes.length > 0 && (
          <section className="mb-10">
            <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
              <CheckCircle className="w-6 h-6 text-accent-600" />
              Schemes You May Be Eligible For
            </h2>
            <div className="space-y-4">
              {eligibleSchemes.map((scheme) => (
                <SchemeCard
                  key={scheme.id}
                  scheme={scheme}
                  expanded={expandedScheme === scheme.id}
                  onToggle={() =>
                    setExpandedScheme(
                      expandedScheme === scheme.id ? null : scheme.id,
                    )
                  }
                  type="eligible"
                />
              ))}
            </div>
          </section>
        )}

        {/* Pending Schemes - Need More Info */}
        {pendingSchemes.length > 0 && (
          <section className="mb-10">
            <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
              <HelpCircle className="w-6 h-6 text-blue-600" />
              Needs More Information
            </h2>
            <div className="space-y-4">
              {pendingSchemes.map((scheme) => (
                <SchemeCard
                  key={scheme.id}
                  scheme={scheme}
                  expanded={expandedScheme === scheme.id}
                  onToggle={() =>
                    setExpandedScheme(
                      expandedScheme === scheme.id ? null : scheme.id,
                    )
                  }
                  type="pending"
                />
              ))}
            </div>
          </section>
        )}

        {/* Fixable Rejections */}
        {fixableSchemes.length > 0 && (
          <section className="mb-10">
            <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
              <AlertCircle className="w-6 h-6 text-amber-600" />
              Almost Eligible — Action Needed
            </h2>
            <div className="space-y-4">
              {fixableSchemes.map((scheme) => (
                <SchemeCard
                  key={scheme.id}
                  scheme={scheme}
                  expanded={expandedScheme === scheme.id}
                  onToggle={() =>
                    setExpandedScheme(
                      expandedScheme === scheme.id ? null : scheme.id,
                    )
                  }
                  type="fixable"
                />
              ))}
            </div>
          </section>
        )}

        {/* Not Eligible */}
        {notEligibleSchemes.length > 0 && (
          <section className="mb-10">
            <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
              <XCircle className="w-6 h-6 text-red-500" />
              Not Eligible
            </h2>
            <div className="space-y-4">
              {notEligibleSchemes.map((scheme) => (
                <SchemeCard
                  key={scheme.id}
                  scheme={scheme}
                  expanded={expandedScheme === scheme.id}
                  onToggle={() =>
                    setExpandedScheme(
                      expandedScheme === scheme.id ? null : scheme.id,
                    )
                  }
                  type="notEligible"
                />
              ))}
            </div>
          </section>
        )}

        {/* Alternative Recommendations - Dynamic based on rejected schemes */}
        {(fixableSchemes.length > 0 || notEligibleSchemes.length > 0) && (
          <section className="mb-10">
            <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
              <Lightbulb className="w-6 h-6 text-amber-500" />
              Alternative Recommendations
            </h2>
            <div className="card bg-amber-50 border border-amber-200">
              <AlternativeRecommendations
                rejectedSchemes={[...fixableSchemes, ...notEligibleSchemes]}
                userData={userData}
              />
            </div>
          </section>
        )}

        {/* Trust Footer */}
        <div className="card bg-white border border-gray-200 text-center">
          <div className="flex items-center justify-center gap-2 text-accent-700 mb-2">
            <Shield className="w-5 h-5" />
            <span className="font-semibold">Verified Government Sources</span>
          </div>
          <p className="text-sm text-gray-600 mb-4">
            All scheme information is sourced from official government portals
            (.gov.in). This is a decision-support tool and does not submit
            applications on your behalf.
          </p>
          <button
            onClick={() => navigate("/check")}
            className="btn-secondary inline-flex items-center gap-2"
          >
            <RefreshCw className="w-4 h-4" />
            Check Again with Different Details
          </button>
        </div>
      </div>

      {/* Dynamic Questions Modal - NEW */}
      {showQuestionsModal && (
        <DynamicQuestionsModal
          questions={dynamicQuestions}
          onSubmit={handleAnswerQuestions}
          onClose={() => setShowQuestionsModal(false)}
          loading={answeringQuestions}
        />
      )}
    </div>
  );
}

function SummaryCard({ icon, label, count, color }) {
  const colorClasses = {
    accent: "bg-accent-50 border-accent-200",
    amber: "bg-amber-50 border-amber-200",
    red: "bg-red-50 border-red-200",
    blue: "bg-blue-50 border-blue-200",
  };

  return (
    <div
      className={`card border ${colorClasses[color]} text-center animate-slide-up`}
    >
      <div className="flex justify-center mb-2">{icon}</div>
      <div className="text-3xl font-bold text-gray-900">{count}</div>
      <div className="text-sm text-gray-600">{label}</div>
    </div>
  );
}

function SchemeCard({ scheme, expanded, onToggle, type }) {
  const borderColors = {
    eligible: "border-l-accent-500",
    pending: "border-l-blue-500",
    fixable: "border-l-amber-500",
    notEligible: "border-l-red-400",
  };

  const badgeClasses = {
    eligible: "badge-success",
    pending: "badge-info",
    fixable: "badge-warning",
    notEligible: "badge-error",
  };

  return (
    <div
      className={`card animate-slide-in border-l-4 ${borderColors[type]} hover:shadow-glow transition-all duration-300`}
    >
      {/* Header */}
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-1">
            <span className={badgeClasses[type]}>{scheme.category}</span>
            {type === "pending" && (
              <span className="text-xs text-blue-600 font-medium">
                ⓘ Additional info needed
              </span>
            )}
          </div>
          <h3 className="text-lg font-semibold text-gray-900 mb-1">
            {scheme.name}
          </h3>
          <p className="text-gray-600 text-sm">{scheme.description}</p>
        </div>
        <button
          onClick={onToggle}
          className="p-2 hover:bg-gray-100 rounded-lg transition-all duration-200 hover:scale-110"
          aria-label={expanded ? "Collapse details" : "Expand details"}
        >
          {expanded ? (
            <ChevronUp className="w-5 h-5 transition-transform" />
          ) : (
            <ChevronDown className="w-5 h-5 transition-transform" />
          )}
        </button>
      </div>

      {/* Expanded Content */}
      {expanded && (
        <div className="mt-6 pt-6 border-t border-gray-100 animate-slide-in">
          {/* Rule-by-Rule Breakdown */}
          <h4 className="font-semibold text-gray-800 mb-3 flex items-center gap-2">
            <Info className="w-4 h-4" />
            Rule-by-Rule Breakdown
          </h4>
          <div className="space-y-3 mb-6">
            {scheme.rules &&
              scheme.rules.map((rule, idx) => (
                <RuleItem key={idx} rule={rule} />
              ))}
          </div>

          {/* Pending Questions */}
          {scheme.pendingQuestions && scheme.pendingQuestions.length > 0 && (
            <div className="bg-blue-50 rounded-xl p-4 mb-6 border border-blue-200">
              <h4 className="font-semibold text-blue-800 mb-2 flex items-center gap-2">
                <HelpCircle className="w-4 h-4" />
                Questions to Answer
              </h4>
              <div className="space-y-3">
                {scheme.pendingQuestions.map((q, idx) => (
                  <div key={idx} className="text-blue-700">
                    <p className="text-sm font-medium mb-2">{q.question}</p>
                    {q.options && (
                      <div className="flex flex-wrap gap-2">
                        {q.options.map((opt, oidx) => (
                          <span
                            key={oidx}
                            className="px-3 py-1 bg-blue-100 rounded-full text-xs"
                          >
                            {opt}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
              <p className="text-xs text-blue-600 mt-3">
                Please provide these details at the official portal for complete
                eligibility check.
              </p>
            </div>
          )}

          {/* Fixable Action */}
          {type === "fixable" && scheme.fixableAction && (
            <div className="bg-amber-50 rounded-xl p-4 mb-6 border border-amber-200">
              <h4 className="font-semibold text-amber-800 mb-1 flex items-center gap-2">
                <Lightbulb className="w-4 h-4" />
                How to Fix This
              </h4>
              <p className="text-amber-700 text-sm">{scheme.fixableAction}</p>
            </div>
          )}

          {/* Rejection Reason */}
          {type === "notEligible" && scheme.rejectionReason && (
            <div className="bg-red-50 rounded-xl p-4 mb-6 border border-red-200">
              <h4 className="font-semibold text-red-800 mb-1">
                Why You're Not Eligible
              </h4>
              <p className="text-red-700 text-sm">{scheme.rejectionReason}</p>
            </div>
          )}

          {/* Next Steps */}
          {scheme.nextSteps && scheme.nextSteps.length > 0 && (
            <div className="mb-6">
              <h4 className="font-semibold text-gray-800 mb-2">Next Steps</h4>
              <ol className="list-decimal list-inside space-y-1 text-gray-600 text-sm">
                {scheme.nextSteps.map((step, idx) => (
                  <li key={idx}>{step}</li>
                ))}
              </ol>
            </div>
          )}

          {/* Official Link */}
          {scheme.officialUrl && (
            <a
              href={scheme.officialUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2 bg-govblue-600 text-white rounded-lg 
                           hover:bg-govblue-700 transition-colors text-sm font-medium"
            >
              <Shield className="w-4 h-4" />
              Visit Official Government Portal
              <ExternalLink className="w-4 h-4" />
            </a>
          )}
        </div>
      )}
    </div>
  );
}

function RuleItem({ rule }) {
  // Handle pending/null status
  const isPending = rule.met === null || rule.met === undefined;

  const bgColor = isPending
    ? "bg-blue-50"
    : rule.met
      ? "bg-accent-50"
      : "bg-red-50";

  const statusText = isPending ? "PENDING" : rule.met ? "SATISFIED" : "NOT MET";

  const statusColor = isPending
    ? "text-blue-600"
    : rule.met
      ? "text-accent-700"
      : "text-red-600";

  return (
    <div className={`flex items-start gap-3 p-3 rounded-lg ${bgColor}`}>
      <div className="mt-0.5">
        {isPending ? (
          <HelpCircle className="w-5 h-5 text-blue-500" />
        ) : rule.met ? (
          <CheckCircle className="w-5 h-5 text-accent-600" />
        ) : (
          <XCircle className="w-5 h-5 text-red-500" />
        )}
      </div>
      <div className="flex-1">
        <div className="flex items-center justify-between mb-1">
          <span className="font-medium text-gray-800">{rule.name}</span>
          <span className={`text-xs font-medium ${statusColor}`}>
            {statusText}
          </span>
        </div>
        <div className="text-sm text-gray-600 mb-1">
          <span className="text-gray-500">Requirement:</span> {rule.requirement}
        </div>
        <div className="text-sm text-gray-600 mb-1">
          <span className="text-gray-500">Your Value:</span> {rule.userValue}
        </div>
        <p className="text-sm text-gray-700 italic">{rule.explanation}</p>
        {rule.fixable === true && !rule.met && (
          <p className="text-xs text-amber-600 mt-1 font-medium">
            ⚡ This can be fixed - see guidance below
          </p>
        )}
      </div>
    </div>
  );
}

function AlternativeRecommendations({ rejectedSchemes, userData }) {
  // Generate dynamic recommendations based on rejected schemes
  const recommendations = [];

  // Check for BPL-related rejections
  const hasBPLRejection = rejectedSchemes.some(
    (s) => s.rejectionReason && s.rejectionReason.toLowerCase().includes("bpl"),
  );

  // Check for age-related rejections
  const hasAgeRejection = rejectedSchemes.some(
    (s) =>
      s.rules &&
      s.rules.some((r) => r.name.toLowerCase().includes("age") && !r.met),
  );

  // Check for occupation-related rejections
  const hasOccupationRejection = rejectedSchemes.some(
    (s) =>
      s.rules &&
      s.rules.some(
        (r) => r.name.toLowerCase().includes("occupation") && !r.met,
      ),
  );

  if (hasBPLRejection) {
    recommendations.push({
      name: "State Welfare Schemes",
      description:
        "Many states offer their own subsidy schemes with higher income limits than central programs.",
      suggestion:
        "Check your state government portal for local welfare schemes.",
    });
  }

  if (hasAgeRejection) {
    recommendations.push({
      name: "Age-Appropriate Schemes",
      description: "Different schemes are available for different age groups.",
      suggestion:
        userData?.age > 60
          ? "Look into pension schemes like National Old Age Pension Scheme (NOAPS)."
          : "Check youth-focused schemes like PM-YUVA or State Employment Schemes.",
    });
  }

  if (hasOccupationRejection) {
    recommendations.push({
      name: "Universal Welfare Schemes",
      description: "Some schemes are available regardless of occupation.",
      suggestion:
        "Consider universal schemes like PMSBY, PMJJBY for insurance coverage.",
    });
  }

  // Default recommendation if none specific
  if (recommendations.length === 0) {
    recommendations.push({
      name: "Similar Schemes",
      description:
        "Eligibility criteria may change - check periodically for updates.",
      suggestion:
        "Visit the official government portals for the most current eligibility requirements.",
    });
  }

  return (
    <>
      {recommendations.map((alt, idx) => (
        <div key={idx} className="mb-3 last:mb-0">
          <h4 className="font-semibold text-amber-900">{alt.name}</h4>
          <p className="text-amber-800 text-sm">{alt.description}</p>
          <p className="text-amber-700 text-sm mt-1">💡 {alt.suggestion}</p>
        </div>
      ))}
    </>
  );
}

function ResultsPageWrapper() {
  return (
    <>
      <ResultsPage />
      {/* Dynamic Questions Modal will be rendered by ResultsPage */}
    </>
  );
}

export default ResultsPage;
