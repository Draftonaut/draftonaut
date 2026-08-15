import { useNavigate } from "react-router-dom";
import logo from "../assets/logoblue.png";

export default function PrivacyPolicy() {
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
                    Privacy Policy
                  </h1>
                  <p className="text-sm text-slate-500 leading-relaxed">
                    How Draftonaut collects, uses, and protects your
                    information.
                  </p>
                </div>
                <div className="text-xs font-semibold text-slate-400 bg-slate-50 px-3 py-1 border border-slate-200">
                  Last Updated: August 2026
                </div>
              </div>

              <div className="space-y-8 text-sm text-slate-600 leading-relaxed">
                <section>
                  <h2 className="text-lg font-semibold text-slate-900 mb-3 border-b border-slate-50 pb-2">
                    1. Information We Collect
                  </h2>
                  <p className="mb-2">
                    <strong>Account Information:</strong> When you register, we
                    collect your email address and authentication data securely
                    via Firebase Auth.
                  </p>
                  <p>
                    <strong>Document Data & AI Processing:</strong> When using
                    our AI PAN Scanner or entering details into our forms, the
                    data is processed to generate your documents. PAN card
                    images uploaded for OCR extraction are processed securely
                    via our API and are{" "}
                    <strong className="text-slate-800">
                      not stored permanently
                    </strong>{" "}
                    on our servers after extraction.
                  </p>
                </section>

                <section>
                  <h2 className="text-lg font-semibold text-slate-900 mb-3 border-b border-slate-50 pb-2">
                    2. Local Storage
                  </h2>
                  <p>
                    To ensure maximum privacy, the documents you generate
                    (Drafts, MOUs, Agreements) are saved primarily in your
                    browser's{" "}
                    <strong className="text-slate-800">Local Storage</strong>.
                    If you clear your browser cache, your generated documents
                    may be deleted unless explicitly saved to your cloud
                    profile.
                  </p>
                </section>

                <section>
                  <h2 className="text-lg font-semibold text-slate-900 mb-3 border-b border-slate-50 pb-2">
                    3. How We Use Your Information
                  </h2>
                  <ul className="list-disc pl-5 space-y-1">
                    <li>
                      To provide and maintain the SaaS agreement generation
                      service.
                    </li>
                    <li>
                      To process your secure payments through authorized payment
                      gateways.
                    </li>
                    <li>
                      To improve our AI OCR models (anonymized data only,
                      subject to user consent).
                    </li>
                  </ul>
                </section>

                <section>
                  <h2 className="text-lg font-semibold text-slate-900 mb-3 border-b border-slate-50 pb-2">
                    4. Data Security
                  </h2>
                  <p>
                    We use industry-standard encryption to protect your personal
                    and financial data. However, no internet transmission is
                    100% secure. You are responsible for keeping your account
                    credentials confidential.
                  </p>
                </section>

                <section>
                  <h2 className="text-lg font-semibold text-slate-900 mb-3 border-b border-slate-50 pb-2">
                    5. Contact
                  </h2>
                  <p>
                    If you have questions about this privacy policy, please
                    contact us at{" "}
                    <strong className="text-slate-800">
                      draftonautai@gmail.com
                    </strong>
                    .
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
