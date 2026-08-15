import { useNavigate } from "react-router-dom";
import logo from "../assets/logoblue.png";

export default function TermsConditions() {
  const navigate = useNavigate();

  return (
    <div
      className="h-screen w-screen overflow-hidden bg-[#F8FAFC] flex flex-col text-slate-900"
      style={{ fontFamily: "'Futura PT', sans-serif" }}
    >
      {/* --- TOP NAVIGATION --- */}
      <nav
        className="shrink-0 h-16 w-full border-b border-slate-200 px-6 flex items-center justify-between z-20"
        style={{
          background:
            "radial-gradient(circle, rgba(141, 129, 242, 1) 0%, rgba(255, 255, 255, 1) 100%)",
        }}
      >
        <img
          src={logo}
          alt="Draftonaut"
          className="h-14 object-contain cursor-pointer hover:opacity-70 transition-opacity"
          onClick={() => navigate("/")}
        />
        <button
          onClick={() => navigate(-1)}
          className="text-slate-800 hover:text-slate-600 text-xs font-bold uppercase tracking-widest transition-colors"
        >
          Back
        </button>
      </nav>

      {/* --- MAIN DASHBOARD AREA --- */}
      <main className="flex-1 min-h-0 p-4 lg:p-8 flex justify-center items-center">
        {/* Main Card Container */}
        <div className="w-full max-w-7xl h-full bg-white rounded-none shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-slate-200 overflow-hidden flex flex-col">
          <div className="w-full h-full p-6 lg:p-12 overflow-y-auto custom-scrollbar">
            <div className="max-w-4xl mx-auto">
              <div className="shrink-0 mb-8 border-b border-slate-100 pb-6 flex justify-between items-end">
                <div>
                  <h1 className="text-2xl md:text-3xl font-semibold tracking-tight text-slate-900 mb-2">
                    Terms & Conditions
                  </h1>
                  <p className="text-sm text-slate-500 leading-relaxed">
                    Please read these Terms carefully before using our service.
                  </p>
                </div>
                <div className="text-xs font-semibold text-slate-400 bg-slate-50 px-3 py-1 border border-slate-200">
                  Last Updated: August 2026
                </div>
              </div>

              <div className="space-y-8 text-sm text-slate-600 leading-relaxed">
                <div className="p-5 bg-red-50 border border-red-100 border-l-4 border-l-red-500">
                  <h2 className="text-sm font-bold text-red-800 mb-1 uppercase tracking-widest">
                    Not Legal Advice
                  </h2>
                  <p className="text-red-900">
                    The software, templates, and documents provided by
                    Draftonaut do not constitute legal advice. We are a
                    technology company, not a law firm. We strongly recommend
                    having any generated document reviewed by a qualified legal
                    professional before execution.
                  </p>
                </div>

                <section>
                  <h2 className="text-lg font-semibold text-slate-900 mb-3 border-b border-slate-50 pb-2">
                    1. Acceptance of Terms
                  </h2>
                  <p>
                    By accessing or using our SaaS platform, you agree to be
                    bound by these Terms. If you disagree with any part of the
                    terms, you may not access the service.
                  </p>
                </section>

                <section>
                  <h2 className="text-lg font-semibold text-slate-900 mb-3 border-b border-slate-50 pb-2">
                    2. Subscriptions and Payments
                  </h2>
                  <p>
                    Some parts of the Service are billed on a subscription or
                    pay-per-document basis. You will be billed in advance on a
                    recurring and periodic basis. Payment gateway processing is
                    handled securely by our third-party providers.
                  </p>
                </section>

                <section>
                  <h2 className="text-lg font-semibold text-slate-900 mb-3 border-b border-slate-50 pb-2">
                    3. User Responsibilities
                  </h2>
                  <p>
                    You are responsible for the accuracy of the data you input
                    (including OCR-extracted data, which must be verified by
                    you). We are not liable for legal disputes arising from
                    incorrectly generated names, numbers, or dates.
                  </p>
                </section>

                <section>
                  <h2 className="text-lg font-semibold text-slate-900 mb-3 border-b border-slate-50 pb-2">
                    4. Limitation of Liability
                  </h2>
                  <p>
                    In no event shall Draftonaut, nor its directors, employees,
                    or agents, be liable for any indirect, incidental, special,
                    consequential or punitive damages, including without
                    limitation, loss of profits, data, use, goodwill, or other
                    intangible losses, resulting from your use of the generated
                    documents.
                  </p>
                </section>
              </div>
            </div>
          </div>
        </div>
      </main>

      <style jsx="true">{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 6px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: #f8fafc;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background-color: #cbd5e1;
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background-color: #8d81f2;
        }
      `}</style>
    </div>
  );
}
