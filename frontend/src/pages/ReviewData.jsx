import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import logo from "../assets/logoblue.png"; // Adjust path if needed

function ReviewData() {
  const navigate = useNavigate();
  const [historyText, setHistoryText] = useState("");

  // Load the AI extracted data when the page loads
  useEffect(() => {
    const savedData = localStorage.getItem("extractedHistory");
    if (savedData) {
      setHistoryText(savedData);
    } else {
      setHistoryText("No history found. Please upload a document first.");
    }
  }, []);

  const handleCopy = () => {
    navigator.clipboard.writeText(historyText);
    alert("History copied to clipboard!");
  };

  const handleGoBack = () => {
    navigate("/upload");
  };

  return (
    <div className="h-screen w-screen bg-[#F8FAFC] flex flex-col font-sans text-slate-900">
      <nav className="h-16 w-full border-b px-6 flex items-center bg-white shadow-sm justify-between">
        <img
          src={logo}
          alt="Logo"
          className="h-10 cursor-pointer"
          onClick={() => navigate("/")}
        />
        <button
          onClick={handleGoBack}
          className="text-sm font-semibold text-slate-600 hover:text-indigo-600"
        >
          Upload Another
        </button>
      </nav>

      <main className="flex-1 p-8 max-w-5xl mx-auto w-full flex flex-col">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-bold text-slate-800">
            Review Extracted History
          </h1>
          <button
            onClick={handleCopy}
            className="px-6 py-2 bg-indigo-600 text-white rounded font-semibold hover:bg-indigo-700 shadow-sm"
          >
            Copy Text
          </button>
        </div>

        <div className="flex-1 bg-white rounded-lg shadow-sm border border-slate-200 overflow-hidden flex flex-col">
          <div className="bg-slate-50 p-4 border-b border-slate-200">
            <p className="text-sm text-slate-500">
              The AI has extracted the following history directly from your
              document. You can safely edit the text below.
            </p>
          </div>

          <textarea
            className="flex-1 w-full p-6 outline-none resize-none text-slate-700 text-base leading-relaxed"
            value={historyText}
            onChange={(e) => setHistoryText(e.target.value)}
            placeholder="Extracted history will appear here..."
          />
        </div>
      </main>
    </div>
  );
}

export default ReviewData;
