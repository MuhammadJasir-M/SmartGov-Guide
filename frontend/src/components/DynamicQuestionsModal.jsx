import { useState } from "react";
import { X, HelpCircle } from "lucide-react";

/**
 * DynamicQuestionsModal - Progressive Clarification UI
 * Displays dynamically generated questions from AI service
 * Allows users to answer and re-run eligibility analysis
 */
export default function DynamicQuestionsModal({
  questions = [],
  onSubmit,
  onClose,
  loading = false,
}) {
  const [answers, setAnswers] = useState({});
  const [errors, setErrors] = useState({});

  const handleChange = (field, value) => {
    setAnswers((prev) => ({ ...prev, [field]: value }));
    // Clear error when user provides answer
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: "" }));
    }
  };

  const validate = () => {
    const newErrors = {};

    questions.forEach((q) => {
      if (q.mandatory && !answers[q.field]) {
        newErrors[q.field] = "This field is required";
      }
    });

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!validate()) return;

    onSubmit(answers);
  };

  if (questions.length === 0) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="bg-gradient-to-r from-govblue-500 to-govblue-600 text-white p-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <HelpCircle className="w-6 h-6" />
            <div>
              <h2 className="text-xl font-bold">
                Additional Information Needed
              </h2>
              <p className="text-sm text-govblue-100 mt-1">
                Answer these questions to get more accurate results
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-white hover:bg-white/20 rounded-lg p-2 transition-colors"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Questions Form */}
        <form
          onSubmit={handleSubmit}
          className="flex-1 overflow-y-auto p-6 space-y-6"
        >
          {questions.map((question, index) => (
            <div
              key={question.field}
              className="bg-gray-50 rounded-xl p-4 border border-gray-200"
            >
              {/* Question Text */}
              <label className="block text-sm font-medium text-gray-900 mb-2">
                {index + 1}. {question.question}
                {question.mandatory && (
                  <span className="text-red-500 ml-1">*</span>
                )}
              </label>

              {/* Reason/Context */}
              {question.reason && (
                <p className="text-sm text-gray-600 mb-3 italic">
                  ℹ️ {question.reason}
                </p>
              )}

              {/* Input Field based on answerType */}
              {question.answerType === "boolean" && (
                <div className="flex gap-4">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      name={question.field}
                      value="true"
                      checked={answers[question.field] === true}
                      onChange={() => handleChange(question.field, true)}
                      className="w-4 h-4 text-govblue-600"
                    />
                    <span className="text-sm">Yes</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      name={question.field}
                      value="false"
                      checked={answers[question.field] === false}
                      onChange={() => handleChange(question.field, false)}
                      className="w-4 h-4 text-govblue-600"
                    />
                    <span className="text-sm">No</span>
                  </label>
                </div>
              )}

              {question.answerType === "number" && (
                <input
                  type="number"
                  value={answers[question.field] || ""}
                  onChange={(e) =>
                    handleChange(question.field, parseInt(e.target.value))
                  }
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-govblue-500 focus:border-transparent"
                  placeholder="Enter number"
                />
              )}

              {question.answerType === "select" && question.options && (
                <select
                  value={answers[question.field] || ""}
                  onChange={(e) => handleChange(question.field, e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-govblue-500 focus:border-transparent"
                >
                  <option value="">Select an option</option>
                  {question.options.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              )}

              {question.answerType === "text" && (
                <input
                  type="text"
                  value={answers[question.field] || ""}
                  onChange={(e) => handleChange(question.field, e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-govblue-500 focus:border-transparent"
                  placeholder="Enter your answer"
                />
              )}

              {/* Error Message */}
              {errors[question.field] && (
                <p className="mt-2 text-sm text-red-500">
                  {errors[question.field]}
                </p>
              )}
            </div>
          ))}
        </form>

        {/* Footer Actions */}
        <div className="bg-gray-50 px-6 py-4 flex items-center justify-between border-t border-gray-200">
          <p className="text-sm text-gray-600">
            {questions.filter((q) => q.mandatory).length} required question(s)
          </p>
          <div className="flex gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2 text-gray-700 hover:bg-gray-200 rounded-lg transition-colors"
              disabled={loading}
            >
              Skip for now
            </button>
            <button
              onClick={handleSubmit}
              disabled={loading}
              className="px-6 py-2 bg-gradient-to-r from-govblue-500 to-govblue-600 text-white rounded-lg hover:from-govblue-600 hover:to-govblue-700 transition-all shadow-md disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? "Re-analyzing..." : "Submit Answers"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
