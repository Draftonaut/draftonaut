import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import bgImage from "../assets/pcbg.png";
import logo from "../assets/logo.png";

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
    // HIDDEN DOCUMENTS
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
      // Show normal docs + any secret doc that the user has pinned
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

  const groupableDocs = availableDocuments
    .filter((doc) => doc.type === "groupable")
    .map((doc) => doc.id);

  const cidco125Docs = availableDocuments
    .filter((doc) => doc.type === "cidco125")
    .map((doc) => doc.id);

  const gradientStyle = {
    backgroundColor: "#8D81F2",
    backgroundImage:
      "linear-gradient(311deg, rgba(141, 129, 242, 1) 0%, rgba(255, 255, 255, 1) 100%)",
  };

  useEffect(() => {
    const observerOptions = {
      root: null,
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
    } else {
      localStorage.removeItem("agreementFormat");
      navigate("/document-generator");
    }
  };

  const renderDocumentCard = (doc, isSelected) => {
    const isPinned = pinnedDocs.includes(doc.id);
    const cardStyle = isSelected
      ? {
          backgroundImage:
            "linear-gradient(178deg, rgba(166, 133, 237, 1) 0%, rgba(255, 255, 255, 1) 100%)",
        }
      : {};

    return (
      <div
        onClick={() => handleChange(doc.id)}
        style={cardStyle}
        className={`relative cursor-pointer group flex flex-col transition-all duration-300 h-full p-4 sm:p-5 rounded-none border-[0.5px] ${
          isSelected
            ? "border-transparent shadow-xl shadow-[#a685ed]/40 scale-[0.98]"
            : isPinned
              ? "bg-white border-[#a685ed]/60 hover:border-[#8D81F2] hover:shadow-lg hover:-translate-y-0.5"
              : "bg-white border-slate-200 hover:border-slate-300 hover:shadow-lg hover:-translate-y-0.5"
        }`}
      >
        {/* Top Row: Doc Icon + Pin & Checkmark Controls */}
        <div className="flex items-start justify-between mb-3 sm:mb-4">
          <div
            className={`${isSelected ? "text-white" : "text-slate-400 group-hover:text-[#a685ed]"}`}
          >
            <svg
              className="w-5 h-5 sm:w-6 sm:h-6 transition-colors duration-300"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              strokeWidth="1.5"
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
              className={`p-1.5 transition-all duration-200 cursor-pointer ${
                isSelected
                  ? isPinned
                    ? "bg-white text-[#6253da] shadow-sm"
                    : "text-white/80 hover:bg-white/20 hover:text-white"
                  : isPinned
                    ? "bg-[#6253da]/10 text-[#6253da]"
                    : "text-slate-300 hover:text-[#6253da] hover:bg-slate-100"
              }`}
            >
              <svg
                className="w-3.5 h-3.5 sm:w-4 sm:h-4"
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
              <div className="bg-white text-[#a685ed] rounded-none p-1 shadow-md">
                <svg
                  className="w-3.5 h-3.5 sm:w-4 sm:h-4"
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
        </div>

        <h3
          className={`font-['Barlow_Condensed',sans-serif] font-medium text-2xl sm:text-[1.7rem] leading-tight tracking-wide mb-1.5 sm:mb-2 transition-colors duration-300 ${
            isSelected ? "text-white" : "text-slate-900"
          }`}
        >
          {doc.title}
        </h3>
        <p
          className={`font-poppins text-[10px] sm:text-[0.8rem] leading-relaxed transition-colors duration-300 ${
            isSelected ? "text-slate-800 font-light" : "text-slate-500"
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
          @import url('https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@300;400;500;600;700&family=Poppins:wght@300;400;500;600&display=swap');

          .font-futura { font-family: "Futura PT", system-ui, -apple-system, sans-serif; }
          .font-poppins { font-family: 'Poppins', sans-serif; }
          .font-pp-agrandir { font-family: 'PP Agrandir', "Futura PT", system-ui, sans-serif; }
          .custom-slim-scroll::-webkit-scrollbar { width: 6px; }
          .custom-slim-scroll::-webkit-scrollbar-track { background: transparent; }
          .custom-slim-scroll::-webkit-scrollbar-thumb { background-color: rgba(203, 213, 225, 0.8); border-radius: 0px; }
          .custom-slim-scroll::-webkit-scrollbar-thumb:hover { background-color: rgba(148, 163, 184, 0.9); }
          @keyframes slide-in-top { 0% { transform: translateY(20px); opacity: 0; } 100% { transform: translateY(0); opacity: 1; } }
          .animate-toast { animation: slide-in-top 0.4s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
          .animate-on-scroll { opacity: 0; transform: translateY(40px); transition: opacity 0.8s cubic-bezier(0.2, 0.8, 0.2, 1), transform 0.8s cubic-bezier(0.2, 0.8, 0.2, 1); }
          .animate-on-scroll.is-visible { opacity: 1; transform: translateY(0); }
          @keyframes clipReveal { 0% { clip-path: polygon(0 0, 0 0, 0 100%, 0 100%); } 100% { clip-path: polygon(0 0, 100% 0, 100% 100%, 0 100%); } }
          .clip-type { display: block; clip-path: polygon(0 0, 0 0, 0 100%, 0 100%); white-space: normal; }
          .type-1 { animation: clipReveal 0.6s cubic-bezier(0.16, 1, 0.3, 1) 0.2s forwards; white-space: nowrap; }
          .type-2 { animation: clipReveal 0.6s cubic-bezier(0.16, 1, 0.3, 1) 0.5s forwards; white-space: nowrap; }
          .type-3 { animation: clipReveal 0.6s cubic-bezier(0.16, 1, 0.3, 1) 0.8s forwards; white-space: nowrap; }
          .type-4 { animation: clipReveal 0.6s cubic-bezier(0.16, 1, 0.3, 1) 1.1s forwards; }
        `}
      </style>

      {showError && (
        <div className="fixed top-8 left-1/2 -translate-x-1/2 z-100 animate-toast font-futura">
          <div className="bg-red-500 text-white px-6 py-3.5 shadow-xl shadow-red-500/20 flex items-center gap-3 border border-red-400 rounded-none">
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
            <span className="font-poppins font-medium text-sm md:text-base">
              Please select at least one document.
            </span>
          </div>
        </div>
      )}

      <div className="fixed inset-0 w-full overflow-hidden font-futura flex">
        <div
          className="absolute inset-0 z-0"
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
            className="absolute top-12 left-16 xl:left-22 h-12 lg:h-14 object-contain"
          />
          <div className="flex flex-col items-start text-[#0169fe] text-[3rem] sm:text-[3.5rem] md:text-[6rem] lg:text-[7.5rem] xl:text-[7.5rem] leading-[0.85] tracking-normal font-barlow-condensed font-light uppercase">
            <span className="clip-type type-1">DRAFT</span>
            <span className="clip-type type-2">IN</span>
            <span className="clip-type type-3">SECONDS</span>
          </div>
          <p className="font-poppins text-[0.75rem] md:text-[1.1rem] lg:text-[1.1rem] leading-snug font-light mt-4 md:mt-5 clip-type type-4 text-[#0169fe] opacity-90 tracking-wide max-w-sm md:max-w-md lg:max-w-lg whitespace-normal drop-shadow-sm">
            Say goodbye to manual paperwork. Generate flawless &amp; accurate,
            customized agreements instantly.
          </p>
        </div>

        <div className="absolute right-0 top-0 h-full w-full lg:w-1/2 z-20 flex flex-col bg-white/95 backdrop-blur-md shadow-2xl overflow-y-auto custom-slim-scroll border-l border-slate-200/50">
          <div
            className="w-full flex justify-center lg:hidden py-4 shadow-sm shrink-0"
            style={gradientStyle}
          >
            <img
              src={logo}
              alt="Logo"
              className="h-10 object-contain brightness-0 invert"
            />
          </div>

          <div className="w-full flex flex-col px-5 sm:px-10 lg:px-12 max-w-5xl mx-auto pt-4 lg:pt-6 pb-12">
            <div className="mb-3 flex items-center gap-2 animate-on-scroll">
              <h1 className="font-pp-agrandir text-2xl sm:text-3xl font-medium text-slate-900 tracking-tight">
                Select your Legal Templates
              </h1>
            </div>

            <div className="relative mb-6 animate-on-scroll">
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
                className="font-pp-agrandir block w-full p-4 pl-10 text-sm text-slate-900 border-[0.5px] border-slate-200 rounded-none bg-white focus:ring-[#8D81F2] focus:border-[#8D81F2] outline-none transition-all shadow-sm placeholder-slate-400"
                placeholder="Search templates (e.g., MOU, Affidavit, CIDCO, प्रपत्र...)"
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

            {/* PINNED TEMPLATES SECTION (ALWAYS AT TOP) */}
            {pinnedList.length > 0 && (
              <>
                <div className="mb-8">
                  <div className="flex items-center justify-between mb-4 animate-on-scroll is-visible">
                    <h2 className="font-pp-agrandir text-xs sm:text-sm font-semibold text-[#6253da] uppercase tracking-wider flex items-center gap-1.5">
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
                    </h2>
                  </div>
                  <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:gap-5">
                    {pinnedList.map((doc) => (
                      <div key={doc.id} className="relative h-full">
                        {renderDocumentCard(doc, selectedDocs.includes(doc.id))}
                      </div>
                    ))}
                  </div>
                </div>
                <div className="w-full h-px bg-slate-200/60 mb-8"></div>
              </>
            )}

            {unpinnedDocuments.filter((doc) => doc.type === "standalone")
              .length > 0 && (
              <div className="mb-8">
                <h2 className="font-pp-agrandir animate-on-scroll text-xs sm:text-sm font-medium text-[#6253da] uppercase tracking-wider mb-4">
                  Standalone Agreements
                </h2>
                <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:gap-5">
                  {unpinnedDocuments
                    .filter((doc) => doc.type === "standalone")
                    .map((doc, index) => (
                      <div
                        key={doc.id}
                        className="animate-on-scroll relative h-full"
                        style={{ transitionDelay: `${(index % 4) * 0.1}s` }}
                      >
                        {renderDocumentCard(doc, selectedDocs.includes(doc.id))}
                      </div>
                    ))}
                </div>
              </div>
            )}

            {unpinnedDocuments.filter((doc) => doc.type === "groupable")
              .length > 0 && (
              <>
                <div className="w-full h-px bg-slate-200/60 mb-8 animate-on-scroll"></div>
                <div className="mb-6">
                  <div className="flex justify-between items-end mb-4 animate-on-scroll">
                    <h2 className="font-pp-agrandir text-xs sm:text-sm font-medium text-[#6253da] uppercase tracking-wider">
                      Bundle Documents
                    </h2>
                    <label className="font-poppins flex items-center gap-2 text-xs sm:text-sm font-semibold text-[#5a4dd6] cursor-pointer hover:text-[#4233bd] transition-colors">
                      <input
                        type="checkbox"
                        className="w-4 h-4 accent-[#a685ed] cursor-pointer rounded-none border-slate-300"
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
                  <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:gap-5">
                    {unpinnedDocuments
                      .filter((doc) => doc.type === "groupable")
                      .map((doc, index) => (
                        <div
                          key={doc.id}
                          className="animate-on-scroll relative h-full"
                          style={{ transitionDelay: `${(index % 4) * 0.1}s` }}
                        >
                          {renderDocumentCard(
                            doc,
                            selectedDocs.includes(doc.id),
                          )}
                        </div>
                      ))}
                  </div>
                </div>
              </>
            )}

            {/* CIDCO 12.5% SCHEME MARATHI BUNDLE SECTION */}
            {unpinnedDocuments.filter((doc) => doc.type === "cidco125").length >
              0 && (
              <>
                <div className="w-full h-px bg-slate-200/60 mb-8 animate-on-scroll"></div>
                <div className="mb-6">
                  <div className="flex justify-between items-end mb-4 animate-on-scroll">
                    <h2 className="font-pp-agrandir text-xs sm:text-sm font-medium text-[#6253da] uppercase tracking-wider">
                      CIDCO 12.5% Scheme Bundle (Marathi)
                    </h2>
                    <label className="font-poppins flex items-center gap-2 text-xs sm:text-sm font-semibold text-[#5a4dd6] cursor-pointer hover:text-[#4233bd] transition-colors">
                      <input
                        type="checkbox"
                        className="w-4 h-4 accent-[#a685ed] cursor-pointer rounded-none border-slate-300"
                        checked={
                          cidco125Docs.length > 0 &&
                          cidco125Docs.every((doc) =>
                            selectedDocs.includes(doc),
                          )
                        }
                        onChange={(e) => handleAllCidco125(e.target.checked)}
                      />
                      Select All
                    </label>
                  </div>
                  <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:gap-5">
                    {unpinnedDocuments
                      .filter((doc) => doc.type === "cidco125")
                      .map((doc, index) => (
                        <div
                          key={doc.id}
                          className="animate-on-scroll relative h-full"
                          style={{ transitionDelay: `${(index % 4) * 0.1}s` }}
                        >
                          {renderDocumentCard(
                            doc,
                            selectedDocs.includes(doc.id),
                          )}
                        </div>
                      ))}
                  </div>
                </div>
              </>
            )}

            {unpinnedDocuments.filter((doc) => doc.type === "giftDeed").length >
              0 && (
              <>
                <div className="w-full h-px bg-slate-200/60 mb-8 animate-on-scroll"></div>
                <div className="mb-8">
                  <h2 className="font-pp-agrandir animate-on-scroll text-xs sm:text-sm font-medium text-[#6253da] uppercase tracking-wider mb-4">
                    Gift Deed Template
                  </h2>
                  <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:gap-5">
                    {unpinnedDocuments
                      .filter((doc) => doc.type === "giftDeed")
                      .map((doc, index) => (
                        <div
                          key={doc.id}
                          className="animate-on-scroll relative h-full"
                          style={{ transitionDelay: `${(index % 4) * 0.1}s` }}
                        >
                          {renderDocumentCard(
                            doc,
                            selectedDocs.includes(doc.id),
                          )}
                        </div>
                      ))}
                  </div>
                </div>
              </>
            )}

            {filteredDocuments.length === 0 && (
              <div className="text-center py-10 text-slate-500 animate-on-scroll bg-slate-50 rounded-none border-[0.5px] border-slate-200 p-8">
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
                <p className="font-poppins">
                  No documents found matching "{searchQuery}"
                </p>
              </div>
            )}

            <div
              className="mt-8 pt-6 border-t border-slate-200 animate-on-scroll"
              style={{ transitionDelay: "0.2s" }}
            >
              <button
                type="button"
                onClick={handleContinue}
                style={gradientStyle}
                className="font-pp-agrandir w-full text-white py-4 md:py-5 rounded-none text-sm sm:text-base md:text-lg font-medium transition-all shadow-lg hover:shadow-xl hover:shadow-[#8D81F2]/20 hover:opacity-95 active:scale-[0.98] flex justify-center items-center gap-2"
              >
                CONTINUE WITH {selectedDocs.length} DOCUMENT
                {selectedDocs.length !== 1 ? "S" : ""}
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
