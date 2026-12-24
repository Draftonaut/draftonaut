import { useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

import bgImage from "../assets/pcbg.png";
import whiteLogo from "../assets/wlogo.png";
import { buildRishiVohraPreviewDocument } from "../templates/RishiVohraAgreementTemplate";
import { generateReleaseDeedHTML } from "../templates/releaseDeedTemplate";

function UploadDocument() {
  const navigate = useNavigate();
  const fileInputRef = useRef(null);

  const [isExtracting, setIsExtracting] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [activeFileName, setActiveFileName] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  // =========================================================================
  // ROUTING LOGIC
  // =========================================================================
  const proceedToNextPage = (historyText = "") => {
    const currentFlow = localStorage.getItem("currentFlow");
    const selectedDocs = JSON.parse(
      localStorage.getItem("selectedDocuments") || "[]",
    );
    const savedFormat = localStorage.getItem("agreementFormat");

    const isRishiVohra =
      savedFormat === "rishi-vohra" ||
      selectedDocs.includes("Rishi Vohra Agreement for Sale") ||
      selectedDocs.includes("Rishi Rohra Agreement for Sale");

    if (currentFlow === "ReleaseDeed") {
      const releaseDeedData = JSON.parse(
        localStorage.getItem("releaseDeedForm") || "{}",
      );
      localStorage.setItem("ownershipHistory", historyText || "");
      localStorage.removeItem("agreementFormat");

      const releaseDeedHtml = generateReleaseDeedHTML(
        releaseDeedData,
        historyText,
      );
      localStorage.setItem(
        "generatedDocuments",
        JSON.stringify([{ title: "Release Deed", html: releaseDeedHtml }]),
      );

      navigate("/document-preview");
    } else if (currentFlow === "SaleDeed") {
      navigate("/sale-deed-preview", { state: { newHistory: historyText } });
    } else if (isRishiVohra) {
      const formData = JSON.parse(
        localStorage.getItem("agreementForm") || "{}",
      );
      localStorage.setItem("ownershipHistory", historyText || "");

      const previewDoc = buildRishiVohraPreviewDocument(formData, historyText);
      localStorage.setItem("generatedDocuments", JSON.stringify([previewDoc]));
      localStorage.setItem("agreementFormat", "rishi-vohra");

      navigate("/document-preview");
    } else {
      navigate("/generate-agreement", { state: { newHistory: historyText } });
    }
  };

  // =========================================================================
  // UPLOAD HANDLER (PDF, DOC, DOCX ONLY)
  // =========================================================================
  const processFile = async (file) => {
    if (!file) return;
    setErrorMessage("");

    const allowedExtensions = [".pdf", ".doc", ".docx"];
    const fileName = file.name.toLowerCase();
    const isValidFile = allowedExtensions.some((ext) => fileName.endsWith(ext));

    if (!isValidFile) {
      setErrorMessage(
        "Unsupported file format. Please upload a PDF, DOC, or DOCX document.",
      );
      if (fileInputRef.current) fileInputRef.current.value = "";
      return;
    }

    setActiveFileName(file.name);
    setIsExtracting(true);

    const formData = new FormData();
    formData.append("document", file);

    try {
      const response = await axios.post(
        "https://draftonaut.onrender.com/api/extract-scanned-history",
        formData,
        { headers: { "Content-Type": "multipart/form-data" } },
      );

      if (response.data.success) {
        const extractedText = response.data.history || "";
        localStorage.setItem(
          "extractedHistory",
          JSON.stringify([extractedText]),
        );
        proceedToNextPage(extractedText);
      } else {
        setErrorMessage(
          response.data.message || "Could not extract history from this file.",
        );
      }
    } catch (error) {
      console.error("Error uploading document:", error);
      setErrorMessage(
        error.response?.data?.message ||
          "Failed to process document. Please verify the file and try again.",
      );
    } finally {
      setIsExtracting(false);
      setActiveFileName("");
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const handleFileUpload = (event) => {
    const file = event.target.files?.[0];
    processFile(file);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    if (!isExtracting) setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    if (isExtracting) return;
    const file = e.dataTransfer.files?.[0];
    processFile(file);
  };

  const handleSkip = () => {
    localStorage.removeItem("extractedHistory");
    proceedToNextPage("");
  };

  return (
    <>
      <style>
        {`
          @import url('https://fonts.googleapis.com/css2?family=Questrial&display=swap');

          .font-questrial {
            font-family: "Questrial", system-ui, -apple-system, sans-serif;
            font-weight: 400;
          }
          * {
            -webkit-font-smoothing: antialiased;
            -moz-osx-font-smoothing: grayscale;
          }
          .custom-slim-scroll::-webkit-scrollbar { width: 5px; }
          .custom-slim-scroll::-webkit-scrollbar-track { background: transparent; }
          .custom-slim-scroll::-webkit-scrollbar-thumb { background-color: rgba(148, 163, 184, 0.45); border-radius: 9999px; }

          @keyframes fadeSlideUp {
            from { opacity: 0; transform: translateY(10px); }
            to { opacity: 1; transform: translateY(0); }
          }
          .animate-enter {
            animation: fadeSlideUp 0.4s cubic-bezier(0.16, 1, 0.3, 1) both;
          }

          @keyframes indeterminate {
            0% { transform: translateX(-100%); }
            100% { transform: translateX(300%); }
          }
          .animate-progress {
            animation: indeterminate 1.4s cubic-bezier(0.4, 0, 0.2, 1) infinite;
          }

          .btn-premium {
            position: relative;
            overflow: hidden;
            background: linear-gradient(180deg, #162238 0%, #0b1221 100%);
            box-shadow:
              inset 0 1px 0 rgba(255, 255, 255, 0.14),
              0 1px 2px rgba(0, 0, 0, 0.18),
              0 6px 16px -4px rgba(11, 18, 33, 0.28);
            transition: transform 0.2s cubic-bezier(0.16, 1, 0.3, 1),
                        box-shadow 0.25s cubic-bezier(0.16, 1, 0.3, 1),
                        background 0.25s ease;
          }
          .btn-premium::after {
            content: "";
            position: absolute;
            inset: 0;
            background: linear-gradient(
              110deg,
              transparent 25%,
              rgba(255, 255, 255, 0.12) 50%,
              transparent 75%
            );
            transform: translateX(-120%);
            transition: transform 0.65s cubic-bezier(0.16, 1, 0.3, 1);
          }
          .btn-premium:hover:not(:disabled) {
            background: linear-gradient(180deg, #1d2d4a 0%, #0f1a2e 100%);
            box-shadow:
              inset 0 1px 0 rgba(255, 255, 255, 0.18),
              0 10px 22px -6px rgba(11, 18, 33, 0.42);
            transform: translateY(-1px);
          }
          .btn-premium:hover:not(:disabled)::after {
            transform: translateX(120%);
          }
          .btn-premium:active:not(:disabled) {
            transform: translateY(0) scale(0.98);
          }
        `}
      </style>

      <div className="fixed inset-0 w-full h-dvh overflow-hidden font-questrial flex bg-black">
        {/* Background Image */}
        <div
          className="absolute inset-0 z-0"
          style={{
            backgroundImage: `url(${bgImage})`,
            backgroundSize: "cover",
            backgroundPosition: "center",
            backgroundRepeat: "no-repeat",
          }}
        />
        <div
          className="absolute inset-0 z-0 pointer-events-none"
          style={{
            background:
              "radial-gradient(circle at 25% 40%, rgba(255,255,255,0.02) 0%, rgba(0,0,0,0.32) 100%)",
          }}
        />

        {/* ================= LEFT SIDE: DESKTOP RAIL ================= */}
        <aside className="hidden lg:flex relative z-10 w-[38%] xl:w-[40%] h-full flex-col justify-between px-10 xl:px-14 py-7">
          <div className="animate-enter">
            <button
              type="button"
              onClick={() => navigate("/")}
              title="Back to Dashboard"
              className="cursor-pointer hover:opacity-85 transition-opacity"
            >
              <img
                src={whiteLogo}
                alt="Draftonaut"
                className="h-11 xl:h-12 w-auto max-w-50 object-contain object-left select-none"
              />
            </button>
          </div>

          <div
            className="my-auto space-y-5 animate-enter"
            style={{ animationDelay: "0.08s" }}
          >
            <h1 className="text-white text-4xl xl:text-[3.35rem] leading-[1.06] tracking-tight drop-shadow-[0_4px_24px_rgba(0,0,0,0.28)]">
              Draft in Seconds.
              <br />
              Preserve Title Chain.
            </h1>
            <p className="text-white/75 text-sm xl:text-[15px] leading-relaxed max-w-md">
              Upload previous Sale Deeds or Agreements for Sale to extract
              historical ownership recitals automatically before preview.
            </p>

            <div className="bg-white/[0.07] border border-white/12 rounded-2xl p-4 max-w-md space-y-2 text-xs text-white/80">
              <div className="flex items-center justify-between">
                <span className="uppercase tracking-widest text-[10px] text-white/50">
                  Step 2 of 2
                </span>
                <span className="text-sky-200">Optional OCR</span>
              </div>
              <p className="leading-relaxed">
                Supported formats: PDF, DOC, and DOCX. You can skip this step at
                any time to generate without prior history.
              </p>
            </div>
          </div>

          <div>
            <button
              type="button"
              onClick={() => navigate("/all-documents")}
              className="group inline-flex items-center gap-2 text-xs text-white/85 hover:text-white bg-white/8 hover:bg-white/16 border border-white/15 px-4 py-2 rounded-xl transition-all cursor-pointer"
            >
              <svg
                className="w-3.5 h-3.5 transition-transform duration-200 group-hover:-translate-x-0.5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                strokeWidth="2"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M19 12H5M11 6l-6 6 6 6"
                />
              </svg>
              <span>Change Templates</span>
            </button>
          </div>
        </aside>

        {/* ================= RIGHT SIDE: UPLOAD WORKSPACE ================= */}
        <div className="relative z-20 w-full lg:w-[62%] xl:w-[60%] h-full flex flex-col bg-white lg:rounded-l-2xl shadow-2xl overflow-hidden">
          {/* Mobile Header */}
          <div className="lg:hidden w-full bg-[#061229] px-4 py-3 flex items-center justify-between shrink-0">
            <button
              type="button"
              onClick={() => navigate("/")}
              className="cursor-pointer"
            >
              <img
                src={whiteLogo}
                alt="Draftonaut"
                className="h-8 w-auto object-contain object-left"
              />
            </button>
            <button
              type="button"
              onClick={() => navigate("/all-documents")}
              className="text-xs text-white/90 bg-white/10 hover:bg-white/20 px-3 py-1.5 rounded-lg transition-colors cursor-pointer"
            >
              Templates
            </button>
          </div>

          {/* Top Header Section */}
          <div className="px-5 sm:px-9 lg:px-12 pt-6 lg:pt-10 pb-5 border-b border-slate-100 shrink-0 animate-enter">
            <div className="flex items-center gap-2 text-[11px] uppercase tracking-wider text-slate-400 mb-2">
              <span className="text-[#0F172A]">Property History</span>
              <span>/</span>
              <span>Optional</span>
            </div>
            <h1 className="text-2xl sm:text-[1.85rem] text-[#0F172A] tracking-tight leading-tight">
              Extract chain of title
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 mt-1 leading-relaxed max-w-xl">
              Upload the previous Sale Deed or Agreement for Sale. We will
              extract the ownership recitals and insert them into your draft.
            </p>
          </div>

          {/* Main Workspace Area */}
          <div className="flex-1 flex flex-col px-5 sm:px-9 lg:px-12 py-6 overflow-y-auto custom-slim-scroll">
            <div
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              className={`relative flex-1 min-h-64 max-h-105 flex flex-col items-center justify-center rounded-2xl border border-dashed transition-all duration-150 ${
                isDragging
                  ? "border-[#0B1221] bg-slate-100 ring-4 ring-[#0B1221]/10"
                  : errorMessage
                    ? "border-red-300 bg-red-50/40"
                    : "border-slate-300 bg-slate-50/70 hover:border-slate-400 hover:bg-slate-50"
              }`}
            >
              <input
                type="file"
                accept=".pdf, .doc, .docx, application/pdf, application/msword, application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                onChange={handleFileUpload}
                className="hidden"
                id="history-file-input"
                ref={fileInputRef}
                disabled={isExtracting}
              />

              {!isExtracting ? (
                <label
                  htmlFor="history-file-input"
                  className="w-full h-full flex flex-col items-center justify-center p-7 sm:p-10 text-center cursor-pointer select-none"
                >
                  <div
                    className={`w-12 h-12 rounded-xl flex items-center justify-center mb-4 border transition-colors ${
                      isDragging
                        ? "bg-[#0B1221] border-[#0B1221] text-white"
                        : "bg-white border-slate-200 text-[#0B1221] shadow-xs"
                    }`}
                  >
                    <svg
                      className="w-5 h-5"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                      strokeWidth="1.75"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5"
                      />
                    </svg>
                  </div>

                  <p className="text-sm sm:text-base text-[#0F172A]">
                    {isDragging ? (
                      "Drop file to start extraction"
                    ) : (
                      <>
                        <span className="text-[#0B1221] underline underline-offset-2">
                          Click to upload
                        </span>{" "}
                        or drag and drop
                      </>
                    )}
                  </p>
                  <p className="text-xs text-slate-500 mt-1.5">
                    PDF, DOC, or DOCX only
                  </p>
                </label>
              ) : (
                <div className="p-8 flex flex-col items-center justify-center text-center w-full">
                  <div className="w-11 h-11 rounded-xl bg-white border border-slate-200 shadow-xs flex items-center justify-center mb-4">
                    <svg
                      className="w-5 h-5 text-[#0B1221] animate-pulse"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                      strokeWidth="1.75"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z"
                      />
                    </svg>
                  </div>

                  <p className="text-sm text-[#0F172A] truncate max-w-xs">
                    {activeFileName || "Analyzing document..."}
                  </p>
                  <p className="text-xs text-slate-500 mt-1">
                    Extracting historical recitals &amp; ownership chain
                  </p>

                  <div className="w-full max-w-64 h-1 bg-slate-200 rounded-full overflow-hidden mt-5">
                    <div className="w-1/3 h-full bg-[#0B1221] rounded-full animate-progress" />
                  </div>
                </div>
              )}
            </div>

            {/* Inline Error */}
            {errorMessage && (
              <div className="mt-4 flex items-start gap-2.5 text-xs text-red-600 bg-red-50 border border-red-200/80 rounded-xl px-4 py-3">
                <svg
                  className="w-4 h-4 shrink-0 mt-0.5"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                  strokeWidth="2"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z"
                  />
                </svg>
                <span>{errorMessage}</span>
              </div>
            )}

            {/* Metadata Row */}
            <div className="mt-4 flex items-center justify-between text-xs text-slate-400">
              <span>Encrypted upload · Processed privately</span>
              <span>DOC / DOCX / PDF</span>
            </div>
          </div>

          {/* Sticky Bottom Action Bar */}
          <div className="px-5 sm:px-9 lg:px-12 py-4 border-t border-slate-200/80 bg-white flex items-center justify-between gap-4 shrink-0">
            <button
              type="button"
              onClick={() => navigate(-1)}
              disabled={isExtracting}
              className="px-5 py-2.5 text-xs sm:text-[13.5px] text-slate-600 bg-slate-50 border border-slate-200 hover:bg-slate-100 rounded-xl transition-colors disabled:opacity-50 cursor-pointer"
            >
              ← Back
            </button>

            <button
              type="button"
              onClick={handleSkip}
              disabled={isExtracting}
              className="btn-premium group inline-flex items-center gap-2 px-6 py-2.5 text-xs sm:text-[13.5px] text-white border border-slate-800/80 rounded-xl transition-all uppercase tracking-wider disabled:opacity-50 cursor-pointer select-none"
            >
              <span className="relative z-10">Skip This Step</span>
              <svg
                className="relative z-10 w-4 h-4 text-white/80 transition-transform duration-300 ease-out group-hover:translate-x-1 group-hover:text-white"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                strokeWidth="1.9"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M5 12h14M13 6l6 6-6 6"
                />
              </svg>
            </button>
          </div>
        </div>
      </div>
    </>
  );
}

export default UploadDocument;
