import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import bgImage from "../assets/formbg.webp";
import logo from "../assets/logoblue.png";

// Import document thumbnail images
import agreementForSaleImg from "../assets/agreementforsale.png";
import declarationImg from "../assets/declaration.png";
import indemnityBondImg from "../assets/Indemitybond.png";
import commonFormImg from "../assets/commonform.png";
import affidavitImg from "../assets/affidavit.png";

// MOU, Gift Deed, and Heirship imports
import mouImg from "../assets/affidavit.png";
import giftDeedImg from "../assets/affidavit.png";
import heirshipImg from "../assets/affidavit.png";

// New Document Imports
import willImg from "../assets/affidavit.png";
import leaveLicenseImg from "../assets/affidavit.png";
import reconveyanceImg from "../assets/affidavit.png";

function AllDocuments() {
  const navigate = useNavigate();
  const [selectedDocs, setSelectedDocs] = useState([]);
  const [showError, setShowError] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const availableDocuments = [
    {
      id: "Agreement for Sale",
      title: "Agreement for Sale",
      type: "standalone",
      image: agreementForSaleImg,
    },
    {
      id: "MOU",
      title: "Memorandum of Understanding",
      type: "standalone",
      image: mouImg,
    },
    {
      id: "Gift Deed",
      title: "Gift Deed",
      type: "giftDeed",
      image: giftDeedImg,
    },
    // NEWLY ADDED: Common Form Gift Deed
    {
      id: "Common Form Gift Deed",
      title: "Common Form Gift Deed",
      type: "giftDeed",
      image: commonFormImg,
    },
    {
      id: "Heirship",
      title: "Heirship (CIDCO Transfer)",
      type: "standalone",
      image: heirshipImg,
    },
    {
      id: "Will",
      title: "Will",
      type: "standalone",
      image: willImg,
    },
    {
      id: "Leave and License",
      title: "Leave and License",
      type: "standalone",
      image: leaveLicenseImg,
    },
    {
      id: "Reconveyence Deed",
      title: "Reconveyence Deed",
      type: "standalone",
      image: reconveyanceImg,
    },
    {
      id: "Declaration",
      title: "Declaration Template",
      type: "groupable",
      image: declarationImg,
    },
    {
      id: "Indemnity Bond",
      title: "Indemnity Bond Template",
      type: "groupable",
      image: indemnityBondImg,
    },
    {
      id: "Common Form",
      title: "Common Legal Form",
      type: "groupable",
      image: commonFormImg,
    },
    {
      id: "Affidavit",
      title: "Affidavit Template",
      type: "groupable",
      image: affidavitImg,
    },
    {
      id: "Annexure A",
      title: "Annexure A",
      type: "groupable",
      image: commonFormImg,
    },
    {
      id: "Affidavit Cum Undertaking Loan",
      title: "Affidavit Cum Undertaking (Loan)",
      type: "groupable",
      image: affidavitImg,
    },
    {
      id: "Consent Letter CIDCO",
      title: "Consent Letter (CIDCO Transfer)",
      type: "groupable",
      image: declarationImg,
    },
    {
      id: "NOC",
      title: "No Objection Certificate (NOC)",
      type: "groupable",
      image: indemnityBondImg,
    },
  ];

  // Search Filtering Logic
  const filteredDocuments = availableDocuments.filter(
    (doc) =>
      doc.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      doc.id.toLowerCase().includes(searchQuery.toLowerCase()),
  );

  const groupableDocs = availableDocuments
    .filter((doc) => doc.type === "groupable")
    .map((doc) => doc.id);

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
      root: null,
      rootMargin: "50px", // Triggers slightly before element enters the viewport
      threshold: 0.1, // 10% of the element must be visible
    };

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          // Unobserve so it only animates once per load
          observer.unobserve(entry.target);
        }
      });
    }, observerOptions);

    const elements = document.querySelectorAll(".animate-on-scroll");
    elements.forEach((el) => observer.observe(el));

    return () => observer.disconnect();
  }, [searchQuery]); // Re-run when search changes to animate new results

  const handleChange = (docId) => {
    if (showError) setShowError(false);

    const selectedDocObj = availableDocuments.find((d) => d.id === docId);

    if (
      selectedDocObj.type === "standalone" ||
      selectedDocObj.type === "giftDeed"
    ) {
      if (selectedDocs.includes(docId)) {
        setSelectedDocs([]);
      } else {
        setSelectedDocs([docId]);
      }
    } else {
      let newDocs = selectedDocs.filter((id) => {
        const docObj = availableDocuments.find((d) => d.id === id);
        return docObj && docObj.type === "groupable";
      });

      if (newDocs.includes(docId)) {
        newDocs = newDocs.filter((d) => d !== docId);
      } else {
        newDocs.push(docId);
      }
      setSelectedDocs(newDocs);
    }
  };

  const handleAllDocs = (checked) => {
    if (showError) setShowError(false);

    if (checked) {
      setSelectedDocs([...groupableDocs]);
    } else {
      setSelectedDocs([]);
    }
  };

  const handleContinue = (e) => {
    if (e) e.preventDefault();

    if (selectedDocs.length === 0) {
      setShowError(true);
      setTimeout(() => {
        setShowError(false);
      }, 3000);
      return;
    }

    localStorage.setItem("selectedDocuments", JSON.stringify(selectedDocs));

    // ROUTING LOGIC (Updated to handle Common Form Gift Deed)
    if (selectedDocs.includes("Agreement for Sale")) {
      navigate("/new-agreement");
    } else if (selectedDocs.includes("MOU")) {
      navigate("/mou");
    } else if (selectedDocs.includes("Common Form Gift Deed")) {
      navigate("/new-common-form-gift-deed");
    } else if (selectedDocs.includes("Gift Deed")) {
      navigate("/new-gift-deed");
    } else if (selectedDocs.includes("Heirship")) {
      navigate("/heirship");
    } else if (selectedDocs.includes("Will")) {
      navigate("/new-will");
    } else if (selectedDocs.includes("Leave and License")) {
      navigate("/leave-and-license");
    } else if (selectedDocs.includes("Reconveyence Deed")) {
      navigate("/reconveyance");
    } else {
      navigate("/document-generator");
    }
  };

  return (
    <>
      <style>
        {`
          .font-futura {
            font-family: "Futura PT", system-ui, -apple-system, sans-serif;
          }
          
          .custom-slim-scroll::-webkit-scrollbar {
            width: 6px;
          }
          .custom-slim-scroll::-webkit-scrollbar-track {
            background: transparent;
          }
          .custom-slim-scroll::-webkit-scrollbar-thumb {
            background-color: rgba(203, 213, 225, 0.8);
            border-radius: 10px;
          }
          .custom-slim-scroll::-webkit-scrollbar-thumb:hover {
            background-color: rgba(148, 163, 184, 0.9);
          }

          @keyframes slide-in-top {
            0% { transform: translate(-50%, -20px); opacity: 0; }
            100% { transform: translate(-50%, 0); opacity: 1; }
          }
          .animate-toast {
            animation: slide-in-top 0.4s cubic-bezier(0.16, 1, 0.3, 1) forwards;
          }

          /* =========================================================
             PERFECT SCROLL ANIMATIONS (Slow & Synced)
             ========================================================= */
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

      {/* ERROR TOAST */}
      {showError && (
        <div className="fixed top-8 left-1/2 z-100 animate-toast font-futura">
          <div className="bg-red-500 text-white px-6 py-3.5 shadow-xl shadow-red-500/20 flex items-center gap-3 border border-red-400 rounded">
            <svg
              className="w-5 h-5 shrink-0"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
              ></path>
            </svg>
            <span className="font-semibold text-sm md:text-base">
              Please select at least one document.
            </span>
          </div>
        </div>
      )}

      {/* Changed to fixed inset-0 to prevent mobile double scroll issues */}
      <div className="fixed inset-0 w-full overflow-hidden font-futura">
        <div
          className="absolute inset-0 z-0"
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

        <div className="absolute right-0 top-0 h-full w-full lg:w-1/2 z-10 flex flex-col bg-white/95 backdrop-blur-md shadow-2xl overflow-y-auto custom-slim-scroll">
          {/* ================= MOBILE LOGO HEADER ================= */}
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

          <div className="w-full flex flex-col px-5 sm:px-10 lg:px-12 max-w-5xl mx-auto  lg:pt-10 pb-12">
            <div className="mb-3 flex items-center gap-2 animate-on-scroll">
              <h1 className="text-2xl mt-4 sm:text-3xl font-semibold text-slate-900 tracking-tight">
                Select your Legal Templates
              </h1>
              <svg
                className="w-5 h-5 text-slate-400 mt-5 sm:mt-8"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                ></path>
              </svg>
            </div>
            <p className="text-xs sm:text-base text-[#7262EF] mb-6 max-w-full animate-on-scroll">
              Access professionally verified, industry-standard document
              templates in just a few clicks. Spend less time on paperwork and
              more time growing your business. Leave the drafting to Draftonaut.
            </p>

            {/* SMART SEARCH BAR */}
            <div className="relative mb-8 animate-on-scroll">
              <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
                <svg
                  className="w-5 h-5 text-slate-400"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                  ></path>
                </svg>
              </div>
              <input
                type="search"
                className="block w-full p-4 pl-10 text-sm text-slate-900 border border-slate-200 rounded-lg bg-white/50 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all shadow-sm"
                placeholder="Search templates (e.g., MOU, Affidavit, Gift Deed...)"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery("")}
                  className="absolute inset-y-0 right-0 flex items-center pr-3 text-slate-400 hover:text-slate-600"
                >
                  <svg
                    className="w-5 h-5"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M6 18L18 6M6 6l12 12"
                    ></path>
                  </svg>
                </button>
              )}
            </div>

            {/* STANDALONE AGREEMENTS GRID */}
            {filteredDocuments.filter((doc) => doc.type === "standalone")
              .length > 0 && (
              <div className="mb-8">
                <h2 className="animate-on-scroll text-xs sm:text-sm font-bold text-[#7869F0] uppercase tracking-wider mb-4">
                  Standalone Agreements
                </h2>

                <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-5">
                  {filteredDocuments
                    .filter((doc) => doc.type === "standalone")
                    .map((doc, index) => {
                      const isSelected = selectedDocs.includes(doc.id);
                      return (
                        <div
                          key={doc.id}
                          className="animate-on-scroll h-full"
                          style={{ transitionDelay: `${(index % 4) * 0.1}s` }}
                        >
                          <div
                            onClick={() => handleChange(doc.id)}
                            className={`cursor-pointer group flex flex-col transition-all h-full ${
                              isSelected
                                ? "opacity-100"
                                : "opacity-90 hover:opacity-100"
                            }`}
                          >
                            <div
                              className={`relative bg-white aspect-3/4 mb-2.5 rounded-lg border flex flex-col shadow-sm transition-all overflow-hidden ${
                                isSelected
                                  ? "border-blue-600 ring-2 ring-blue-600 ring-offset-2"
                                  : "border-slate-200 group-hover:border-slate-300 group-hover:shadow-md"
                              }`}
                            >
                              <img
                                src={doc.image}
                                alt={doc.title}
                                className="w-full h-full object-cover object-top"
                              />

                              {isSelected && (
                                <div className="absolute bottom-2 right-2 bg-blue-600 text-white rounded-full p-1 shadow-md">
                                  <svg
                                    className="w-3.5 h-3.5"
                                    fill="none"
                                    stroke="currentColor"
                                    viewBox="0 0 24 24"
                                  >
                                    <path
                                      strokeLinecap="round"
                                      strokeLinejoin="round"
                                      strokeWidth="3"
                                      d="M5 13l4 4L19 7"
                                    ></path>
                                  </svg>
                                </div>
                              )}
                            </div>

                            <p className="text-[10px] sm:text-xs text-slate-500 mb-0.5 truncate">
                              Standard{" "}
                              <span className="text-blue-600 font-medium">
                                CIDCO
                              </span>{" "}
                              Template
                            </p>
                            <h3 className="font-semibold text-xs sm:text-sm text-slate-900 leading-snug pr-2">
                              {doc.title}
                            </h3>
                          </div>
                        </div>
                      );
                    })}
                </div>
              </div>
            )}

            {filteredDocuments.filter((doc) => doc.type === "groupable")
              .length > 0 && (
              <>
                <div className="w-full h-px bg-slate-200 mb-8 animate-on-scroll"></div>

                {/* BUNDLE DOCUMENTS GRID */}
                <div className="mb-6">
                  <div className="flex justify-between items-end mb-4 animate-on-scroll">
                    <h2 className="text-xs sm:text-sm font-bold text-[#7869f0] uppercase tracking-wider">
                      Bundle Documents
                    </h2>
                    <label className="flex items-center gap-2 text-xs sm:text-sm font-semibold text-blue-600 cursor-pointer hover:text-blue-700">
                      <input
                        type="checkbox"
                        className="w-4 h-4 accent-blue-600 cursor-pointer rounded border-slate-300"
                        checked={
                          groupableDocs.length > 0 &&
                          groupableDocs.every((doc) =>
                            selectedDocs.includes(doc),
                          )
                        }
                        onChange={(e) => handleAllDocs(e.target.checked)}
                      />
                      Select All
                    </label>
                  </div>

                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
                    {filteredDocuments
                      .filter((doc) => doc.type === "groupable")
                      .map((doc, index) => {
                        const isSelected = selectedDocs.includes(doc.id);
                        return (
                          <div
                            key={doc.id}
                            className="animate-on-scroll h-full"
                            style={{ transitionDelay: `${(index % 4) * 0.1}s` }}
                          >
                            <div
                              onClick={() => handleChange(doc.id)}
                              className={`cursor-pointer group flex flex-col transition-all h-full ${
                                isSelected
                                  ? "opacity-100"
                                  : "opacity-90 hover:opacity-100"
                              }`}
                            >
                              <div
                                className={`relative bg-white aspect-3/4 mb-2.5 rounded-lg border flex flex-col shadow-sm transition-all overflow-hidden ${
                                  isSelected
                                    ? "border-blue-600 ring-2 ring-blue-600 ring-offset-2"
                                    : "border-slate-200 group-hover:border-slate-300 group-hover:shadow-md"
                                }`}
                              >
                                <img
                                  src={doc.image}
                                  alt={doc.title}
                                  className="w-full h-full object-cover object-top"
                                />

                                {isSelected && (
                                  <div className="absolute bottom-2 right-2 bg-blue-600 text-white rounded-full p-1 shadow-md">
                                    <svg
                                      className="w-3.5 h-3.5"
                                      fill="none"
                                      stroke="currentColor"
                                      viewBox="0 0 24 24"
                                    >
                                      <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth="3"
                                        d="M5 13l4 4L19 7"
                                      ></path>
                                    </svg>
                                  </div>
                                )}
                              </div>

                              <p className="text-[10px] sm:text-xs text-slate-500 mb-0.5 truncate">
                                Standard{" "}
                                <span className="text-blue-600 font-medium">
                                  CIDCO
                                </span>{" "}
                                Template
                              </p>
                              <h3 className="font-semibold text-xs sm:text-sm text-slate-900 leading-snug pr-2">
                                {doc.title}
                              </h3>
                            </div>
                          </div>
                        );
                      })}
                  </div>
                </div>
              </>
            )}

            <div className="w-full h-px bg-slate-200 mb-8 animate-on-scroll"></div>

            {/* GIFT DEED SECTION */}
            {filteredDocuments.filter((doc) => doc.type === "giftDeed").length >
              0 && (
              <div className="mb-8">
                <h2 className="animate-on-scroll text-xs sm:text-sm font-bold text-[#7869f0] uppercase tracking-wider mb-4">
                  Gift Deed Template
                </h2>

                <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-5">
                  {filteredDocuments
                    .filter((doc) => doc.type === "giftDeed")
                    .map((doc, index) => {
                      const isSelected = selectedDocs.includes(doc.id);
                      return (
                        <div
                          key={doc.id}
                          className="animate-on-scroll h-full"
                          style={{ transitionDelay: `${(index % 4) * 0.1}s` }}
                        >
                          <div
                            onClick={() => handleChange(doc.id)}
                            className={`cursor-pointer group flex flex-col transition-all h-full ${
                              isSelected
                                ? "opacity-100"
                                : "opacity-90 hover:opacity-100"
                            }`}
                          >
                            <div
                              className={`relative bg-white aspect-3/4 mb-2.5 rounded-lg border flex flex-col shadow-sm transition-all overflow-hidden ${
                                isSelected
                                  ? "border-blue-600 ring-2 ring-blue-600 ring-offset-2"
                                  : "border-slate-200 group-hover:border-slate-300 group-hover:shadow-md"
                              }`}
                            >
                              <img
                                src={doc.image}
                                alt={doc.title}
                                className="w-full h-full object-cover object-top"
                              />

                              {isSelected && (
                                <div className="absolute bottom-2 right-2 bg-blue-600 text-white rounded-full p-1 shadow-md">
                                  <svg
                                    className="w-3.5 h-3.5"
                                    fill="none"
                                    stroke="currentColor"
                                    viewBox="0 0 24 24"
                                  >
                                    <path
                                      strokeLinecap="round"
                                      strokeLinejoin="round"
                                      strokeWidth="3"
                                      d="M5 13l4 4L19 7"
                                    ></path>
                                  </svg>
                                </div>
                              )}
                            </div>

                            <p className="text-[10px] sm:text-xs text-slate-500 mb-0.5 truncate">
                              Standard{" "}
                              <span className="text-blue-600 font-medium">
                                CIDCO
                              </span>{" "}
                              Template
                            </p>
                            <h3 className="font-semibold text-xs sm:text-sm text-slate-900 leading-snug pr-2">
                              {doc.title}
                            </h3>
                          </div>
                        </div>
                      );
                    })}
                </div>
              </div>
            )}

            {/* No Results Message */}
            {filteredDocuments.length === 0 && (
              <div className="text-center py-10 text-slate-500 animate-on-scroll">
                <svg
                  className="w-12 h-12 mx-auto mb-3 text-slate-300"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                  ></path>
                </svg>
                <p>No documents found matching "{searchQuery}"</p>
              </div>
            )}

            {/* CONTINUE BUTTON */}
            <div
              className="mt-8 pt-6 border-t border-slate-200 animate-on-scroll"
              style={{ transitionDelay: "0.2s" }}
            >
              <button
                type="button"
                onClick={handleContinue}
                style={gradientStyle}
                className="w-full text-white py-3.5 md:py-4 rounded-none text-sm sm:text-base md:text-lg font-bold transition-all shadow-lg hover:opacity-90 active:scale-[0.98] flex justify-center items-center gap-2"
              >
                Continue with {selectedDocs.length} Document
                {selectedDocs.length !== 1 ? "s" : ""}
                <svg
                  className="w-5 h-5"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M14 5l7 7m0 0l-7 7m7-7H3"
                  ></path>
                </svg>
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

export default AllDocuments;
