import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";

// Updated to match your inspo code background and logo
import bgImage from "../assets/pcbg.png";
import logo from "../assets/logo.png";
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
        <label className="block mb-1.5 text-[10px] font-poppins font-medium text-slate-500 uppercase tracking-wider">
          {label}
        </label>
        <div className="relative">
          <input
            type="text"
            value={displayValue || ""}
            readOnly
            placeholder={placeholder || "Select a date..."}
            className="font-poppins w-full h-11 px-4 text-sm border-[0.5px] border-slate-200 bg-white text-slate-800 outline-none rounded-none cursor-pointer focus:border-[#8D81F2] transition-all duration-200 shadow-sm"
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
              strokeWidth={1.5}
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
        <label className="block mb-1.5 text-[10px] font-poppins font-medium text-slate-500 uppercase tracking-wider">
          {label}
        </label>
        <textarea
          name={name}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          readOnly={readOnly}
          rows={3}
          className={`font-poppins w-full p-4 text-sm border-[0.5px] text-slate-800 outline-none rounded-none transition-all duration-200 resize-none shadow-sm ${
            readOnly
              ? "bg-slate-50 border-slate-200 text-slate-400 cursor-not-allowed font-medium"
              : "bg-white border-slate-200 focus:border-[#8D81F2] hover:border-slate-300"
          }`}
        />
      </div>
    );
  }

  return (
    <div className={className}>
      <label className="block mb-1.5 text-[10px] font-poppins font-medium text-slate-500 uppercase tracking-wider">
        {label}
      </label>
      <input
        type={type}
        name={name}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        readOnly={readOnly}
        className={`font-poppins w-full h-11 px-4 text-sm border-[0.5px] text-slate-800 outline-none rounded-none transition-all duration-200 shadow-sm ${
          readOnly
            ? "bg-slate-50 border-slate-200 text-slate-400 cursor-not-allowed font-medium"
            : "bg-white border-slate-200 focus:border-[#8D81F2] hover:border-slate-300"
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
    <label className="block mb-1.5 text-[10px] font-poppins font-medium text-slate-500 uppercase tracking-wider">
      {label}
    </label>
    <select
      name={name}
      value={value}
      onChange={onChange}
      className="font-poppins w-full h-11 px-4 text-sm border-[0.5px] border-slate-200 bg-white text-slate-800 outline-none rounded-none transition-all duration-200 focus:border-[#8D81F2] hover:border-slate-300 cursor-pointer appearance-none shadow-sm"
      style={{
        backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24' stroke='%2364748b'%3E%3Cpath stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='M19 9l-7 7-7-7'%3E%3C/path%3E%3C/svg%3E")`,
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

const SectionHeader = ({ number, title }) => (
  <div className="flex items-center mb-5 animate-on-scroll">
    <div className="w-6 h-6 bg-[#8D81F2] text-white flex items-center justify-center font-medium rounded-none mr-3 text-xs">
      {number}
    </div>
    <h2 className="text-xl sm:text-2xl font-pp-agrandir font-medium text-slate-900 tracking-tight">
      {title}
    </h2>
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
    <>
      <style>
        {`
          @import url('https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@300;400;500;600;700&family=Poppins:wght@300;400;500;600&display=swap');

          /* Font Setup */
          .font-futura {
            font-family: "Futura PT", system-ui, -apple-system, sans-serif;
          }
          .font-poppins {
            font-family: 'Poppins', sans-serif;
          }
          .font-pp-agrandir {
            font-family: 'PP Agrandir', "Futura PT", system-ui, sans-serif;
          }
          
          .custom-slim-scroll::-webkit-scrollbar {
            width: 6px;
          }
          .custom-slim-scroll::-webkit-scrollbar-track {
            background: transparent;
          }
          .custom-slim-scroll::-webkit-scrollbar-thumb {
            background-color: rgba(203, 213, 225, 0.8);
            border-radius: 0px;
          }
          .custom-slim-scroll::-webkit-scrollbar-thumb:hover {
            background-color: rgba(148, 163, 184, 0.9);
          }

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

          /* CLIP-TYPE ANIMATIONS */
          @keyframes clipReveal {
            0% { clip-path: polygon(0 0, 0 0, 0 100%, 0 100%); }
            100% { clip-path: polygon(0 0, 100% 0, 100% 100%, 0 100%); }
          }
          .clip-type {
            display: block;
            clip-path: polygon(0 0, 0 0, 0 100%, 0 100%);
            white-space: normal;
          }
          .type-1 { animation: clipReveal 0.6s cubic-bezier(0.16, 1, 0.3, 1) 0.2s forwards; white-space: nowrap; }
          .type-2 { animation: clipReveal 0.6s cubic-bezier(0.16, 1, 0.3, 1) 0.5s forwards; white-space: nowrap; }
          .type-3 { animation: clipReveal 0.6s cubic-bezier(0.16, 1, 0.3, 1) 0.8s forwards; white-space: nowrap; }
          .type-4 { animation: clipReveal 0.6s cubic-bezier(0.16, 1, 0.3, 1) 1.1s forwards; }
        `}
      </style>

      <div className="fixed inset-0 w-full overflow-hidden font-futura flex bg-slate-50">
        {/* BACKGROUND IMAGE */}
        <div
          className="absolute inset-0 z-0"
          style={{
            backgroundImage: `url(${bgImage})`,
            backgroundSize: "cover",
            backgroundPosition: "center",
            backgroundRepeat: "no-repeat",
          }}
        />

        {/* ================= LEFT SIDE: LOGO, TYPEWRITER TEXT & SUBTEXT ================= */}
        <div className="hidden lg:flex absolute left-0 top-0 h-full w-1/2 z-10 flex-col justify-center px-16 xl:px-24">
          <img
            src={logo}
            alt="Logo"
            className="absolute top-12 left-16 h-16 object-contain cursor-pointer"
            onClick={() => navigate("/")}
          />

          {/* MAIN HEADLINE */}
          <div className="flex flex-col items-start text-[#0169fe] text-[3.5rem] sm:text-[4.5rem] md:text-[7rem] lg:text-[8.5rem] xl:text-[9.5rem] leading-[0.85] tracking-normal font-barlow-condensed font-light uppercase">
            <span className="clip-type type-1">DRAFT</span>
            <span className="clip-type type-2">IN</span>
            <span className="clip-type type-3">SECONDS</span>
          </div>
          {/* SUB-HEADLINE */}
          <p className="font-poppins text-[0.75rem] md:text-[1.1rem] lg:text-[1.1rem] leading-snug font-light mt-4 md:mt-5 clip-type type-4 text-[#0169fe] opacity-90 tracking-wide max-w-sm md:max-w-md lg:max-w-lg whitespace-normal drop-shadow-sm">
            Say goodbye to manual paperwork. Generate flawless & Accurate,
            customized agreements instantly.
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

          {/* Form Area */}
          <div className="w-full flex flex-col px-5 sm:px-10 lg:px-12 max-w-5xl mx-auto lg:pt-10 pb-20 space-y-10">
            {/* Header Title */}
            <div
              className="border-b border-slate-100 pb-6 text-left pt-6 lg:pt-0 animate-on-scroll"
              style={{ transitionDelay: "0.1s" }}
            >
              <div className="inline-block font-poppins bg-[#f8f7ff] text-[#8D81F2] font-medium text-[10px] px-3 py-1.5 mb-3 rounded-none tracking-widest uppercase border-[0.5px] border-[#efedff]">
                Property Transfer
              </div>
              <h1 className="font-pp-agrandir text-2xl lg:text-3xl font-medium text-slate-900 mb-2 tracking-tight">
                Will Document Generation
              </h1>
              <p className="font-poppins text-slate-500 text-sm font-light">
                Fill in the exact details required to legally draft the Will
                document.
              </p>
            </div>

            {/* ================= TESTATORS SECTION ================= */}
            <section className="animate-on-scroll">
              <SectionHeader
                number="1"
                title="Testator Details (Maker of Will)"
              />

              <div className="p-5 mb-5 bg-[#fcfdff] border-[0.5px] border-slate-200 rounded-none shadow-sm">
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
                    className="relative p-5 md:p-6 bg-white border-[0.5px] border-slate-200 shadow-sm transition hover:border-[#8D81F2]/40 rounded-none animate-on-scroll"
                    style={{ transitionDelay: `${index * 0.1}s` }}
                  >
                    <div className="flex justify-between items-center mb-4">
                      <h3 className="font-poppins text-[#8D81F2] font-medium text-[10px] tracking-widest uppercase border-[0.5px] border-[#8D81F2] px-2 py-1 bg-[#f8f7ff]">
                        TESTATOR #{index + 1}
                      </h3>
                      {testators.length > 1 && (
                        <button
                          onClick={() =>
                            removeField(index, testators, setTestators)
                          }
                          className="font-poppins text-red-400 hover:text-red-600 text-[10px] font-medium uppercase tracking-widest transition-colors"
                        >
                          Remove
                        </button>
                      )}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 sm:gap-4">
                      <SelectField
                        label="TITLE"
                        name="title"
                        value={testator.title}
                        onChange={(e) =>
                          handleArrayChange(index, e, testators, setTestators)
                        }
                        options={titleOptions}
                        className="sm:col-span-3"
                      />
                      <InputField
                        label="FULL LEGAL NAME"
                        name="fullName"
                        value={testator.fullName}
                        onChange={(e) =>
                          handleArrayChange(index, e, testators, setTestators)
                        }
                        placeholder="e.g. John Doe"
                        className="sm:col-span-9"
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
                        className="sm:col-span-4"
                      />
                      <InputField
                        label="PAN CARD NO."
                        name="panCard"
                        value={testator.panCard}
                        onChange={(e) =>
                          handleArrayChange(index, e, testators, setTestators)
                        }
                        placeholder="ABCDE1234F"
                        className="sm:col-span-8 uppercase"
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
                className="font-poppins flex items-center justify-center gap-2 border-[0.5px] border-[#8D81F2] bg-[#f8f7ff] text-[#8D81F2] text-xs font-medium px-4 py-3 rounded-none hover:bg-[#8D81F2] hover:text-white transition-all mt-6 w-full sm:w-auto"
              >
                <span className="text-lg leading-none font-light">+</span> ADD
                ANOTHER TESTATOR
              </button>
            </section>

            <hr className="border-slate-100 animate-on-scroll" />

            {/* ================= PROPERTY DETAILS ================= */}
            <section className="animate-on-scroll">
              <SectionHeader number="2" title="Property Information" />

              <div className="p-5 md:p-6 bg-white border-[0.5px] border-slate-200 shadow-sm rounded-none">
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

            <hr className="border-slate-100 animate-on-scroll" />

            {/* ================= PURCHASERS / BENEFICIARIES ================= */}
            <section className="animate-on-scroll">
              <SectionHeader number="3" title="Beneficiaries / Purchasers" />

              <div className="p-5 mb-5 bg-[#fcfdff] border-[0.5px] border-slate-200 rounded-none shadow-sm">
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
                    className="relative p-5 md:p-6 bg-white border-[0.5px] border-slate-200 shadow-sm transition hover:border-[#8D81F2]/40 rounded-none animate-on-scroll"
                    style={{ transitionDelay: `${index * 0.1}s` }}
                  >
                    <div className="flex justify-between items-center mb-4">
                      <h3 className="font-poppins text-[#8D81F2] font-medium text-[10px] tracking-widest uppercase border-[0.5px] border-[#8D81F2] px-2 py-1 bg-[#f8f7ff]">
                        BENEFICIARY #{index + 1}
                      </h3>
                      {purchasers.length > 1 && (
                        <button
                          onClick={() =>
                            removeField(index, purchasers, setPurchasers)
                          }
                          className="font-poppins text-red-400 hover:text-red-600 text-[10px] font-medium uppercase tracking-widest transition-colors"
                        >
                          Remove
                        </button>
                      )}
                    </div>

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
                        placeholder="e.g. Jane Doe"
                        className="sm:col-span-9"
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
                        className="sm:col-span-4"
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
                className="font-poppins flex items-center justify-center gap-2 border-[0.5px] border-[#8D81F2] bg-[#f8f7ff] text-[#8D81F2] text-xs font-medium px-4 py-3 rounded-none hover:bg-[#8D81F2] hover:text-white transition-all mt-6 w-full sm:w-auto"
              >
                <span className="text-lg leading-none font-light">+</span> ADD
                ANOTHER BENEFICIARY
              </button>
            </section>

            <hr className="border-slate-100 animate-on-scroll" />

            {/* ================= EXECUTION DETAILS ================= */}
            <section className="animate-on-scroll">
              <SectionHeader number="4" title="Execution Details" />

              <div className="p-5 md:p-6 bg-white border-[0.5px] border-slate-200 shadow-sm rounded-none">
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
            <div className="flex flex-col sm:flex-row items-center justify-between mt-10 pt-6 border-t border-slate-100 gap-4 animate-on-scroll">
              <div className="flex-col w-full sm:w-auto text-center sm:text-left hidden sm:flex">
                <span className="font-poppins text-[10px] text-slate-400 font-medium uppercase tracking-widest">
                  Step 1 of 2
                </span>
                <span className="font-poppins text-xs font-medium text-slate-800 uppercase tracking-wide">
                  Review & Continue
                </span>
              </div>
              <button
                onClick={handleContinue}
                style={gradientStyle}
                className="font-pp-agrandir w-full sm:w-auto text-white px-8 py-3 md:py-4 text-sm font-medium shadow-lg hover:shadow-xl hover:shadow-[#8D81F2]/20 hover:opacity-95 active:scale-[0.98] transition-all rounded-none uppercase tracking-wide flex justify-center items-center gap-2"
              >
                GENERATE DOCUMENT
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

export default NewWill;
