import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

// Make sure these paths match your folder structure
import bgImage from "../assets/formbg.webp";
import logo from "../assets/logoblue.png";

function UploadDocument() {
  const navigate = useNavigate();
  const scrollRef = useRef(null);
  const [isExtracting, setIsExtracting] = useState(false);

  // =========================================================================
  // USER CUSTOM GRADIENT STYLE
  // =========================================================================
  const gradientStyle = {
    backgroundColor: "#8D81F2",
    backgroundImage:
      "linear-gradient(311deg, rgba(141, 129, 242, 1) 0%, rgba(255, 255, 255, 1) 100%)",
  };

  // =========================================================================
  // SCROLL ANIMATION OBSERVER
  // =========================================================================
  useEffect(() => {
    const observerOptions = {
      root: scrollRef.current,
      rootMargin: "50px",
      threshold: 0.1,
    };

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    }, observerOptions);

    const elements = document.querySelectorAll(
      ".animate-on-scroll:not(.is-visible)",
    );
    elements.forEach((el) => observer.observe(el));

    return () => observer.disconnect();
  }, []);

  // =========================================================================
  // HISTORY EXTRACTION HANDLER
  // =========================================================================
  const handleFileUpload = async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    setIsExtracting(true);
    const formData = new FormData();
    formData.append("document", file);

    try {
      // NOTE: Change this back to  http://localhost:5000/api/extract-scanned-history if testing locally!
      const response = await axios.post(
        "https://draftonaut.onrender.com/api/extract-scanned-history ",
        formData,
        { headers: { "Content-Type": "multipart/form-data" } },
      );

      if (response.data.success) {
        // Save the perfectly extracted history to local storage
        localStorage.setItem("extractedHistory", response.data.history || "");

        // Route the user to the final draft page WITH the new text
        navigate("/generate-agreement", {
          state: { newHistory: response.data.history || "" },
        });
      } else {
        alert(
          "Extraction failed: " + (response.data.message || "Unknown error"),
        );
      }
    } catch (error) {
      console.error("Error uploading route:", error);
      alert(
        "Server error: " +
          (error.response?.data?.message ||
            "Failed to extract history. Check your file format."),
      );
    } finally {
      setIsExtracting(false);
      event.target.value = ""; // Reset the input so the same file can be uploaded again if needed
    }
  };

  return (
    <div className="fixed inset-0 w-full h-full overflow-hidden bg-slate-50 font-futura">
      <style>
        {`
          .font-futura {
            font-family: "Futura PT", system-ui, -apple-system, sans-serif;
          }
          .custom-scrollbar::-webkit-scrollbar {
            width: 6px;
          }
          .custom-scrollbar::-webkit-scrollbar-track {
            background: #f1f5f9;
          }
          .custom-scrollbar::-webkit-scrollbar-thumb {
            background: #cbd5e1;
            border-radius: 3px;
          }
          .custom-scrollbar::-webkit-scrollbar-thumb:hover {
            background: #94a3b8;
          }

          /* PERFECT SCROLL ANIMATIONS */
          .animate-on-scroll {
            opacity: 0;
            transform: translateY(40px);
            transition: opacity 0.8s cubic-bezier(0.2, 0.8, 0.2, 1), 
                        transform 0.8s cubic-bezier(0.2, 0.8, 0.2, 1);
          }
          
          .animate-on-scroll.is-visible {
            opacity: 1;
            transform: translateY(0);
          }
        `}
      </style>

      {/* Background Image (Left Side) */}
      <div
        className="absolute inset-0 z-0 hidden lg:block"
        style={{
          backgroundImage: `url(${bgImage})`,
          backgroundSize: "cover",
          backgroundPosition: "center",
          backgroundRepeat: "no-repeat",
        }}
      />
      <img
        src={logo}
        alt="Logo"
        className="fixed top-6 left-12 h-15 object-contain z-50 hidden lg:block"
      />

      {/* Right Side Panel */}
      <div
        ref={scrollRef}
        className="absolute right-0 top-0 h-full w-full lg:w-[55%] xl:w-[50%] z-10 flex flex-col bg-white shadow-[-20px_0_40px_rgba(0,0,0,0.05)] overflow-y-auto custom-scrollbar"
      >
        {/* Mobile Logo Header */}
        <div
          className="w-full flex justify-center lg:hidden py-2 shadow-sm shrink-0"
          style={gradientStyle}
        >
          <img
            src={logo}
            alt="Logo"
            className="h-14 object-contain brightness-0 invert"
          />
        </div>

        {/* Content Wrapper */}
        <div className="w-full max-w-3xl mx-auto p-6 lg:p-10 flex flex-col justify-center min-h-full">
          <div
            className="mb-6 animate-on-scroll"
            style={{ transitionDelay: "0.1s" }}
          >
            <div className="inline-block bg-[#f8f7ff] text-[#8D81F2] font-bold text-[10px] px-2.5 py-1 mb-3 rounded-sm tracking-widest uppercase border border-[#efedff]">
              Smart AI Processing
            </div>
            <h1 className="text-2xl lg:text-3xl font-extrabold text-slate-900 mb-2 tracking-tight">
              Extract Property History
            </h1>
            <p className="text-slate-500 text-sm leading-relaxed">
              Upload the previous agreement to instantly extract the complete
              legal chain of title. Our system will read the clauses and draft
              them directly into your new agreement.
            </p>
          </div>

          <hr
            className="border-slate-100 mb-8 animate-on-scroll"
            style={{ transitionDelay: "0.1s" }}
          />

          {/* Upload Box */}
          <div
            className="mb-6 relative animate-on-scroll"
            style={{ transitionDelay: "0.2s" }}
          >
            <input
              type="file"
              // --> CRITICAL CHANGE: Added .doc and .docx support here
              accept=".pdf, .png, .jpg, .jpeg, .doc, .docx, application/msword, application/vnd.openxmlformats-officedocument.wordprocessingml.document"
              onChange={handleFileUpload}
              className="hidden"
              id="azure-history-upload"
              disabled={isExtracting}
            />
            <label
              htmlFor="azure-history-upload"
              className={`flex flex-col items-center justify-center w-full py-12 px-4 bg-[#f8fafc] border-2 border-dashed border-slate-300 hover:border-[#8D81F2] transition-all rounded-lg cursor-pointer group ${
                isExtracting ? "opacity-60 cursor-not-allowed" : ""
              }`}
            >
              <svg
                className="w-10 h-10 mb-3 text-slate-400 group-hover:text-[#8D81F2] transition-colors"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="1.5"
                  d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                />
              </svg>
              <span className="text-sm font-bold text-slate-600 group-hover:text-[#8D81F2] transition-colors tracking-wide">
                UPLOAD PREVIOUS AGREEMENT
              </span>
              <span className="text-xs text-slate-400 mt-2">
                Supported formats: PDF, DOC, DOCX, JPG, PNG
              </span>
            </label>

            {/* Loading Overlay */}
            {isExtracting && (
              <div className="absolute inset-0 bg-white/90 z-20 flex flex-col items-center justify-center backdrop-blur-sm rounded-lg">
                <div className="w-8 h-8 border-4 border-[#8D81F2] border-t-transparent rounded-full animate-spin mb-3"></div>
                <span className="text-sm font-bold text-[#8D81F2] tracking-wide">
                  AI is analyzing history...
                </span>
                <span className="text-xs text-slate-500 mt-1">
                  This may take a moment for large files.
                </span>
              </div>
            )}
          </div>

          <div className="flex justify-start mt-6 animate-on-scroll">
            <button
              onClick={() => navigate(-1)} // Goes back to the previous page
              className="bg-white border border-slate-300 text-slate-700 px-6 py-2.5 text-sm font-bold hover:bg-slate-50 transition-colors rounded-sm shadow-sm"
              disabled={isExtracting}
            >
              Cancel / Back
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default UploadDocument;
