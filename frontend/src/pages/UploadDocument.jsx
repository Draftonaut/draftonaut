import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

import bgImage from "../assets/pcbg.png";
import logo from "../assets/logo.png";

function UploadDocument() {
  const navigate = useNavigate();
  const scrollRef = useRef(null);
  const fileInputRef = useRef(null);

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
  // PERFECT ROUTING LOGIC
  // =========================================================================
  const proceedToNextPage = (historyText = "") => {
    const currentFlow = localStorage.getItem("currentFlow");

    if (currentFlow === "SaleDeed") {
      navigate("/sale-deed-preview", { state: { newHistory: historyText } });
    } else {
      navigate("/generate-agreement", { state: { newHistory: historyText } });
    }
  };

  // =========================================================================
  // UPLOAD HANDLER
  // =========================================================================
  const handleFileUpload = async (event) => {
    const file = event.target.files[0];
    if (!file) return;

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
        localStorage.setItem(
          "extractedHistory",
          JSON.stringify([response.data.history || ""]),
        );
        proceedToNextPage(response.data.history || "");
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
      event.target.value = "";
    }
  };

  // =========================================================================
  // SKIP HANDLER
  // =========================================================================
  const handleSkip = () => {
    localStorage.removeItem("extractedHistory");
    proceedToNextPage("");
  };

  return (
    <>
      <style>
        {`
          @import url('https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@300;400;500;600;700&family=Poppins:wght@300;400;500;600&display=swap');

          /* Font Setup */
          .font-futura { font-family: "Futura PT", system-ui, -apple-system, sans-serif; }
          .font-poppins { font-family: 'Poppins', sans-serif; }
          .font-pp-agrandir { font-family: 'PP Agrandir', "Futura PT", system-ui, sans-serif; }
          
          /* Custom Scrollbar */
          .custom-slim-scroll::-webkit-scrollbar { width: 6px; }
          .custom-slim-scroll::-webkit-scrollbar-track { background: transparent; }
          .custom-slim-scroll::-webkit-scrollbar-thumb { background-color: rgba(203, 213, 225, 0.8); border-radius: 0px; }
          .custom-slim-scroll::-webkit-scrollbar-thumb:hover { background-color: rgba(148, 163, 184, 0.9); }

          /* Animations */
          .animate-pulse-slow { animation: pulseSlow 2s infinite; }
          @keyframes pulseSlow { 0%, 100% { opacity: 1; } 50% { opacity: 0.6; } }

          .animate-on-scroll {
            opacity: 0;
            transform: translateY(40px);
            transition: opacity 0.8s cubic-bezier(0.2, 0.8, 0.2, 1), transform 0.8s cubic-bezier(0.2, 0.8, 0.2, 1);
          }
          .animate-on-scroll.is-visible { opacity: 1; transform: translateY(0); }

          /* Clip-type Animations */
          @keyframes clipReveal {
            0% { clip-path: polygon(0 0, 0 0, 0 100%, 0 100%); }
            100% { clip-path: polygon(0 0, 100% 0, 100% 100%, 0 100%); }
          }
          .clip-type { display: block; clip-path: polygon(0 0, 0 0, 0 100%, 0 100%); white-space: normal; }
          .type-1 { animation: clipReveal 0.6s cubic-bezier(0.16, 1, 0.3, 1) 0.2s forwards; white-space: nowrap; }
          .type-2 { animation: clipReveal 0.6s cubic-bezier(0.16, 1, 0.3, 1) 0.5s forwards; white-space: nowrap; }
          .type-3 { animation: clipReveal 0.6s cubic-bezier(0.16, 1, 0.3, 1) 0.8s forwards; white-space: nowrap; }
          .type-4 { animation: clipReveal 0.6s cubic-bezier(0.16, 1, 0.3, 1) 1.1s forwards; }
        `}
      </style>

      <div className="fixed inset-0 w-full overflow-hidden font-futura flex bg-slate-50">
        {/* ================= LEFT SIDE: LOGO, TYPEWRITER TEXT & SUBTEXT ================= */}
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

        {/* ================= RIGHT SIDE: FORM ================= */}
        <div
          ref={scrollRef}
          className="absolute right-0 top-0 h-full w-full lg:w-1/2 z-20 flex flex-col bg-white/95 backdrop-blur-md shadow-2xl overflow-y-auto custom-slim-scroll border-l border-slate-200/50"
        >
          {/* MOBILE LOGO HEADER */}
          <div
            className="w-full flex justify-center lg:hidden py-2 shadow-sm shrink-0"
            style={gradientStyle}
          >
            <img
              src={logo}
              alt="Logo"
              className="h-14 object-contain brightness-0 invert cursor-pointer"
              onClick={() => navigate("/")}
            />
          </div>

          <div className="w-full flex flex-col px-5 sm:px-10 lg:px-12 max-w-5xl mx-auto lg:pt-10 pb-20 space-y-10 min-h-full justify-center">
            {/* Header Title */}
            <div
              className="border-b border-slate-100 pb-6 text-left pt-6 lg:pt-0 animate-on-scroll"
              style={{ transitionDelay: "0.1s" }}
            >
              <div className="inline-block font-poppins bg-[#f8f7ff] text-[#8D81F2] font-medium text-[10px] px-3 py-1.5 mb-3 rounded-none tracking-widest uppercase border-[0.5px] border-[#efedff]">
                Smart AI Processing
              </div>
              <h1 className="font-pp-agrandir text-2xl lg:text-3xl font-medium text-slate-900 mb-2 tracking-tight">
                Extract Property History
              </h1>
              <p className="font-poppins text-slate-500 text-sm font-light">
                Upload the previous agreement to instantly extract the complete
                legal chain of title. Our system will draft the clauses directly
                into your new document.
              </p>
            </div>

            {/* ================= UPLOAD SECTION ================= */}
            <section
              className="animate-on-scroll"
              style={{ transitionDelay: "0.2s" }}
            >
              <div className="relative p-8 md:p-12 bg-[#fcfdff] border-[0.5px] border-slate-200 shadow-sm rounded-none text-center">
                <input
                  type="file"
                  accept=".pdf, .png, .jpg, .jpeg, .doc, .docx, application/msword, application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                  onChange={handleFileUpload}
                  className="hidden"
                  id="azure-history-upload"
                  ref={fileInputRef}
                  disabled={isExtracting}
                />

                <label
                  htmlFor="azure-history-upload"
                  className={`flex flex-col items-center justify-center w-full py-12 px-4 border-2 border-dashed border-slate-300 hover:border-[#8D81F2] bg-white transition-all cursor-pointer group ${
                    isExtracting ? "opacity-60 cursor-not-allowed" : ""
                  }`}
                >
                  <svg
                    className="w-10 h-10 mb-4 text-slate-400 group-hover:text-[#8D81F2] transition-colors"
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
                  <span className="font-poppins text-sm font-bold text-slate-700 group-hover:text-[#8D81F2] transition-colors tracking-wide">
                    CLICK TO UPLOAD PREVIOUS AGREEMENT
                  </span>
                  <span className="font-poppins text-xs text-slate-400 mt-2 font-medium">
                    Supported formats: PDF, DOC, DOCX, JPG, PNG
                  </span>
                </label>

                {/* Loading Overlay */}
                {isExtracting && (
                  <div className="absolute inset-0 bg-white/90 z-20 flex flex-col items-center justify-center backdrop-blur-sm border border-slate-200">
                    <svg
                      className="animate-spin w-10 h-10 text-[#8D81F2] mb-4"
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
                    <span className="font-poppins text-sm font-bold text-[#8D81F2] tracking-widest uppercase">
                      AI is analyzing history...
                    </span>
                    <span className="font-poppins text-xs text-slate-500 mt-2">
                      This may take a moment for large files.
                    </span>
                  </div>
                )}
              </div>
            </section>

            {/* ================= FOOTER ================= */}
            <div className="flex flex-col sm:flex-row items-center justify-between mt-10 pt-6 border-t border-slate-100 gap-4 animate-on-scroll">
              <button
                onClick={() => navigate(-1)}
                className="font-poppins w-full sm:w-auto px-6 py-3 md:py-4 text-sm font-medium text-slate-600 bg-[#f8f9fb] border border-slate-200 hover:bg-slate-100 transition-colors uppercase tracking-wide rounded-none"
                disabled={isExtracting}
              >
                Back
              </button>

              <button
                onClick={handleSkip}
                style={gradientStyle}
                className="font-pp-agrandir w-full sm:w-auto text-white px-8 py-3 md:py-4 text-sm font-medium shadow-lg hover:shadow-xl hover:shadow-[#8D81F2]/20 hover:opacity-95 active:scale-[0.98] transition-all rounded-none uppercase tracking-wide flex justify-center items-center gap-2"
                disabled={isExtracting}
              >
                SKIP THIS STEP
                <svg
                  className="w-4 h-4"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M14 5l7 7m0 0l-7 7m7-7H3"
                  />
                </svg>
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

export default UploadDocument;
