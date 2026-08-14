import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import logo from "../assets/logoblue.png";
import bgImage from "../assets/formbg.webp";
import { willTemplate } from "../templates/willTemplate";

// =========================================================================
// DATE FORMATTER ENGINE
// =========================================================================
const formatLegalDate = (dateString) => {
  if (!dateString) return "";
  const [year, month, day] = dateString.split("-");
  if (!year || !month || !day) return dateString;

  const dateObj = new Date(year, parseInt(month) - 1, day);
  const dayNum = dateObj.getDate();
  const monthName = dateObj.toLocaleString("en-US", { month: "long" });
  const yearNum = dateObj.getFullYear();

  const getOrdinalSuffix = (n) => {
    if (n > 3 && n < 21) return "th";
    switch (n % 10) {
      case 1:
        return "st";
      case 2:
        return "nd";
      case 3:
        return "rd";
      default:
        return "th";
    }
  };
  return `${dayNum}${getOrdinalSuffix(dayNum)} day of ${monthName}, ${yearNum}`;
};

// =========================================================================
// 1. REUSABLE PREMIUM INPUT COMPONENTS
// =========================================================================
const InputField = ({
  label,
  type = "text",
  name,
  value,
  onChange,
  placeholder,
  className = "",
  readOnly = false,
  dateDisplayFormat = "standard",
}) => {
  if (type === "date" && dateDisplayFormat === "legal") {
    const displayValue = formatLegalDate(value);
    return (
      <div className={className}>
        <label className="block mb-1.5 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
          {label}
        </label>
        <div className="relative">
          <input
            type="text"
            value={displayValue || ""}
            readOnly
            placeholder={placeholder || "Select a date..."}
            className="w-full h-11 px-4 text-sm border border-slate-200 bg-slate-50 text-slate-800 outline-none rounded-none cursor-pointer focus:bg-white focus:border-[#8D81F2] transition-all duration-200"
          />
          <svg
            className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-[#8D81F2] pointer-events-none"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
            />
          </svg>
          <input
            type="date"
            name={name}
            value={value}
            onChange={onChange}
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
          />
        </div>
      </div>
    );
  }

  if (type === "textarea") {
    return (
      <div className={className}>
        <label className="block mb-1.5 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
          {label}
        </label>
        <textarea
          name={name}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          readOnly={readOnly}
          rows={3}
          className={`w-full p-4 text-sm border text-slate-800 outline-none rounded-none transition-all duration-200 resize-none ${
            readOnly
              ? "bg-slate-100 border-slate-200 text-slate-400 cursor-not-allowed font-semibold"
              : "bg-slate-50 border-slate-200 focus:bg-white focus:border-[#8D81F2] focus:ring-4 focus:ring-[#8D81F2]/10 hover:border-slate-300"
          }`}
        />
      </div>
    );
  }

  return (
    <div className={className}>
      <label className="block mb-1.5 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
        {label}
      </label>
      <input
        type={type}
        name={name}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        readOnly={readOnly}
        className={`w-full h-11 px-4 text-sm border text-slate-800 outline-none rounded-none transition-all duration-200 ${
          readOnly
            ? "bg-slate-100 border-slate-200 text-slate-400 cursor-not-allowed font-semibold"
            : "bg-slate-50 border-slate-200 focus:bg-white focus:border-[#8D81F2] focus:ring-4 focus:ring-[#8D81F2]/10 hover:border-slate-300"
        }`}
      />
    </div>
  );
};

const SelectField = ({
  label,
  name,
  value,
  onChange,
  options,
  className = "",
}) => (
  <div className={className}>
    <label className="block mb-1.5 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
      {label}
    </label>
    <select
      name={name}
      value={value}
      onChange={onChange}
      className="w-full h-11 px-4 text-sm border border-slate-200 bg-slate-50 text-slate-800 outline-none rounded-none transition-all duration-200 focus:bg-white focus:border-[#8D81F2] focus:ring-4 focus:ring-[#8D81F2]/10 hover:border-slate-300 cursor-pointer appearance-none"
      style={{
        backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24' stroke='%2364748b'%3E%3Cpath stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='M19 9l-7 7-7-7'%3E%3C/path%3E%3C/svg%3E")`,
        backgroundRepeat: "no-repeat",
        backgroundPosition: "right 1rem center",
        backgroundSize: "1.2em 1.2em",
        paddingRight: "2.5rem",
      }}
    >
      <option value="" disabled>
        Select
      </option>
      {options.map((opt) => (
        <option key={opt} value={opt}>
          {opt}
        </option>
      ))}
    </select>
  </div>
);

// =========================================================================
// 2. MAIN WILL COMPONENT
// =========================================================================
function NewWill() {
  const navigate = useNavigate();
  const scrollRef = useRef(null);

  // Get current Date in YYYY-MM-DD format for default
  const todayISO = new Date().toISOString().split("T")[0];

  const [testatorsAddress, setTestatorsAddress] = useState("");
  const [testators, setTestators] = useState([
    { title: "Mr.", fullName: "", age: "", panCard: "" },
  ]);

  const [purchasersAddress, setPurchasersAddress] = useState("");
  const [purchasers, setPurchasers] = useState([
    { title: "Mr.", fullName: "", age: "" },
  ]);

  const [propertyAddress, setPropertyAddress] = useState("");

  // Single execution date field
  const [executionDate, setExecutionDate] = useState(todayISO);

  const gradientStyle = {
    backgroundColor: "#8D81F2",
    backgroundImage:
      "linear-gradient(311deg, rgba(141, 129, 242, 1) 0%, rgba(255, 255, 255, 1) 100%)",
  };

  const titleOptions = ["Mr.", "Mrs.", "Shri", "Smt.", "Miss"];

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
  }, [purchasers.length, testators.length]);

  const handleArrayChange = (index, e, state, setState) => {
    const updatedArray = state.map((item, i) =>
      i === index ? { ...item, [e.target.name]: e.target.value } : item,
    );
    setState(updatedArray);
  };

  const addField = (state, setState, defaultObject) =>
    setState([...state, defaultObject]);
  const removeField = (index, state, setState) =>
    setState(state.filter((_, i) => i !== index));

  const handleContinue = () => {
    const finalData = {
      testators,
      testatorsAddress,
      purchasers,
      purchasersAddress,
      propertyAddress,
      executionDate,
    };

    const generatedHTML = willTemplate(finalData);

    const documentsArray = [
      {
        title: "Will Document",
        html: generatedHTML,
      },
    ];

    localStorage.setItem("generatedDocuments", JSON.stringify(documentsArray));
    navigate("/document-preview");
  };

  return (
    <div
      className="fixed inset-0 w-full h-full bg-slate-50 overflow-hidden font-futura"
      style={{ fontFamily: "Futura PT, Futura, sans-serif" }}
    >
      <div
        className="absolute inset-0 z-0 hidden lg:block"
        style={{
          backgroundImage: `url(${bgImage})`,
          backgroundSize: "cover",
          backgroundPosition: "center",
          backgroundRepeat: "no-repeat",
        }}
      />
      <div className="hidden lg:block absolute top-6 left-12 z-20">
        <img
          src={logo}
          alt="LegalTech"
          className="h-15 drop-shadow-md cursor-pointer"
          onClick={() => navigate("/")}
        />
      </div>

      <div
        ref={scrollRef}
        className="absolute right-0 top-0 h-full w-full lg:w-1/2 flex flex-col bg-white lg:bg-white/95 lg:backdrop-blur-md lg:border-l border-white/40 z-10 lg:shadow-[-20px_0_40px_rgba(0,0,0,0.1)] overflow-y-auto custom-scrollbar"
      >
        <div
          className="w-full flex justify-center lg:hidden py-2 shadow-sm shrink-0"
          style={gradientStyle}
        >
          <img
            src={logo}
            alt="LegalTech"
            className="h-14 object-contain brightness-0 invert cursor-pointer"
            onClick={() => navigate("/")}
          />
        </div>

        <div className="w-full max-w-3xl mx-auto p-5 md:p-10 lg:p-12 flex flex-col space-y-10 pb-20">
          <div className="border-b border-slate-200 pb-6 text-center lg:text-left pt-2 lg:pt-0 animate-on-scroll">
            <div className="inline-flex items-center justify-center px-3 py-1 mb-4 bg-[#f8f7ff] border border-[#efedff] text-[#8D81F2] text-[10px] font-bold uppercase tracking-widest rounded-none">
              Property Transfer
            </div>
            <h1 className="text-2xl md:text-3xl font-bold text-slate-800 tracking-tight">
              Will Document Generation
            </h1>
            <p className="text-sm text-slate-500 mt-2">
              Fill in the exact details required to legally draft the Will
              document.
            </p>
          </div>

          {/* ================= TESTATORS SECTION ================= */}
          <section>
            <div className="flex items-center justify-between mb-5 animate-on-scroll">
              <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                <span className="w-6 h-6 bg-[#8D81F2] text-white flex items-center justify-center text-xs rounded-none">
                  1
                </span>
                Testator Details (Maker of Will)
              </h2>
            </div>

            <div className="p-4 md:p-5 mb-5 bg-slate-50 border border-slate-200 rounded-none animate-on-scroll">
              <InputField
                label="Testators' Common Residential Address"
                type="textarea"
                name="testatorsAddress"
                value={testatorsAddress}
                onChange={(e) => setTestatorsAddress(e.target.value)}
                placeholder="e.g., Flat No. 201, 2nd Floor..."
              />
            </div>

            <div className="space-y-4">
              {testators.map((testator, index) => (
                <div
                  key={`testator-${index}`}
                  className="relative p-5 md:p-6 bg-white border border-slate-200 shadow-sm transition hover:border-[#8D81F2]/40 rounded-none animate-on-scroll"
                  style={{ transitionDelay: `${index * 0.1}s` }}
                >
                  {testators.length > 1 && (
                    <button
                      onClick={() =>
                        removeField(index, testators, setTestators)
                      }
                      className="absolute top-4 right-4 text-[10px] bg-red-50 text-red-600 px-2 py-1 hover:bg-red-100 font-bold uppercase tracking-wider transition rounded-none"
                    >
                      Remove
                    </button>
                  )}
                  <h3 className="text-xs font-bold text-[#8D81F2] mb-4 uppercase tracking-wider">
                    TESTATOR #{index + 1}
                  </h3>

                  {/* NEW 4-COLUMN HORIZONTAL GRID MATCHING SCREENSHOT */}
                  <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 sm:gap-4">
                    <SelectField
                      label="TITLE"
                      name="title"
                      value={testator.title}
                      onChange={(e) =>
                        handleArrayChange(index, e, testators, setTestators)
                      }
                      options={titleOptions}
                      className="sm:col-span-2"
                    />
                    <InputField
                      label="FULL LEGAL NAME"
                      name="fullName"
                      value={testator.fullName}
                      onChange={(e) =>
                        handleArrayChange(index, e, testators, setTestators)
                      }
                      placeholder="e.g. John Doe"
                      className="sm:col-span-5"
                    />
                    <InputField
                      label="AGE"
                      type="number"
                      name="age"
                      value={testator.age}
                      onChange={(e) =>
                        handleArrayChange(index, e, testators, setTestators)
                      }
                      placeholder="Years"
                      className="sm:col-span-2"
                    />
                    <InputField
                      label="PAN CARD NO."
                      name="panCard"
                      value={testator.panCard}
                      onChange={(e) =>
                        handleArrayChange(index, e, testators, setTestators)
                      }
                      placeholder="ABCDE1234F"
                      className="sm:col-span-3 uppercase"
                    />
                  </div>
                </div>
              ))}
            </div>

            <button
              onClick={() =>
                addField(testators, setTestators, {
                  title: "Mr.",
                  fullName: "",
                  age: "",
                  panCard: "",
                })
              }
              className="mt-4 px-4 py-2 text-[#8D81F2] bg-[#f8f7ff] hover:bg-[#efedff] text-xs font-bold uppercase tracking-wide transition flex items-center gap-2 rounded-none animate-on-scroll"
            >
              <svg
                className="w-4 h-4"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 4v16m8-8H4"
                />
              </svg>
              Add Another Testator
            </button>
          </section>

          {/* ================= PROPERTY DETAILS ================= */}
          <section className="animate-on-scroll">
            <div className="flex items-center justify-between mb-5 pt-6 border-t border-slate-200">
              <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                <span className="w-6 h-6 bg-[#8D81F2] text-white flex items-center justify-center text-xs rounded-none">
                  2
                </span>{" "}
                Property Information
              </h2>
            </div>
            <div className="p-5 md:p-6 bg-slate-50 border border-slate-200 shadow-sm rounded-none">
              <InputField
                label="Full Property Address"
                type="textarea"
                name="propertyAddress"
                value={propertyAddress}
                onChange={(e) => setPropertyAddress(e.target.value)}
                placeholder="e.g., Flat No. 201, 2nd Floor..."
              />
            </div>
          </section>

          {/* ================= PURCHASERS / BENEFICIARIES ================= */}
          <section>
            <div className="flex items-center justify-between mb-5 pt-6 border-t border-slate-200 animate-on-scroll">
              <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                <span className="w-6 h-6 bg-[#8D81F2] text-white flex items-center justify-center text-xs rounded-none">
                  3
                </span>{" "}
                Beneficiaries / Purchasers
              </h2>
            </div>

            <div className="p-4 md:p-5 mb-5 bg-slate-50 border border-slate-200 rounded-none animate-on-scroll">
              <InputField
                label="Purchasers' Joint Residential Address"
                type="textarea"
                name="purchasersAddress"
                value={purchasersAddress}
                onChange={(e) => setPurchasersAddress(e.target.value)}
                placeholder="e.g., Flat No. 1101, 11th Floor..."
              />
            </div>

            <div className="space-y-4">
              {purchasers.map((purchaser, index) => (
                <div
                  key={`purchaser-${index}`}
                  className="relative p-5 md:p-6 bg-white border border-slate-200 shadow-sm transition hover:border-[#8D81F2]/40 rounded-none animate-on-scroll"
                  style={{ transitionDelay: `${index * 0.1}s` }}
                >
                  {purchasers.length > 1 && (
                    <button
                      onClick={() =>
                        removeField(index, purchasers, setPurchasers)
                      }
                      className="absolute top-4 right-4 text-[10px] bg-red-50 text-red-600 px-2 py-1 hover:bg-red-100 font-bold uppercase tracking-wider transition rounded-none"
                    >
                      Remove
                    </button>
                  )}
                  <h3 className="text-xs font-bold text-[#8D81F2] mb-4 uppercase tracking-wider">
                    PURCHASER #{index + 1}
                  </h3>

                  {/* NEW HORIZONTAL GRID MATCHING SCREENSHOT */}
                  <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 sm:gap-4">
                    <SelectField
                      label="TITLE"
                      name="title"
                      value={purchaser.title}
                      onChange={(e) =>
                        handleArrayChange(index, e, purchasers, setPurchasers)
                      }
                      options={titleOptions}
                      className="sm:col-span-3"
                    />
                    <InputField
                      label="FULL LEGAL NAME"
                      name="fullName"
                      value={purchaser.fullName}
                      onChange={(e) =>
                        handleArrayChange(index, e, purchasers, setPurchasers)
                      }
                      placeholder="e.g. John Doe"
                      className="sm:col-span-6"
                    />
                    <InputField
                      label="AGE"
                      type="number"
                      name="age"
                      value={purchaser.age}
                      onChange={(e) =>
                        handleArrayChange(index, e, purchasers, setPurchasers)
                      }
                      placeholder="Years"
                      className="sm:col-span-3"
                    />
                  </div>
                </div>
              ))}
            </div>

            <button
              onClick={() =>
                addField(purchasers, setPurchasers, {
                  title: "Mr.",
                  fullName: "",
                  age: "",
                })
              }
              className="mt-4 px-4 py-2 text-[#8D81F2] bg-[#f8f7ff] hover:bg-[#efedff] text-xs font-bold uppercase tracking-wide transition flex items-center gap-2 rounded-none animate-on-scroll"
            >
              <svg
                className="w-4 h-4"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 4v16m8-8H4"
                />
              </svg>
              Add Another Purchaser
            </button>
          </section>

          {/* ================= EXECUTION DETAILS ================= */}
          <section className="animate-on-scroll">
            <div className="flex items-center justify-between mb-5 pt-6 border-t border-slate-200">
              <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                <span className="w-6 h-6 bg-[#8D81F2] text-white flex items-center justify-center text-xs rounded-none">
                  4
                </span>{" "}
                Execution Details
              </h2>
            </div>
            <div className="p-5 md:p-6 bg-white border border-slate-200 shadow-sm rounded-none">
              <InputField
                label="DATE OF EXECUTION"
                type="date"
                name="executionDate"
                value={executionDate}
                onChange={(e) => setExecutionDate(e.target.value)}
                dateDisplayFormat="legal"
                className="w-full md:w-1/2"
              />
            </div>
          </section>

          {/* ================= FOOTER ================= */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mt-10 pt-6 border-t border-slate-200 gap-4 animate-on-scroll">
            <div className="flex flex-col">
              <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">
                Step 1 of 2
              </span>
              <span className="text-sm font-semibold text-slate-800">
                Review & Continue
              </span>
            </div>
            <button
              onClick={handleContinue}
              style={gradientStyle}
              className="w-full sm:w-auto h-12 px-8 text-white text-sm font-bold tracking-widest uppercase hover:opacity-90 shadow-lg shadow-[#8D81F2]/30 hover:shadow-[#8D81F2]/50 transition-all duration-200 flex justify-center items-center gap-2 rounded-none"
            >
              Generate Document
              <svg
                className="w-4 h-4"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M14 5l7 7m0 0l-7 7m7-7H3"
                />
              </svg>
            </button>
          </div>
        </div>
      </div>

      <style jsx="true">{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 5px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background-color: #cbd5e1;
          border-radius: 0px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background-color: #94a3b8;
        }
        .animate-on-scroll {
          opacity: 0;
          transform: translateY(40px);
          transition:
            opacity 0.8s cubic-bezier(0.2, 0.8, 0.2, 1),
            transform 0.8s cubic-bezier(0.2, 0.8, 0.2, 1);
        }
        .animate-on-scroll.is-visible {
          opacity: 1;
          transform: translateY(0);
        }
      `}</style>
    </div>
  );
}

export default NewWill;
