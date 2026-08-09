import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import logo from "../assets/logoblue.png";

function ReviewData() {
  const navigate = useNavigate();

  const pdfText = localStorage.getItem("pdfText") || "";

  const [history, setHistory] = useState("");
  const [loading, setLoading] = useState(false);

  const extractHistory = async () => {
    try {
      setLoading(true);
      const response = await axios.post(
        "https://draftonaut.onrender.com/extract-history",
        {
          pdfText,
        },
      );
      const extractedHistory = response.data.history || "";
      setHistory(extractedHistory);
      localStorage.setItem("ownershipHistory", extractedHistory);
    } catch (error) {
      console.log(error);
      alert("History Extraction Failed");
    } finally {
      setLoading(false);
    }
  };

  const handleContinue = () => {
    if (!history) {
      alert("Please extract ownership history before continuing.");
      return;
    }
    navigate("/generate-agreement");
  };

  return (
    <div
      // Changed to min-h-screen so it can scroll on mobile if the boxes are very tall
      className="min-h-screen w-screen bg-[#F8FAFC] flex flex-col text-slate-900"
      style={{ fontFamily: "'Futura PT', sans-serif" }}
    >
      {/* --- TOP NAVIGATION --- */}
      <nav
        className="shrink-0 h-16 w-full border-b border-slate-200 px-6 flex items-center justify-between z-20 sticky top-0"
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
      </nav>

      {/* --- MAIN DASHBOARD AREA --- */}
      <main className="flex-1 p-4 lg:p-8 flex justify-center items-start lg:items-center">
        {/* Main Card Container */}
        <div className="w-full max-w-7xl min-h-[85vh] lg:h-[85vh] bg-white rounded-none shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-slate-200 flex flex-col">
          {/* Header */}
          <div className="shrink-0 p-6 lg:px-10 lg:pt-8 lg:pb-6 border-b border-slate-100 bg-white">
            <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
              Review Extracted Information
            </h1>
            <p className="text-sm text-slate-500 mt-2">
              Review the extracted text from your document and generate the
              ownership history before continuing.
            </p>
          </div>

          {/* SPLIT AREA */}
          <div className="flex-1 flex flex-col lg:flex-row bg-white overflow-hidden">
            {/* LEFT COLUMN: PDF TEXT */}
            {/* Added min-h-[50vh] for mobile, flex-1 for desktop */}
            <section className="min-h-[50vh] lg:min-h-0 flex-1 flex flex-col border-b lg:border-b-0 lg:border-r border-slate-100 p-6 lg:p-10">
              <h2 className="shrink-0 text-sm font-semibold text-slate-800 uppercase tracking-wider mb-4">
                Extracted PDF Text
              </h2>
              <div className="flex-1 overflow-y-auto custom-scrollbar bg-slate-50 border border-slate-200 p-4 lg:p-6 rounded-none">
                <div className="whitespace-pre-wrap text-sm leading-relaxed text-slate-700">
                  {pdfText || "No text extracted."}
                </div>
              </div>
            </section>

            {/* RIGHT COLUMN: OWNERSHIP HISTORY */}
            {/* Added min-h-[50vh] for mobile, flex-1 for desktop */}
            <section className="min-h-[50vh] lg:min-h-0 flex-1 flex flex-col p-6 lg:p-10 bg-slate-50 relative">
              <h2 className="shrink-0 text-sm font-semibold text-slate-800 uppercase tracking-wider mb-4">
                Ownership History
              </h2>
              <div className="flex-1 overflow-y-auto custom-scrollbar bg-white border border-slate-200 p-4 lg:p-6 rounded-none shadow-sm">
                {history ? (
                  <div className="whitespace-pre-wrap text-sm leading-relaxed text-slate-700 animate-fade-in">
                    {history}
                  </div>
                ) : (
                  <div className="h-full min-h-62.5 flex flex-col items-center justify-center text-slate-400">
                    <div className="w-16 h-16 mb-4 rounded-full bg-slate-50 border border-slate-100 flex items-center justify-center">
                      <svg
                        className="w-8 h-8 text-slate-300"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth="2"
                          d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                        />
                      </svg>
                    </div>
                    <p className="text-sm font-medium">Pending Extraction</p>
                  </div>
                )}
              </div>
            </section>
          </div>

          {/* FOOTER BUTTONS */}
          <div className="shrink-0 p-6 lg:px-10 lg:py-6 bg-white border-t border-slate-100 flex flex-col-reverse sm:flex-row items-center justify-end gap-4 z-10">
            <button
              onClick={extractHistory}
              disabled={loading}
              className="w-full sm:w-auto px-6 py-3 bg-white border border-slate-200 text-sm font-medium text-slate-700 hover:bg-slate-50 hover:border-slate-300 transition-colors rounded-none flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <svg
                    className="animate-spin h-4 w-4 text-slate-400"
                    fill="none"
                    viewBox="0 0 24 24"
                  >
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    ></circle>
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                    ></path>
                  </svg>
                  Processing...
                </>
              ) : (
                "Extract History"
              )}
            </button>
            <button
              onClick={handleContinue}
              className="w-full sm:w-auto px-8 py-3 bg-[#8D81F2] text-white text-sm font-semibold hover:bg-[#7973c2] shadow-lg shadow-slate-900/10 hover:-translate-y-0.5 transition-all duration-200 rounded-none flex items-center justify-center"
            >
              Continue
            </button>
          </div>
        </div>
      </main>

      <style>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 6px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background-color: #cbd5e1;
          border-radius: 0px;
        }
        .animate-fade-in {
          animation: slideUpFade 0.4s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }
        @keyframes slideUpFade {
          from {
            opacity: 0;
            transform: translateY(12px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
      `}</style>
    </div>
  );
}

export default ReviewData;
