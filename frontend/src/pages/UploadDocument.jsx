import { useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

import bgImage from "../assets/pcbg.png";
import logo from "../assets/logo.png";
import { buildRishiVohraPreviewDocument } from "../templates/RishiVohraAgreementTemplate";

function UploadDocument() {
  const navigate = useNavigate();
  const fileInputRef = useRef(null);

  const [isExtracting, setIsExtracting] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [activeFileName, setActiveFileName] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  // =========================================================================
  // ORIGINAL CUSTOM GRADIENT STYLE
  // =========================================================================
  const gradientStyle = {
    backgroundColor: "#8D81F2",
    backgroundImage:
      "linear-gradient(311deg, rgba(141, 129, 242, 1) 0%, rgba(255, 255, 255, 1) 100%)",
  };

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

    if (currentFlow === "SaleDeed") {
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
          @import url('https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@300;400;500;600;700&family=Inter:wght@400;500;600&family=Poppins:wght@300;400;500;600&display=swap');

          .font-futura { font-family: "Futura PT", system-ui, -apple-system, sans-serif; }
          .font-ui { font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif; }
          .font-poppins { font-family: 'Poppins', sans-serif; }
          .font-pp-agrandir { font-family: 'PP Agrandir', "Futura PT", system-ui, sans-serif; }

          @keyframes clipReveal {
            0% { clip-path: polygon(0 0, 0 0, 0 100%, 0 100%); }
            100% { clip-path: polygon(0 0, 100% 0, 100% 100%, 0 100%); }
          }
          .clip-type { display: block; clip-path: polygon(0 0, 0 0, 0 100%, 0 100%); white-space: normal; }
          .type-1 { animation: clipReveal 0.6s cubic-bezier(0.16, 1, 0.3, 1) 0.2s forwards; white-space: nowrap; }
          .type-2 { animation: clipReveal 0.6s cubic-bezier(0.16, 1, 0.3, 1) 0.5s forwards; white-space: nowrap; }
          .type-3 { animation: clipReveal 0.6s cubic-bezier(0.16, 1, 0.3, 1) 0.8s forwards; white-space: nowrap; }
          .type-4 { animation: clipReveal 0.6s cubic-bezier(0.16, 1, 0.3, 1) 1.1s forwards; }

          @keyframes indeterminate {
            0% { transform: translateX(-100%); }
            100% { transform: translateX(300%); }
          }
          .animate-progress {
            animation: indeterminate 1.4s cubic-bezier(0.4, 0, 0.2, 1) infinite;
          }
        `}
      </style>

      <div className="fixed inset-0 w-full overflow-hidden font-futura flex bg-slate-50">
        {/* ================= LEFT SIDE: EXACT ORIGINAL HERO ================= */}
        <div
          className="absolute inset-0 z-0 hidden lg:block"
          style={{
            backgroundImage: `url(${bgImage})`,
            backgroundSize: "cover",
            backgroundPosition: "center",
            backgroundRepeat: "no-repeat",
          }}
        />

        <div className="hidden lg:flex absolute left-0 top-0 h-full w-1/2 z-10 flex-col justify-center px-16 xl:px-24">
          <img
            src={logo}
            alt="Logo"
            className="absolute top-12 left-22 h-14 object-contain cursor-pointer"
            onClick={() => navigate("/")}
          />
          <div className="flex flex-col items-start text-[#0169fe] text-[3rem] sm:text-[3.5rem] md:text-[6rem] lg:text-[7.5rem] xl:text-[7.5rem] leading-[0.85] tracking-normal font-barlow-condensed font-light uppercase">
            <span className="clip-type type-1">DRAFT</span>
            <span className="clip-type type-2">IN</span>
            <span className="clip-type type-3">SECONDS</span>
          </div>
          <p className="font-poppins text-[0.75rem] md:text-[1.1rem] lg:text-[1.1rem] leading-snug font-light mt-4 md:mt-5 clip-type type-4 text-[#0169fe] opacity-90 tracking-wide max-w-sm md:max-w-md lg:max-w-lg whitespace-normal drop-shadow-sm">
            Say goodbye to manual paperwork. Upload previous documents to
            instantly extract and generate flawless history.
          </p>
        </div>

        {/* ================= RIGHT SIDE: FULL-WIDTH WORKSPACE ================= */}
        <div className="absolute right-0 top-0 h-full w-full lg:w-1/2 z-20 flex flex-col bg-white lg:border-l lg:border-slate-200/80 font-ui antialiased">
          {/* Mobile Header */}
          <div
            className="w-full flex justify-center lg:hidden py-2 shadow-sm shrink-0"
            style={gradientStyle}
          >
            <img
              src={logo}
              alt="Logo"
              className="h-12 object-contain brightness-0 invert cursor-pointer"
              onClick={() => navigate("/")}
            />
          </div>

          {/* Top Header Section */}
          <div className="px-6 sm:px-10 lg:px-12 xl:px-16 pt-8 lg:pt-12 pb-6 border-b border-slate-100 shrink-0">
            <div className="flex items-center gap-2 text-xs font-medium text-slate-400 mb-2.5">
              <span className="text-slate-900">Property History</span>
              <span>/</span>
              <span>Optional</span>
            </div>
            <h1 className="font-pp-agrandir text-2xl sm:text-[2rem] font-medium text-slate-950 tracking-tight leading-tight">
              Extract chain of title
            </h1>
            <p className="text-sm text-slate-500 mt-1.5 leading-relaxed max-w-xl">
              Upload the previous Sale Deed or Agreement for Sale. We will
              extract the ownership recitals and insert them into your draft.
            </p>
          </div>

          {/* Main Workspace Area */}
          <div className="flex-1 flex flex-col px-6 sm:px-10 lg:px-12 xl:px-16 py-8 overflow-y-auto">
            <div
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              className={`relative flex-1 min-h-70 max-h-105 flex flex-col items-center justify-center rounded-xl border border-dashed transition-all duration-150 ${
                isDragging
                  ? "border-[#8D81F2] bg-[#8D81F2]/4 ring-4 ring-[#8D81F2]/10"
                  : errorMessage
                    ? "border-red-300 bg-red-50/30"
                    : "border-slate-300 bg-slate-50/60 hover:border-slate-400 hover:bg-slate-50"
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
                  className="w-full h-full flex flex-col items-center justify-center p-8 text-center cursor-pointer select-none"
                >
                  <div
                    className={`w-12 h-12 rounded-xl flex items-center justify-center mb-4 border transition-colors ${
                      isDragging
                        ? "bg-[#8D81F2] border-[#8D81F2] text-white"
                        : "bg-white border-slate-200 text-slate-700 shadow-xs"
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

                  <p className="text-base font-medium text-slate-900">
                    {isDragging ? (
                      "Drop file to start extraction"
                    ) : (
                      <>
                        <span className="text-[#0169fe] hover:underline">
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
                      className="w-5 h-5 text-[#8D81F2] animate-pulse"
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

                  <p className="text-sm font-medium text-slate-900 truncate max-w-xs">
                    {activeFileName || "Analyzing document..."}
                  </p>
                  <p className="text-xs text-slate-500 mt-1">
                    Extracting historical recitals &amp; ownership chain
                  </p>

                  <div className="w-full max-w-65 h-1 bg-slate-200 rounded-full overflow-hidden mt-5">
                    <div className="w-1/3 h-full bg-[#8D81F2] rounded-full animate-progress" />
                  </div>
                </div>
              )}
            </div>

            {/* Inline Error */}
            {errorMessage && (
              <div className="mt-4 flex items-start gap-2.5 text-xs text-red-600 bg-red-50 border border-red-200/80 rounded-lg px-4 py-3">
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
          <div className="px-6 sm:px-10 lg:px-12 xl:px-16 py-5 border-t border-slate-100 bg-white flex items-center justify-between gap-4 shrink-0">
            <button
              type="button"
              onClick={() => navigate(-1)}
              disabled={isExtracting}
              className="font-poppins px-5 py-2.5 text-sm font-medium text-slate-600 bg-[#f8f9fb] border border-slate-200 hover:bg-slate-100 rounded-lg transition-colors disabled:opacity-50"
            >
              ← Back
            </button>

            <button
              type="button"
              onClick={handleSkip}
              style={gradientStyle}
              disabled={isExtracting}
              className="font-pp-agrandir inline-flex items-center gap-2 px-7 py-3 text-sm font-medium text-white shadow-lg hover:shadow-xl hover:shadow-[#8D81F2]/20 hover:opacity-95 active:scale-[0.98] rounded-lg transition-all uppercase tracking-wide disabled:opacity-50"
            >
              SKIP THIS STEP
              <svg
                className="w-4 h-4"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                strokeWidth="2"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M14 5l7 7m0 0l-7 7m7-7H3"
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
