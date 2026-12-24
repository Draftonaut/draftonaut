import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import bgImage from "../assets/pcbg.png";
import whiteLogo from "../assets/wlogo.png";

function AllDocuments() {
  const navigate = useNavigate();
  const [selectedDocs, setSelectedDocs] = useState([]);
  const [showError, setShowError] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  // Load pinned template IDs from localStorage
  const [pinnedDocs, setPinnedDocs] = useState(() => {
    try {
      const saved = localStorage.getItem("pinnedTemplates");
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const availableDocuments = [
    {
      id: "Agreement for Sale",
      title: "Agreement for Sale",
      description:
        "Legally binding contract outlining the terms and conditions of a property sale.",
      type: "standalone",
    },
    {
      id: "MOU",
      title: "Memorandum of Understanding",
      description:
        "Formal agreement between parties establishing mutual goals and terms.",
      type: "standalone",
    },
    {
      id: "Gift Deed",
      title: "Gift Deed",
      description:
        "Secure legal template for the voluntary transfer of property ownership.",
      type: "giftDeed",
    },
    {
      id: "Common Form Gift Deed",
      title: "Common Form Gift Deed",
      description:
        "Standardized format for executing gift deeds accurately and quickly.",
      type: "giftDeed",
    },
    {
      id: "Heirship",
      title: "Heirship (CIDCO Transfer)",
      description:
        "Essential documentation for establishing legal heirs for property transfer.",
      type: "standalone",
    },
    {
      id: "Will",
      title: "Will",
      description:
        "Testamentary document dictating the distribution of assets and properties.",
      type: "standalone",
    },
    {
      id: "Leave and License",
      title: "Leave and License",
      description:
        "Standard agreement for renting property without transferring ownership.",
      type: "standalone",
    },
    {
      id: "Reconveyence Deed",
      title: "Reconveyence Deed",
      description:
        "Document transferring property title back to the original owner.",
      type: "standalone",
    },
    {
      id: "Conveyance Deed",
      title: "Conveyance Deed",
      description:
        "Legal document formally transferring property ownership and title from the seller or builder to the buyer or society.",
      type: "standalone",
    },
    {
      id: "Release Deed",
      title: "Release Deed",
      description:
        "Legal instrument through which a co-owner voluntarily relinquishes their share or claim in a jointly owned property.",
      type: "standalone",
    },
    {
      id: "Sale Deed",
      title: "Sale Deed",
      description:
        "Legal document that officially records the transfer of property ownership from seller to buyer.",
      type: "standalone",
    },
    {
      id: "Declaration",
      title: "Declaration Template",
      description:
        "Formal statement of facts required for various legal procedures.",
      type: "groupable",
    },
    {
      id: "Indemnity Bond",
      title: "Indemnity Bond Template",
      description:
        "Protect against potential losses with this standardized security bond.",
      type: "groupable",
    },
    {
      id: "Common Form",
      title: "Common Legal Form",
      description:
        "Versatile foundational form required across multiple legal submissions.",
      type: "groupable",
    },
    {
      id: "Affidavit",
      title: "Affidavit Template",
      description:
        "Sworn statement of facts verified under oath for legal validity.",
      type: "groupable",
    },
    {
      id: "Annexure A",
      title: "Annexure A",
      description:
        "Supplementary documentation attachment for comprehensive filings.",
      type: "groupable",
    },
    {
      id: "Affidavit Cum Undertaking Loan",
      title: "Affidavit Cum Undertaking (Loan)",
      description:
        "Specialized sworn undertaking required for loan processing.",
      type: "groupable",
    },
    {
      id: "Consent Letter CIDCO",
      title: "Consent Letter (CIDCO Transfer)",
      description:
        "Official permission letter required for authority transfers.",
      type: "groupable",
    },
    {
      id: "NOC",
      title: "No Objection Certificate (NOC)",
      description:
        "Standardized clearance certificate from authorized entities.",
      type: "groupable",
    },
    // CIDCO 12.5% SCHEME MARATHI BUNDLE
    {
      id: "CIDCO Form A",
      title: "प्रपत्र - अ (Transfer Application)",
      description:
        "साडेबारा टक्के योजनेतील भूखंड / सदनिका / दुकान हस्तांतरण परवानगी अर्ज.",
      type: "cidco125",
    },
    {
      id: "CIDCO Form B",
      title: "प्रपत्र - ब (Transferee Undertaking)",
      description:
        "हस्तांतरण करून घेणाऱ्याचे अनुमतीपत्र तथा हमीपत्र (रु. १००/- मुद्रांकावर).",
      type: "cidco125",
    },
    {
      id: "CIDCO Form C",
      title: "प्रपत्र - क (Transferor Undertaking)",
      description:
        "हस्तांतरण करून देणाऱ्या भूधारकाचे अनुमतीपत्र तथा हमीपत्र (रु. १००/- मुद्रांकावर).",
      type: "cidco125",
    },
    {
      id: "CIDCO Form D",
      title: "प्रपत्र - ड (Joint Affidavit)",
      description:
        "हस्तांतरण देणार व घेणार यांचे एकत्रित प्रतिज्ञापत्र तथा हमीपत्र (रु. १००/- मुद्रांकावर).",
      type: "cidco125",
    },
    {
      id: "CIDCO Form E",
      title: "प्रपत्र - इ (Society Resolution)",
      description:
        "नियोजित गृहनिर्माण संस्थेसाठी मुख्य प्रवर्तक नेमणूक ठराव व संमतीपत्र.",
      type: "cidco125",
    },
    {
      id: "CIDCO Form F",
      title: "प्रपत्र - फ (Member Information)",
      description:
        "सहकारी गृहनिर्माण संस्थेतील सभासदांची वैयक्तिक माहिती व छायाचित्र फॉर्म.",
      type: "cidco125",
    },
    {
      id: "CIDCO Form P",
      title: 'प्रपत्र - "प" (Identity Certificate)',
      description:
        "भूखंड हस्तांतरणासाठी आवश्यक असलेले ओळख प्रमाणपत्र (छायाचित्र व स्वाक्षरीसह).",
      type: "cidco125",
    },
    // HIDDEN / VERIFIED DOCUMENTS
    {
      id: "New Sale Deed Format",
      title: "Sale Deed (Summer Shelter)",
      description: "Customized new sale deed format template.",
      type: "standalone",
      secretKeyword: "summer shelter",
    },
    {
      id: "Summer Shelter Agreement for Sale",
      title: "Agreement for Sale (Summer Shelter)",
      description:
        "Customized Agreement for Sale format template for Summer Shelter.",
      type: "standalone",
      secretKeyword: "summer shelter",
    },
    {
      id: "Ramesh Damale Format",
      title: "Common Form (Ramesh Damale)",
      description: "Customized document format template for Ramesh Damale.",
      type: "standalone",
      secretKeyword: "ramesh damale",
    },
  ];

  // Toggle Pin & persist to localStorage
  const handleTogglePin = (e, docId) => {
    e.stopPropagation();
    setPinnedDocs((prev) => {
      const updated = prev.includes(docId)
        ? prev.filter((id) => id !== docId)
        : [docId, ...prev];
      localStorage.setItem("pinnedTemplates", JSON.stringify(updated));
      return updated;
    });
  };

  const filteredDocuments = availableDocuments.filter((doc) => {
    const query = searchQuery.toLowerCase().trim();
    const isPinned = pinnedDocs.includes(doc.id);

    if (!query) {
      return !doc.secretKeyword || isPinned;
    }

    if (doc.secretKeyword) {
      return (
        (doc.secretKeyword.includes(query) && query.length >= 4) ||
        (isPinned &&
          (doc.title.toLowerCase().includes(query) ||
            doc.id.toLowerCase().includes(query)))
      );
    }

    return (
      doc.title.toLowerCase().includes(query) ||
      doc.id.toLowerCase().includes(query) ||
      doc.description.toLowerCase().includes(query)
    );
  });

  // Separate Pinned Templates (preserving pinned order) from Unpinned sections
  const pinnedList = pinnedDocs
    .map((id) => filteredDocuments.find((doc) => doc.id === id))
    .filter(Boolean);

  const unpinnedDocuments = filteredDocuments.filter(
    (doc) => !pinnedDocs.includes(doc.id),
  );

  // Separate Verified/Secret unpinned docs so they get their own highlighted section
  const unpinnedVerifiedDocs = unpinnedDocuments.filter((doc) =>
    Boolean(doc.secretKeyword),
  );

  const groupableDocs = availableDocuments
    .filter((doc) => doc.type === "groupable")
    .map((doc) => doc.id);

  const cidco125Docs = availableDocuments
    .filter((doc) => doc.type === "cidco125")
    .map((doc) => doc.id);

  useEffect(() => {
    const observerOptions = {
      root: null,
      rootMargin: "50px",
      threshold: 0.05,
    };

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    }, observerOptions);

    const elements = document.querySelectorAll(".animate-on-scroll");
    elements.forEach((el) => observer.observe(el));

    return () => observer.disconnect();
  }, [searchQuery, pinnedDocs]);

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
    } else if (selectedDocObj.type === "cidco125") {
      let newDocs = selectedDocs.filter((id) => {
        const docObj = availableDocuments.find((d) => d.id === id);
        return docObj && docObj.type === "cidco125";
      });

      if (newDocs.includes(docId)) {
        newDocs = newDocs.filter((d) => d !== docId);
      } else {
        newDocs.push(docId);
      }
      setSelectedDocs(newDocs);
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

  const handleAllCidco125 = (checked) => {
    if (showError) setShowError(false);
    if (checked) {
      setSelectedDocs([...cidco125Docs]);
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

    // EXACT ROUTING LOGIC
    if (selectedDocs.some((id) => cidco125Docs.includes(id))) {
      localStorage.removeItem("agreementFormat");
      navigate("/cidco-125-generator");
    } else if (selectedDocs.includes("New Sale Deed Format")) {
      localStorage.removeItem("agreementFormat");
      navigate("/new-sale-deed-format");
    } else if (selectedDocs.includes("Summer Shelter Agreement for Sale")) {
      localStorage.setItem("currentFlow", "AgreementForSale");
      localStorage.setItem("agreementFormat", "rishi-vohra");
      navigate("/new-agreement", { state: { format: "rishi-vohra" } });
    } else if (selectedDocs.includes("Ramesh Damale Format")) {
      localStorage.removeItem("agreementFormat");
      navigate("/document-generator");
    } else if (selectedDocs.includes("Sale Deed")) {
      localStorage.removeItem("agreementFormat");
      localStorage.setItem("currentFlow", "SaleDeed");
      navigate("/sale-deed");
    } else if (selectedDocs.includes("Agreement for Sale")) {
      localStorage.setItem("currentFlow", "AgreementForSale");
      localStorage.setItem("agreementFormat", "normal");
      navigate("/new-agreement", { state: { format: "normal" } });
    } else if (selectedDocs.includes("MOU")) {
      localStorage.removeItem("agreementFormat");
      navigate("/mou");
    } else if (selectedDocs.includes("Common Form Gift Deed")) {
      localStorage.removeItem("agreementFormat");
      navigate("/new-common-form-gift-deed");
    } else if (selectedDocs.includes("Gift Deed")) {
      localStorage.removeItem("agreementFormat");
      navigate("/new-gift-deed");
    } else if (selectedDocs.includes("Heirship")) {
      localStorage.removeItem("agreementFormat");
      navigate("/heirship");
    } else if (selectedDocs.includes("Will")) {
      localStorage.removeItem("agreementFormat");
      navigate("/new-will");
    } else if (selectedDocs.includes("Leave and License")) {
      localStorage.removeItem("agreementFormat");
      navigate("/leave-and-license");
    } else if (selectedDocs.includes("Reconveyence Deed")) {
      localStorage.removeItem("agreementFormat");
      navigate("/reconveyance");
    } else if (selectedDocs.includes("Conveyance Deed")) {
      localStorage.removeItem("agreementFormat");
      navigate("/conveyance-deed");
    } else if (selectedDocs.includes("Release Deed")) {
      localStorage.removeItem("agreementFormat");
      navigate("/release-deed");
    } else {
      localStorage.removeItem("agreementFormat");
      navigate("/document-generator");
    }
  };

  const renderDocumentCard = (doc, isSelected) => {
    const isPinned = pinnedDocs.includes(doc.id);
    const isVerified = Boolean(doc.secretKeyword);

    // =========================================================
    // VERIFIED FORMAT CARD UI
    // =========================================================
    if (isVerified) {
      return (
        <div
          onClick={() => handleChange(doc.id)}
          className={`relative overflow-hidden cursor-pointer group flex flex-col transition-all duration-300 h-full p-4 sm:p-5 rounded-2xl border ${
            isSelected
              ? "bg-linear-to-br from-[#1f1b13] via-[#131a29] to-[#0B1221] border-amber-400/90 shadow-xl shadow-amber-900/25 ring-1 ring-amber-400/40 scale-[0.99]"
              : "bg-linear-to-br from-amber-50/70 via-white to-amber-50/40 border-amber-300/80 hover:border-amber-400 hover:shadow-lg hover:shadow-amber-500/15 hover:-translate-y-0.5"
          }`}
        >
          {/* Subtle Gold Top Accent Strip */}
          <div
            className={`absolute top-0 inset-x-0 h-0.75 ${
              isSelected
                ? "bg-linear-to-r from-amber-300 via-yellow-400 to-amber-500"
                : "bg-linear-to-r from-amber-300/70 via-amber-400 to-amber-300/70"
            }`}
          />

          {/* Top Row: Gold Icon + Verified Badge + Controls */}
          <div className="flex items-start justify-between gap-2 mb-3.5">
            <div className="flex items-center gap-2.5">
              {/* Verified Shield Icon */}
              <div
                className={`w-9 h-9 rounded-xl flex items-center justify-center transition-colors duration-250 border ${
                  isSelected
                    ? "bg-amber-400/15 text-amber-300 border-amber-400/30"
                    : "bg-linear-to-br from-amber-100 to-amber-200/70 text-amber-800 border-amber-300/70 group-hover:from-amber-200/80 group-hover:to-amber-300/60"
                }`}
              >
                <svg
                  className="w-4.5 h-4.5"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                  strokeWidth="1.7"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285z"
                  />
                </svg>
              </div>

              {/* Verified Pill */}
              <span
                className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] tracking-wide border ${
                  isSelected
                    ? "bg-amber-400/15 text-amber-300 border-amber-400/35"
                    : "bg-amber-100/80 text-amber-900 border-amber-300/80"
                }`}
              >
                <svg
                  className={`w-3.5 h-3.5 shrink-0 ${
                    isSelected ? "text-amber-300" : "text-amber-600"
                  }`}
                  viewBox="0 0 24 24"
                  fill="currentColor"
                >
                  <path
                    fillRule="evenodd"
                    d="M8.603 3.799A4.49 4.49 0 0112 2.25c1.357 0 2.573.6 3.397 1.549a4.49 4.49 0 013.498 1.307 4.491 4.491 0 011.307 3.497A4.49 4.49 0 0121.75 12a4.49 4.49 0 01-1.549 3.397 4.491 4.491 0 01-1.307 3.497 4.491 4.491 0 01-3.497 1.307A4.49 4.49 0 0112 21.75a4.49 4.49 0 01-3.397-1.549 4.49 4.49 0 01-3.498-1.306 4.491 4.491 0 01-1.307-3.498A4.49 4.49 0 012.25 12c0-1.357.6-2.573 1.549-3.397a4.49 4.49 0 011.307-3.497 4.49 4.49 0 013.497-1.307zm7.007 6.387a.75.75 0 10-1.22-.872l-3.236 4.53L9.53 12.22a.75.75 0 00-1.06 1.06l2.25 2.25a.75.75 0 001.14-.094l3.75-5.25z"
                    clipRule="evenodd"
                  />
                </svg>
                <span>Verified</span>
              </span>
            </div>

            <div className="flex items-center gap-1.5">
              {/* Pin / Unpin Button */}
              <button
                type="button"
                onClick={(e) => handleTogglePin(e, doc.id)}
                title={isPinned ? "Unpin template" : "Pin template to top"}
                className={`w-7 h-7 rounded-lg flex items-center justify-center transition-all duration-200 cursor-pointer ${
                  isSelected
                    ? isPinned
                      ? "bg-amber-400 text-[#0B1221] shadow-sm"
                      : "text-amber-200/75 hover:bg-amber-400/15 hover:text-amber-200"
                    : isPinned
                      ? "bg-amber-200/90 text-amber-900"
                      : "text-amber-500/70 hover:text-amber-800 hover:bg-amber-100/80"
                }`}
              >
                <svg
                  className="w-3.5 h-3.5"
                  viewBox="0 0 24 24"
                  fill={isPinned ? "currentColor" : "none"}
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M12 17v5" />
                  <path d="M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H8a2 2 0 0 0 0 4 1 1 0 0 1 1 1z" />
                </svg>
              </button>

              {/* Selected Gold Checkmark */}
              {isSelected && (
                <div className="w-7 h-7 bg-linear-to-br from-amber-300 to-amber-500 text-[#0B1221] rounded-full flex items-center justify-center shadow-sm">
                  <svg
                    className="w-3.5 h-3.5"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2.8"
                      d="M5 13l4 4L19 7"
                    />
                  </svg>
                </div>
              )}
            </div>
          </div>

          <h3
            className={`font-questrial text-base sm:text-lg leading-snug tracking-tight mb-1.5 transition-colors duration-250 ${
              isSelected ? "text-amber-50" : "text-[#0F172A]"
            }`}
          >
            {doc.title}
          </h3>
          <p
            className={`font-questrial text-xs sm:text-[13px] leading-relaxed transition-colors duration-250 ${
              isSelected ? "text-amber-100/75" : "text-slate-600"
            }`}
          >
            {doc.description}
          </p>
        </div>
      );
    }

    // =========================================================
    // STANDARD DOCUMENT CARD UI
    // =========================================================
    return (
      <div
        onClick={() => handleChange(doc.id)}
        className={`relative cursor-pointer group flex flex-col transition-all duration-250 h-full p-4 sm:p-5 rounded-2xl border ${
          isSelected
            ? "bg-linear-to-br from-[#162238] to-[#0B1221] border-slate-800 shadow-lg shadow-[#0B1221]/25 scale-[0.99]"
            : isPinned
              ? "bg-white border-[#0B1221]/35 hover:border-[#0B1221]/70 hover:shadow-md hover:-translate-y-0.5"
              : "bg-white border-slate-200/80 hover:border-slate-300 hover:shadow-md hover:-translate-y-0.5"
        }`}
      >
        {/* Top Row: Doc Icon + Pin & Checkmark Controls */}
        <div className="flex items-start justify-between mb-3.5">
          <div
            className={`w-9 h-9 rounded-xl flex items-center justify-center transition-colors duration-250 ${
              isSelected
                ? "bg-white/15 text-white"
                : "bg-slate-100/90 text-slate-600 group-hover:bg-slate-200/80 group-hover:text-[#0B1221]"
            }`}
          >
            <svg
              className="w-4.5 h-4.5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              strokeWidth="1.6"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m2.25 0H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z"
              />
            </svg>
          </div>

          <div className="flex items-center gap-1.5">
            {/* Pin / Unpin Button */}
            <button
              type="button"
              onClick={(e) => handleTogglePin(e, doc.id)}
              title={isPinned ? "Unpin template" : "Pin template to top"}
              className={`w-7 h-7 rounded-lg flex items-center justify-center transition-all duration-200 cursor-pointer ${
                isSelected
                  ? isPinned
                    ? "bg-white text-[#0B1221] shadow-sm"
                    : "text-white/75 hover:bg-white/15 hover:text-white"
                  : isPinned
                    ? "bg-slate-200/80 text-[#0B1221]"
                    : "text-slate-300 hover:text-[#0B1221] hover:bg-slate-100"
              }`}
            >
              <svg
                className="w-3.5 h-3.5"
                viewBox="0 0 24 24"
                fill={isPinned ? "currentColor" : "none"}
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M12 17v5" />
                <path d="M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H8a2 2 0 0 0 0 4 1 1 0 0 1 1 1z" />
              </svg>
            </button>

            {/* Selected Checkmark */}
            {isSelected && (
              <div className="w-7 h-7 bg-white text-[#0B1221] rounded-full flex items-center justify-center shadow-sm">
                <svg
                  className="w-3.5 h-3.5"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2.8"
                    d="M5 13l4 4L19 7"
                  />
                </svg>
              </div>
            )}
          </div>
        </div>

        <h3
          className={`font-questrial text-base sm:text-lg leading-snug tracking-tight mb-1.5 transition-colors duration-250 ${
            isSelected ? "text-white" : "text-[#0F172A]"
          }`}
        >
          {doc.title}
        </h3>
        <p
          className={`font-questrial text-xs sm:text-[13px] leading-relaxed transition-colors duration-250 ${
            isSelected ? "text-white/80" : "text-slate-500"
          }`}
        >
          {doc.description}
        </p>
      </div>
    );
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
          .custom-slim-scroll::-webkit-scrollbar-thumb:hover { background-color: rgba(100, 116, 139, 0.7); }

          @keyframes slide-in-top {
            0% { transform: translateY(-16px); opacity: 0; }
            100% { transform: translateY(0); opacity: 1; }
          }
          .animate-toast { animation: slide-in-top 0.35s cubic-bezier(0.16, 1, 0.3, 1) forwards; }

          .animate-on-scroll {
            opacity: 0;
            transform: translateY(16px);
            transition: opacity 0.5s cubic-bezier(0.16, 1, 0.3, 1), transform 0.5s cubic-bezier(0.16, 1, 0.3, 1);
          }
          .animate-on-scroll.is-visible {
            opacity: 1;
            transform: translateY(0);
          }

          @keyframes fadeInUp {
            0% { opacity: 0; transform: translateY(12px); }
            100% { opacity: 1; transform: translateY(0); }
          }
          .hero-reveal { animation: fadeInUp 0.55s cubic-bezier(0.16, 1, 0.3, 1) both; }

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
          .btn-premium:hover {
            background: linear-gradient(180deg, #1d2d4a 0%, #0f1a2e 100%);
            box-shadow:
              inset 0 1px 0 rgba(255, 255, 255, 0.18),
              0 10px 22px -6px rgba(11, 18, 33, 0.42);
            transform: translateY(-1px);
          }
          .btn-premium:hover::after {
            transform: translateX(120%);
          }
          .btn-premium:active {
            transform: translateY(0) scale(0.98);
          }
        `}
      </style>

      {/* Error Toast */}
      {showError && (
        <div className="fixed top-6 left-1/2 -translate-x-1/2 z-50 animate-toast font-questrial">
          <div className="bg-red-600 text-white px-5 py-3 shadow-2xl shadow-red-600/30 flex items-center gap-2.5 border border-red-400/50 rounded-xl">
            <svg
              className="w-4.5 h-4.5 shrink-0"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
            <span className="text-sm">
              Please select at least one document.
            </span>
          </div>
        </div>
      )}

      {/* Main Split Container */}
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

        {/* Subtle Ambient Vignette */}
        <div
          className="absolute inset-0 z-0 pointer-events-none"
          style={{
            background:
              "radial-gradient(circle at 30% 45%, rgba(255,255,255,0.03) 0%, rgba(0,0,0,0.28) 100%)",
          }}
        />

        {/* ========================================================= */}
        {/* LEFT HERO PANEL (DESKTOP)                                 */}
        {/* ========================================================= */}
        <div className="hidden lg:flex relative z-10 w-[44%] xl:w-[45%] h-full flex-col justify-between px-12 xl:px-16 py-6">
          <div className="h-16 flex items-center justify-between">
            <button
              type="button"
              onClick={() => navigate("/")}
              title="Back to Dashboard"
              className="cursor-pointer group flex items-center"
            >
              <img
                src={whiteLogo}
                alt="Draftonaut"
                className="block shrink-0 h-13 xl:h-15 w-auto max-w-60 object-contain object-left group-hover:opacity-85 transition-opacity select-none"
              />
            </button>
          </div>

          <div className="my-auto pr-4">
            <h1 className="text-white text-5xl xl:text-[4.25rem] leading-[1.06] tracking-tight font-normal hero-reveal drop-shadow-[0_4px_24px_rgba(0,0,0,0.25)]">
              Draft Legal
              <br />
              Templates in
              <br />
              Seconds.
            </h1>
            <p
              className="text-white/80 text-base xl:text-[17px] leading-relaxed mt-5 max-w-md hero-reveal"
              style={{ animationDelay: "0.12s" }}
            >
              Say goodbye to manual paperwork. Select standalone agreements or
              combine bundles to generate court-ready drafts instantly.
            </p>
          </div>

          <div className="pb-2">
            <button
              type="button"
              onClick={() => navigate("/")}
              className="group inline-flex items-center gap-2 text-xs sm:text-sm text-white/85 hover:text-white bg-white/8 hover:bg-white/15 backdrop-blur-md border border-white/[0.14] px-4 py-2 rounded-xl transition-all cursor-pointer"
            >
              <svg
                className="w-4 h-4 transition-transform duration-200 group-hover:-translate-x-0.5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                strokeWidth="1.8"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M19 12H5M11 6l-6 6 6 6"
                />
              </svg>
              <span>Back to AI Workspace</span>
            </button>
          </div>
        </div>

        {/* ========================================================= */}
        {/* RIGHT TEMPLATES WORKSPACE                                 */}
        {/* ========================================================= */}
        <div className="relative z-20 w-full lg:w-[56%] xl:w-[55%] h-full flex flex-col bg-white/97 backdrop-blur-2xl shadow-2xl lg:rounded-l-[1.75rem] overflow-hidden border-l border-white/40">
          {/* Mobile Header */}
          <div className="lg:hidden w-full bg-[#061229] px-5 py-3.5 flex items-center justify-between shrink-0">
            <button
              type="button"
              onClick={() => navigate("/")}
              className="flex items-center cursor-pointer"
            >
              <img
                src={whiteLogo}
                alt="Draftonaut"
                className="h-9 w-auto object-contain object-left"
              />
            </button>
            <button
              type="button"
              onClick={() => navigate("/")}
              className="text-xs text-white/90 bg-white/10 hover:bg-white/20 px-3.5 py-1.5 rounded-xl transition-colors cursor-pointer"
            >
              Back
            </button>
          </div>

          {/* Sticky Top Header & Search Bar */}
          <div className="px-5 sm:px-8 lg:px-10 pt-6 pb-4 border-b border-slate-100 bg-white/90 backdrop-blur-xl shrink-0">
            <div className="flex items-center justify-between gap-3 mb-4">
              <div>
                <h2 className="text-2xl sm:text-[1.7rem] text-[#0F172A] tracking-tight">
                  Select Legal Templates
                </h2>
                <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                  Pick a standalone deed or bundle multiple CIDCO forms
                </p>
              </div>
              {selectedDocs.length > 0 && (
                <button
                  type="button"
                  onClick={() => setSelectedDocs([])}
                  className="text-xs text-slate-600 hover:text-red-600 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-red-50 transition-colors cursor-pointer shrink-0"
                >
                  Clear ({selectedDocs.length})
                </button>
              )}
            </div>

            {/* Search Input */}
            <div className="relative">
              <div className="absolute inset-y-0 left-0 flex items-center pl-4 pointer-events-none">
                <svg
                  className="w-4.5 h-4.5 text-slate-400"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                  strokeWidth="1.8"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                  />
                </svg>
              </div>
              <input
                type="text"
                className="font-questrial block w-full h-11 pl-11 pr-10 text-sm sm:text-[15px] text-[#0F172A] border border-slate-200/90 rounded-xl bg-slate-50/70 focus:bg-white focus:border-[#0B1221] focus:ring-2 focus:ring-[#0B1221]/10 outline-none transition-all placeholder:text-slate-400"
                placeholder="Search templates (e.g., MOU, Affidavit, CIDCO, प्रपत्र...)"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  className="absolute inset-y-0 right-0 flex items-center pr-3.5 text-slate-400 hover:text-slate-700 cursor-pointer"
                >
                  <svg
                    className="w-4.5 h-4.5"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                    strokeWidth="2"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M6 18L18 6M6 6l12 12"
                    />
                  </svg>
                </button>
              )}
            </div>
          </div>

          {/* Scrollable Templates Grid */}
          <div className="flex-1 overflow-y-auto custom-slim-scroll px-5 sm:px-8 lg:px-10 py-6 space-y-8">
            {/* PINNED TEMPLATES SECTION */}
            {pinnedList.length > 0 && (
              <div>
                <div className="flex items-center justify-between mb-3.5">
                  <h3 className="text-xs uppercase tracking-widest text-[#0B1221] flex items-center gap-1.5">
                    <svg
                      className="w-3.5 h-3.5"
                      viewBox="0 0 24 24"
                      fill="currentColor"
                      stroke="currentColor"
                      strokeWidth="1.5"
                    >
                      <path d="M12 17v5" />
                      <path d="M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H8a2 2 0 0 0 0 4 1 1 0 0 1 1 1z" />
                    </svg>
                    Pinned Templates ({pinnedList.length})
                  </h3>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  {pinnedList.map((doc) => (
                    <div key={doc.id} className="relative h-full">
                      {renderDocumentCard(doc, selectedDocs.includes(doc.id))}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* VERIFIED FORMATS SECTION (UNLOCKED VIA SECRET KEYWORD) */}
            {unpinnedVerifiedDocs.length > 0 && (
              <div className="hero-reveal p-4 rounded-2xl bg-amber-50/40 border border-amber-200/70">
                <div className="flex items-center justify-between mb-3.5">
                  <h3 className="text-xs uppercase tracking-widest text-amber-800 flex items-center gap-1.5">
                    <svg
                      className="w-4 h-4 text-amber-600"
                      viewBox="0 0 24 24"
                      fill="currentColor"
                    >
                      <path
                        fillRule="evenodd"
                        d="M8.603 3.799A4.49 4.49 0 0112 2.25c1.357 0 2.573.6 3.397 1.549a4.49 4.49 0 013.498 1.307 4.491 4.491 0 011.307 3.497A4.49 4.49 0 0121.75 12a4.49 4.49 0 01-1.549 3.397 4.491 4.491 0 01-1.307 3.497 4.491 4.491 0 01-3.497 1.307A4.49 4.49 0 0112 21.75a4.49 4.49 0 01-3.397-1.549 4.49 4.49 0 01-3.498-1.306 4.491 4.491 0 01-1.307-3.498A4.49 4.49 0 012.25 12c0-1.357.6-2.573 1.549-3.397a4.49 4.49 0 011.307-3.497 4.49 4.49 0 013.497-1.307zm7.007 6.387a.75.75 0 10-1.22-.872l-3.236 4.53L9.53 12.22a.75.75 0 00-1.06 1.06l2.25 2.25a.75.75 0 001.14-.094l3.75-5.25z"
                        clipRule="evenodd"
                      />
                    </svg>
                    Verified Formats
                  </h3>
                  <span className="text-[11px] text-amber-700 bg-amber-100/90 px-2.5 py-0.5 rounded-full border border-amber-300/60">
                    Unlocked
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  {unpinnedVerifiedDocs.map((doc) => (
                    <div key={doc.id} className="relative h-full">
                      {renderDocumentCard(doc, selectedDocs.includes(doc.id))}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* STANDALONE AGREEMENTS (excluding secret/verified docs) */}
            {unpinnedDocuments.filter(
              (doc) => doc.type === "standalone" && !doc.secretKeyword,
            ).length > 0 && (
              <div>
                <h3 className="text-xs uppercase tracking-widest text-slate-400 mb-3.5 animate-on-scroll">
                  Standalone Agreements
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  {unpinnedDocuments
                    .filter(
                      (doc) => doc.type === "standalone" && !doc.secretKeyword,
                    )
                    .map((doc, index) => (
                      <div
                        key={doc.id}
                        className="animate-on-scroll relative h-full"
                        style={{ transitionDelay: `${(index % 4) * 0.05}s` }}
                      >
                        {renderDocumentCard(doc, selectedDocs.includes(doc.id))}
                      </div>
                    ))}
                </div>
              </div>
            )}

            {/* BUNDLE DOCUMENTS */}
            {unpinnedDocuments.filter((doc) => doc.type === "groupable")
              .length > 0 && (
              <div className="pt-2 border-t border-slate-100">
                <div className="flex justify-between items-center mb-3.5 animate-on-scroll">
                  <h3 className="text-xs uppercase tracking-widest text-slate-400">
                    Bundle Documents
                  </h3>
                  <label className="flex items-center gap-2 text-xs sm:text-sm text-[#0B1221] cursor-pointer hover:text-slate-700 transition-colors select-none">
                    <input
                      type="checkbox"
                      className="w-4 h-4 accent-[#0B1221] cursor-pointer rounded"
                      checked={
                        groupableDocs.length > 0 &&
                        groupableDocs.every((doc) => selectedDocs.includes(doc))
                      }
                      onChange={(e) => handleAllDocs(e.target.checked)}
                    />
                    Select All
                  </label>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  {unpinnedDocuments
                    .filter((doc) => doc.type === "groupable")
                    .map((doc, index) => (
                      <div
                        key={doc.id}
                        className="animate-on-scroll relative h-full"
                        style={{ transitionDelay: `${(index % 4) * 0.05}s` }}
                      >
                        {renderDocumentCard(doc, selectedDocs.includes(doc.id))}
                      </div>
                    ))}
                </div>
              </div>
            )}

            {/* CIDCO 12.5% SCHEME MARATHI BUNDLE */}
            {unpinnedDocuments.filter((doc) => doc.type === "cidco125").length >
              0 && (
              <div className="pt-2 border-t border-slate-100">
                <div className="flex justify-between items-center mb-3.5 animate-on-scroll">
                  <h3 className="text-xs uppercase tracking-widest text-slate-400">
                    CIDCO 12.5% Scheme Bundle (Marathi)
                  </h3>
                  <label className="flex items-center gap-2 text-xs sm:text-sm text-[#0B1221] cursor-pointer hover:text-slate-700 transition-colors select-none">
                    <input
                      type="checkbox"
                      className="w-4 h-4 accent-[#0B1221] cursor-pointer rounded"
                      checked={
                        cidco125Docs.length > 0 &&
                        cidco125Docs.every((doc) => selectedDocs.includes(doc))
                      }
                      onChange={(e) => handleAllCidco125(e.target.checked)}
                    />
                    Select All
                  </label>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  {unpinnedDocuments
                    .filter((doc) => doc.type === "cidco125")
                    .map((doc, index) => (
                      <div
                        key={doc.id}
                        className="animate-on-scroll relative h-full"
                        style={{ transitionDelay: `${(index % 4) * 0.05}s` }}
                      >
                        {renderDocumentCard(doc, selectedDocs.includes(doc.id))}
                      </div>
                    ))}
                </div>
              </div>
            )}

            {/* GIFT DEED TEMPLATES */}
            {unpinnedDocuments.filter((doc) => doc.type === "giftDeed").length >
              0 && (
              <div className="pt-2 border-t border-slate-100">
                <h3 className="text-xs uppercase tracking-widest text-slate-400 mb-3.5 animate-on-scroll">
                  Gift Deed Templates
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  {unpinnedDocuments
                    .filter((doc) => doc.type === "giftDeed")
                    .map((doc, index) => (
                      <div
                        key={doc.id}
                        className="animate-on-scroll relative h-full"
                        style={{ transitionDelay: `${(index % 4) * 0.05}s` }}
                      >
                        {renderDocumentCard(doc, selectedDocs.includes(doc.id))}
                      </div>
                    ))}
                </div>
              </div>
            )}

            {/* EMPTY SEARCH STATE */}
            {filteredDocuments.length === 0 && (
              <div className="text-center py-12 text-slate-500 bg-slate-50 rounded-2xl border border-slate-200/70 p-8">
                <svg
                  className="w-10 h-10 mx-auto mb-3 text-slate-300"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="1.6"
                    d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
                <p className="text-sm sm:text-base">
                  No documents found matching "{searchQuery}"
                </p>
              </div>
            )}
          </div>

          {/* Sticky Bottom CTA Bar */}
          <div className="px-5 sm:px-8 lg:px-10 py-4 border-t border-slate-100 bg-white/95 backdrop-blur-xl shrink-0">
            <button
              type="button"
              onClick={handleContinue}
              className={`group w-full py-3.5 sm:py-4 rounded-xl text-sm sm:text-base tracking-wide transition-all flex justify-center items-center gap-2.5 cursor-pointer select-none ${
                selectedDocs.length > 0
                  ? "btn-premium border border-slate-800/80 text-white"
                  : "bg-slate-100 text-slate-400 border border-slate-200 hover:bg-slate-200/70"
              }`}
            >
              <span className="relative z-10">
                Continue with {selectedDocs.length} Document
                {selectedDocs.length !== 1 ? "s" : ""}
              </span>
              <svg
                className="relative z-10 w-4.5 h-4.5 transition-transform duration-300 ease-out group-hover:translate-x-1"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                strokeWidth="2"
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

export default AllDocuments;
