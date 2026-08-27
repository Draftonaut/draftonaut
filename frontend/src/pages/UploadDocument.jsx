import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import logo from "../assets/logoblue.png"; // Adjust path if needed

function UploadDocument() {
  const navigate = useNavigate();
  const [file, setFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [dragActive, setDragActive] = useState(false);

  // Cleanup object URLs to prevent memory leaks
  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const handleSelectedFile = (selectedFile) => {
    if (!selectedFile) return;

    // Add safety check for huge files (15MB limit)
    if (selectedFile.size > 15 * 1024 * 1024) {
      alert(
        "This file is too large for the AI to process. Please compress it to under 15MB.",
      );
      return;
    }

    // INSTANTLY WIPE OLD HISTORY FROM BROWSER MEMORY
    localStorage.removeItem("extractedHistory");

    setFile(selectedFile);

    if (previewUrl) URL.revokeObjectURL(previewUrl);

    if (
      selectedFile.type === "application/pdf" ||
      selectedFile.type.startsWith("image/")
    ) {
      setPreviewUrl(URL.createObjectURL(selectedFile));
    } else {
      setPreviewUrl("");
    }
  };

  const handleFileChange = (e) => {
    e.stopPropagation(); // FIX: Prevents the click from bubbling up
    const selectedFile = e.target.files[0];
    handleSelectedFile(selectedFile);
  };

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleSelectedFile(e.dataTransfer.files[0]);
    }
  };

  const clearFile = (e) => {
    e.stopPropagation(); // FIX: Prevents bubbling
    setFile(null);
    setPreviewUrl("");
  };

  const uploadFile = async (e) => {
    e.preventDefault();
    e.stopPropagation(); // FIX: Prevents random screen clicks from triggering the upload

    if (!file) return;

    try {
      setLoading(true);
      const formData = new FormData();
      formData.append("document", file);

      // Send to the Universal AI Router in your backend
      const response = await axios.post(
        "http://localhost:5000/api/extract-scanned-history",
        formData,
        { headers: { "Content-Type": "multipart/form-data" } },
      );

      if (response.data.success) {
        // Save the perfectly extracted history to local storage
        localStorage.setItem("extractedHistory", response.data.history || "");

        // INSTANTLY route the user to the final draft page WITH the new text
        navigate("/generate-agreement", {
          state: { newHistory: response.data.history || "" },
        });
      } else {
        alert(
          "Extraction failed: " + (response.data.message || "Unknown error"),
        );
      }
    } catch (error) {
      console.error("Upload Error:", error);
      if (!error.response) {
        alert(
          "Cannot connect to server. Please make sure your Node backend is running (node server.js).",
        );
      } else {
        const backendError = error.response?.data?.message || "Upload Failed.";
        alert(`Server Error: ${backendError}`);
      }
    } finally {
      setLoading(false);
    }
  };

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
      </nav>

      {/* --- MAIN DASHBOARD AREA --- */}
      <main className="flex-1 min-h-0 p-4 lg:p-8 flex justify-center items-center">
        <div className="w-full max-w-7xl h-full bg-white rounded-none shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-slate-200 overflow-hidden flex flex-col lg:flex-row">
          {/* ======================================= */}
          {/* LEFT SIDE: UPLOAD CONTROLS (40% width)  */}
          {/* ======================================= */}
          <section className="w-full lg:w-[40%] h-full p-6 lg:p-10 flex flex-col border-r border-slate-100 bg-white z-10">
            <div className="shrink-0 mb-8">
              <h1 className="text-2xl font-semibold tracking-tight text-slate-900 mb-2">
                Extract Document History
              </h1>
              <p className="text-sm text-slate-500 leading-relaxed">
                Upload your legal agreement, scanned PDF, or form photo. Our AI
                will securely process it and perfectly extract the history.
              </p>
            </div>

            <div className="flex-1 min-h-0 flex flex-col justify-center">
              {!file ? (
                <div
                  onDragEnter={handleDrag}
                  onDragLeave={handleDrag}
                  onDragOver={handleDrag}
                  onDrop={handleDrop}
                  className={`
                    relative w-full rounded-none border-2 border-dashed flex flex-col items-center justify-center p-8 transition-all duration-300 ease-out
                    ${
                      dragActive
                        ? "border-indigo-500 bg-indigo-50/50 scale-[1.02]"
                        : "border-slate-300 hover:border-indigo-400 bg-slate-50 hover:bg-slate-50/80"
                    }
                  `}
                >
                  <div className="w-14 h-14 bg-white rounded-none shadow-sm border border-slate-200 flex items-center justify-center mb-4 text-indigo-500">
                    <svg
                      className="w-6 h-6"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      strokeWidth="2"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"
                      />
                    </svg>
                  </div>
                  <p className="text-sm font-medium text-slate-700 mb-1">
                    Drag and drop your file here
                  </p>
                  <p className="text-xs text-slate-500 mb-6">
                    Supports PDF, DOCX, JPG, PNG up to 15MB
                  </p>

                  {/* NOTE: Keep the label strict to the button so it doesn't wrap the whole screen */}
                  <div className="flex justify-center">
                    <label
                      className="cursor-pointer bg-white px-5 py-2.5 rounded-none border border-slate-200 shadow-sm text-sm font-medium text-slate-700 hover:bg-slate-50 hover:border-slate-300 transition-all"
                      onClick={(e) => e.stopPropagation()}
                    >
                      Browse Files
                      <input
                        type="file"
                        accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
                        onChange={handleFileChange}
                        className="hidden"
                      />
                    </label>
                  </div>
                </div>
              ) : (
                <div className="w-full bg-slate-50 border border-slate-200 rounded-none p-5 fade-in flex flex-col justify-center">
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 shrink-0 bg-white rounded-none shadow-sm border border-slate-200 flex items-center justify-center text-indigo-600">
                      <svg
                        className="w-6 h-6"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth="2"
                          d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                        />
                      </svg>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-slate-900 truncate">
                        {file.name}
                      </p>
                      <p className="text-xs text-slate-500 mt-0.5">
                        {(file.size / 1024 / 1024).toFixed(2)} MB • Ready to
                        process
                      </p>
                    </div>
                  </div>

                  <div className="mt-6 flex gap-3">
                    <button
                      onClick={clearFile}
                      className="flex-1 px-4 py-2 bg-white border border-slate-200 rounded-none text-sm font-medium text-slate-600 hover:bg-slate-50 transition-colors"
                    >
                      Replace File
                    </button>
                  </div>
                </div>
              )}
            </div>

            <div className="shrink-0 mt-8 pt-6 border-t border-slate-100">
              <button
                onClick={uploadFile}
                disabled={loading || !file}
                className={`
                  relative w-full h-12 rounded-none text-sm font-semibold transition-all duration-200 flex justify-center items-center overflow-hidden
                  ${
                    loading || !file
                      ? "bg-slate-100 text-slate-400 cursor-not-allowed"
                      : "bg-[#0269FF] text-white hover:bg-[#0269FF] shadow-lg shadow-slate-900/20 hover:-translate-y-0.5"
                  }
                `}
              >
                {loading ? (
                  <div className="flex items-center gap-2">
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
                    Extracting Perfect History...
                  </div>
                ) : (
                  "Extract History & Generate Draft"
                )}
              </button>
            </div>
          </section>

          {/* ======================================= */}
          {/* RIGHT SIDE: DOCUMENT PREVIEW (60%)      */}
          {/* ======================================= */}
          <section className="w-full lg:w-[60%] h-[40vh] lg:h-full bg-slate-50 relative flex flex-col">
            {!file && (
              <div className="absolute inset-0 flex flex-col items-center justify-center text-slate-400">
                <div className="w-24 h-24 mb-4 rounded-full bg-white shadow-sm border border-slate-100 flex items-center justify-center">
                  <svg
                    className="w-10 h-10 text-slate-200"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="1"
                      d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                    />
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="1"
                      d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
                    />
                  </svg>
                </div>
                <p className="text-sm font-medium text-slate-400">
                  Document preview will appear here
                </p>
              </div>
            )}

            {file?.type === "application/pdf" && (
              <iframe
                src={`${previewUrl}#toolbar=0`}
                title="PDF Preview"
                className="w-full h-full fade-in border-none bg-transparent p-4 lg:p-8"
              />
            )}

            {file?.type?.startsWith("image/") && (
              <div className="w-full h-full p-4 lg:p-12 flex items-center justify-center fade-in">
                <img
                  src={previewUrl}
                  alt="Document Preview"
                  className="max-w-full max-h-full rounded-none shadow-sm border border-slate-200 object-contain bg-white"
                />
              </div>
            )}

            {(file?.name?.endsWith(".doc") ||
              file?.name?.endsWith(".docx")) && (
              <div className="absolute inset-0 flex flex-col items-center justify-center fade-in bg-slate-50">
                <div className="w-20 h-20 mb-4 bg-white rounded-none shadow-sm border border-slate-200 flex items-center justify-center text-blue-500">
                  <span className="text-3xl font-bold font-serif">W</span>
                </div>
                <p className="font-semibold text-slate-900 text-lg">
                  {file.name}
                </p>
                <p className="mt-1 text-sm text-slate-500">
                  Ready for extraction
                </p>
              </div>
            )}
          </section>
        </div>
      </main>

      <style
        dangerouslySetInnerHTML={{
          __html: `
        .fade-in {
          animation: slideUpFade 0.4s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }
        @keyframes slideUpFade {
          from { opacity: 0; transform: translateY(12px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `,
        }}
      />
    </div>
  );
}

export default UploadDocument;
