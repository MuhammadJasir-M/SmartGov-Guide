import { Link } from "react-router-dom";
import {
  Shield,
  CheckCircle,
  ArrowRight,
  FileText,
  Users,
  Sparkles,
} from "lucide-react";

function LandingPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-govblue-50 to-accent-50">
      {/* Navigation */}
      <nav className="px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-govblue-500 to-accent-500 flex items-center justify-center">
              <Shield className="w-6 h-6 text-white" />
            </div>
            <span className="text-xl font-bold text-gray-900">SmartGov</span>
          </div>
          <div className="flex items-center gap-2 text-sm text-gray-600">
            <Shield className="w-4 h-4 text-accent-600" />
            <span>Verified Government Sources Only</span>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <main className="max-w-7xl mx-auto px-6 pt-16 pb-24">
        <div className="text-center max-w-4xl mx-auto">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white shadow-soft mb-8 animate-fade-in">
            <Sparkles className="w-4 h-4 text-amber-500" />
            <span className="text-sm font-medium text-gray-700">
              Explainable AI for Government Welfare
            </span>
          </div>

          {/* Main Title */}
          <h1 className="text-5xl md:text-7xl font-extrabold text-gray-900 mb-6 leading-tight animate-slide-up">
            SmartGov <span className="gradient-text">Guide</span>
          </h1>

          {/* Subtitle */}
          <p
            className="text-xl md:text-2xl text-gray-600 mb-4 animate-slide-up"
            style={{ animationDelay: "0.1s" }}
          >
            Explainable AI for Government Welfare Eligibility
          </p>

          {/* Value Proposition */}
          <p
            className="text-2xl md:text-3xl font-semibold text-gray-800 mb-12 animate-slide-up"
            style={{ animationDelay: "0.2s" }}
          >
            Know why you are eligible — or{" "}
            <span className="text-red-500">why you are not.</span>
          </p>

          {/* CTA Button */}
          <div className="animate-slide-up" style={{ animationDelay: "0.3s" }}>
            <Link
              to="/check"
              className="inline-flex items-center gap-3 px-8 py-4 bg-gradient-to-r from-govblue-600 to-govblue-500 
                         text-white text-lg font-semibold rounded-2xl shadow-lg hover:shadow-xl 
                         transition-all duration-300 hover:scale-105 active:scale-[0.98]
                         group"
            >
              <CheckCircle className="w-6 h-6" />
              Check My Eligibility
              <ArrowRight className="w-5 h-5 transition-transform group-hover:translate-x-1" />
            </Link>
          </div>

          {/* Trust Note */}
          <p
            className="mt-8 text-sm text-gray-500 animate-fade-in"
            style={{ animationDelay: "0.5s" }}
          >
            🔒 We do not collect Aadhaar, bank details, or documents.
          </p>
        </div>

        {/* Feature Cards */}
        <div className="grid md:grid-cols-3 gap-6 mt-24">
          <FeatureCard
            icon={<FileText className="w-7 h-7 text-govblue-600" />}
            title="Transparent Decisions"
            description="See exactly which rules apply to you and why. No more black-box rejections."
            delay="0.4s"
          />
          <FeatureCard
            icon={<CheckCircle className="w-7 h-7 text-accent-600" />}
            title="Actionable Guidance"
            description="Learn what you can fix and get alternative scheme recommendations."
            delay="0.5s"
          />
          <FeatureCard
            icon={<Users className="w-7 h-7 text-govblue-600" />}
            title="Official Sources Only"
            description="All information is sourced exclusively from verified government portals."
            delay="0.6s"
          />
        </div>

        {/* How Rules Work - Explainer */}
        <div className="mt-24">
          <div className="card max-w-4xl mx-auto bg-gradient-to-br from-govblue-50 to-white border border-govblue-200">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-govblue-500 to-accent-500 flex items-center justify-center flex-shrink-0">
                <Shield className="w-6 h-6 text-white" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-gray-900 mb-3">
                  How Our Rule-Based System Works
                </h3>
                <div className="space-y-3 text-gray-700">
                  <p>
                    <strong className="text-govblue-700">
                      Deterministic Rules, Not Black-Box AI:
                    </strong>{" "}
                    We use clear, traceable rules from official government
                    guidelines to evaluate eligibility. AI only explains results
                    in plain English—it never makes the actual decision.
                  </p>
                  <p>
                    <strong className="text-govblue-700">
                      Rule-by-Rule Transparency:
                    </strong>{" "}
                    For each scheme, you'll see every requirement (age, income,
                    occupation, etc.) compared against your details, with a
                    clear ✅ or ❌ for each rule.
                  </p>
                  <p>
                    <strong className="text-govblue-700">
                      Fixable vs Non-Fixable:
                    </strong>{" "}
                    If you're rejected, we tell you whether it's something you
                    can fix (like registering in a database) or not (like age
                    limits).
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* How It Works */}
        <div className="mt-32">
          <h2 className="text-3xl font-bold text-center text-gray-900 mb-4">
            How It Works
          </h2>
          <p className="text-center text-gray-600 mb-12 max-w-2xl mx-auto">
            Simple 3-step process to understand your welfare eligibility
          </p>

          <div className="grid md:grid-cols-3 gap-8">
            <StepCard
              number="1"
              title="Enter Your Details"
              description="Provide basic information like age, income, and state. No sensitive documents required."
            />
            <StepCard
              number="2"
              title="AI Searches Schemes"
              description="We search official government portals and evaluate your profile against each scheme's rules."
            />
            <StepCard
              number="3"
              title="Get Clear Explanations"
              description="See rule-by-rule breakdowns showing exactly why you qualify or don't qualify—with next steps."
            />
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-gray-200 bg-white/50 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-6 py-8">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2 text-gray-600">
              <Shield className="w-5 h-5 text-accent-600" />
              <span className="text-sm">
                SmartGov Guide — Decision Support, Not Application Submission
              </span>
            </div>
            <p className="text-sm text-gray-500">
              Built for transparency. Powered by explainable AI.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}

function FeatureCard({ icon, title, description, delay }) {
  return (
    <div
      className="card card-hover animate-slide-up"
      style={{ animationDelay: delay }}
    >
      <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-govblue-50 to-accent-50 flex items-center justify-center mb-4">
        {icon}
      </div>
      <h3 className="text-lg font-semibold text-gray-900 mb-2">{title}</h3>
      <p className="text-gray-600">{description}</p>
    </div>
  );
}

function StepCard({ number, title, description }) {
  return (
    <div className="relative">
      <div className="card text-center">
        <div
          className="w-12 h-12 rounded-full bg-gradient-to-br from-govblue-500 to-accent-500 
                        flex items-center justify-center mx-auto mb-4 text-white text-xl font-bold"
        >
          {number}
        </div>
        <h3 className="text-lg font-semibold text-gray-900 mb-2">{title}</h3>
        <p className="text-gray-600 text-sm">{description}</p>
      </div>
    </div>
  );
}

export default LandingPage;
