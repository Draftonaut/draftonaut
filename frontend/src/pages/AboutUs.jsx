import { useNavigate } from "react-router-dom";
import logo from "../assets/logoblue.png";

export default function AboutUs() {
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
              <div className="shrink-0 mb-8 border-b border-slate-100 pb-6">
                <h1 className="text-2xl md:text-3xl font-semibold tracking-tight text-slate-900 mb-2">
                  About Us
                </h1>
                <p className="text-sm text-slate-500 leading-relaxed">
                  Welcome to{" "}
                  <strong className="text-[#8D81F2]">Draftonaut</strong>, the
                  premier AI-powered SaaS platform designed to revolutionize the
                  way professionals and individuals draft legal agreements.
                </p>
              </div>

              <div className="space-y-8 text-sm text-slate-600 leading-relaxed">
                <section>
                  <h2 className="text-lg font-semibold text-slate-900 mb-3">
                    Our Mission
                  </h2>
                  <p>
                    Our mission is to democratize access to high-quality,
                    legally sound documentation. We believe that drafting
                    complex agreements like Memorandums of Understanding (MOUs),
                    Leave & License Agreements, and Wills shouldn't be a
                    tedious, error-prone process. By leveraging cutting-edge
                    Artificial Intelligence and OCR technology, we empower our
                    users to generate precise, formatted, and ready-to-print
                    legal documents in minutes.
                  </p>
                </section>

                <section>
                  <h2 className="text-lg font-semibold text-slate-900 mb-4">
                    Why Choose Us?
                  </h2>
                  <ul className="space-y-4">
                    <li className="flex items-start gap-3 bg-slate-50 p-4 border border-slate-100 rounded-none">
                      <span className="text-[#8D81F2] font-bold mt-0.5">✓</span>
                      <span>
                        <strong className="text-slate-800">
                          AI-Powered Accuracy:
                        </strong>{" "}
                        Our intelligent OCR scanners extract data directly from
                        PAN cards and IDs to eliminate manual typos.
                      </span>
                    </li>
                    <li className="flex items-start gap-3 bg-slate-50 p-4 border border-slate-100 rounded-none">
                      <span className="text-[#8D81F2] font-bold mt-0.5">✓</span>
                      <span>
                        <strong className="text-slate-800">
                          Bank-Grade Security:
                        </strong>{" "}
                        We prioritize your privacy. Generated documents are
                        processed securely and stored locally on your device.
                      </span>
                    </li>
                    <li className="flex items-start gap-3 bg-slate-50 p-4 border border-slate-100 rounded-none">
                      <span className="text-[#8D81F2] font-bold mt-0.5">✓</span>
                      <span>
                        <strong className="text-slate-800">
                          Print-Ready Formatting:
                        </strong>{" "}
                        Every document perfectly adheres to standard legal
                        formatting, complete with signature blocks and dynamic
                        grammar engines.
                      </span>
                    </li>
                  </ul>
                </section>

                <p className="pt-8 text-xs text-slate-400 font-medium uppercase tracking-wider text-center">
                  *Draftonaut provides software tools and templates. We are not
                  a law firm.
                </p>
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
