import { useState, useRef } from "react";
import { useNavigate } from "react-router-dom";

import bgImage from "../assets/pcbg.png";
import whiteLogo from "../assets/wlogo.png";
import { heirshipTemplate } from "../templates/heirshipTemplate";

// =========================================================================
// DATE FORMATTER ENGINES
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
  return `${dayNum}${getOrdinalSuffix(dayNum)} day of ${monthName} ${yearNum}`;
};

const formatDotDate = (dateString) => {
  if (!dateString) return "";
  const [year, month, day] = dateString.split("-");
  if (!year || !month || !day) return dateString;
  return `${day}.${month}.${year}`;
};

// =========================================================================
// REUSABLE FORM PRIMITIVES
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
  if (type === "date" && dateDisplayFormat !== "standard") {
    let displayValue = value;
    if (dateDisplayFormat === "legal") displayValue = formatLegalDate(value);
    if (dateDisplayFormat === "dot") displayValue = formatDotDate(value);

    return (
      <div className={className}>
        <label className="block text-[11px] text-slate-600 uppercase tracking-wider mb-1">
          {label}
        </label>
        <div className="relative">
          <input
            type="text"
            value={displayValue || ""}
            readOnly
            placeholder={placeholder || "Select a date..."}
            className="font-questrial w-full bg-white border border-slate-200/90 pl-3 pr-9 py-2 rounded-lg text-[13.5px] text-[#0F172A] outline-none placeholder:text-slate-400 cursor-pointer focus:border-[#0B1221] focus:ring-2 focus:ring-[#0B1221]/10 transition-all"
          />
          <svg
            className="absolute right-2.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 pointer-events-none"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={1.6}
              d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
            />
          </svg>
          <input
            type="date"
            name={name}
            value={value || ""}
            onChange={onChange}
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
          />
        </div>
      </div>
    );
  }

  return (
    <div className={className}>
      <label className="block text-[11px] text-slate-600 uppercase tracking-wider mb-1">
        {label}
      </label>
      <input
        type={type}
        name={name}
        value={value || ""}
        onChange={onChange}
        placeholder={placeholder}
        readOnly={readOnly}
        className={`font-questrial w-full px-3 py-2 rounded-lg text-[13.5px] border outline-none transition-all placeholder:text-slate-400 ${
          readOnly
            ? "bg-slate-100/80 border-slate-200 text-slate-500 cursor-not-allowed"
            : "bg-white border-slate-200/90 text-[#0F172A] focus:border-[#0B1221] focus:ring-2 focus:ring-[#0B1221]/10"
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
    <label className="block text-[11px] text-slate-600 uppercase tracking-wider mb-1">
      {label}
    </label>
    <select
      name={name}
      value={value}
      onChange={onChange}
      className="font-questrial w-full bg-white border border-slate-200/90 pl-3 pr-8 py-2 rounded-lg text-[13.5px] text-[#0F172A] outline-none focus:border-[#0B1221] focus:ring-2 focus:ring-[#0B1221]/10 transition-all cursor-pointer appearance-none"
      style={{
        backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24' stroke='%2364748b'%3E%3Cpath stroke-linecap='round' stroke-linejoin='round' stroke-width='1.8' d='M19 9l-7 7-7-7'%3E%3C/path%3E%3C/svg%3E")`,
        backgroundRepeat: "no-repeat",
        backgroundPosition: "right 0.65rem center",
        backgroundSize: "1em 1em",
      }}
    >
      <option value="" disabled>
        Select {label}
      </option>
      {options.map((opt) => (
        <option key={opt} value={opt}>
          {opt}
        </option>
      ))}
    </select>
  </div>
);

const SectionHeader = ({ id, number, title }) => (
  <div id={id} className="scroll-mt-4 flex items-center gap-2.5 mb-2.5">
    <span className="w-5 h-5 rounded-full bg-[#0B1221] text-white text-[11px] flex items-center justify-center shrink-0">
      {number}
    </span>
    <h2 className="text-[16px] text-[#0F172A] tracking-tight">{title}</h2>
  </div>
);

const SECTIONS = [
  { id: "sec-applicants", number: "1", label: "Legal Heirs / Applicants" },
  { id: "sec-deceased", number: "2", label: "Deceased Owner Details" },
  { id: "sec-property", number: "3", label: "Property Information" },
  { id: "sec-court", number: "4", label: "Court Order Details" },
  { id: "sec-execution", number: "5", label: "Execution Details" },
  { id: "sec-authority", number: "6", label: "Authority Letter" },
];

// =========================================================================
// MAIN HEIRSHIP COMPONENT
// =========================================================================
function NewHeirship() {
  const navigate = useNavigate();
  const scrollRef = useRef(null);

  const [applicants, setApplicants] = useState([
    { title: "", fullName: "", age: "", panCard: "" },
  ]);
  const [commonAddress, setCommonAddress] = useState("");

  const [deceasedList, setDeceasedList] = useState([
    {
      title: "",
      fullName: "",
      dateOfDeath: "",
      placeOfDeath: "",
      relationshipToApplicants: "",
    },
  ]);

  const [property, setProperty] = useState({
    fullAddress: "",
    hasCidcoApp: false,
    cidcoAppNumber: "",
    cidcoAppDate: "",
  });

  const [court, setCourt] = useState({ miscAppNumber: "", exhibitNumber: "" });

  const [execution, setExecution] = useState({
    place: "",
    date: "",
  });

  const [authority, setAuthority] = useState({
    isGranted: false,
    title: "",
    fullName: "",
    address: "",
    mobileNumber: "",
  });

  const executionPlaces = [
    "Vashi, Navi Mumbai",
    "Nerul, Navi Mumbai",
    "Seawoods, Navi Mumbai",
    "CBD Belapur, Navi Mumbai",
    "Kharghar, Navi Mumbai",
    "Sanpada, Navi Mumbai",
    "Juinagar, Navi Mumbai",
    "Kopar Khairane, Navi Mumbai",
    "Ghansoli, Navi Mumbai",
    "Airoli, Navi Mumbai",
    "Rabale, Navi Mumbai",
    "Mahape, Navi Mumbai",
    "Turbhe, Navi Mumbai",
    "Kamothe, Navi Mumbai",
    "Kalamboli, Navi Mumbai",
  ];

  const scrollToSection = (id) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const handleObjectChange = (e, state, setState) =>
    setState({ ...state, [e.target.name]: e.target.value });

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
    const isPluralApp = applicants.length > 1;
    const applicantGrammar = {
      subject: isPluralApp ? "We" : "I",
      object: isPluralApp ? "us" : "me",
      possessive: isPluralApp ? "our" : "my",
      verb: isPluralApp ? "are" : "am",
      haveVerb: isPluralApp ? "have" : "has",
    };

    const isPluralDec = deceasedList.length > 1;
    let decPronoun = "they";
    let decPossessive = "their";

    if (!isPluralDec && deceasedList[0]) {
      const title = deceasedList[0].title;
      if (["Mr.", "Shri"].includes(title)) {
        decPronoun = "he";
        decPossessive = "his";
      } else if (["Mrs.", "Smt.", "Ms."].includes(title)) {
        decPronoun = "she";
        decPossessive = "her";
      } else {
        decPronoun = "he/she";
        decPossessive = "his/her";
      }
    }

    const deceasedGrammar = {
      subject: isPluralDec ? "they" : decPronoun,
      subjectCap: isPluralDec
        ? "They"
        : decPronoun.charAt(0).toUpperCase() + decPronoun.slice(1),
      possessive: isPluralDec ? "their" : decPossessive,
      verbPast: isPluralDec ? "were" : "was",
    };

    const formattedDeceasedList = deceasedList.map((d) => ({
      ...d,
      dateOfDeathFormatted: formatDotDate(d.dateOfDeath),
    }));

    const finalData = {
      applicants,
      commonAddress,
      deceasedList: formattedDeceasedList,
      property,
      court,
      authority,
      execution: {
        ...execution,
        dateFormatted: formatLegalDate(execution.date),
      },
      grammar: { app: applicantGrammar, dec: deceasedGrammar },
    };

    const generatedHTML = heirshipTemplate(finalData);

    const documentsArray = [
      {
        title: "Heirship Transfer Documents",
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
          .hide-scrollbar::-webkit-scrollbar { display: none; }
          .hide-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }

          @keyframes fadeSlideUp {
            from { opacity: 0; transform: translateY(8px); }
            to { opacity: 1; transform: translateY(0); }
          }
          .animate-enter {
            animation: fadeSlideUp 0.35s cubic-bezier(0.16, 1, 0.3, 1) both;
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

        {/* ========================================================= */}
        {/* LEFT NAVIGATION RAIL (DESKTOP)                            */}
        {/* ========================================================= */}
        <aside className="hidden lg:flex relative z-10 w-[30%] xl:w-[28%] h-full flex-col px-8 xl:px-10 py-6">
          <div className="shrink-0 mb-6 animate-enter">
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
            className="flex-1 overflow-y-auto hide-scrollbar space-y-6 pr-1 animate-enter"
            style={{ animationDelay: "0.06s" }}
          >
            <div>
              <h1 className="text-white text-2xl xl:text-[28px] leading-snug tracking-tight">
                Legal Heirship Transfer
              </h1>
              <p className="text-white/70 text-[13px] mt-1.5 leading-relaxed">
                Generate CIDCO-ready Authority Letter, Affidavit, and Indemnity
                Bond in one flow.
              </p>
            </div>

            <nav className="space-y-1">
              {SECTIONS.map((sec) => (
                <button
                  key={sec.id}
                  type="button"
                  onClick={() => scrollToSection(sec.id)}
                  className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-left text-[13.5px] text-white/85 hover:text-white hover:bg-white/8 transition-colors cursor-pointer"
                >
                  <span className="w-5 h-5 rounded-full border border-white/30 text-white/90 text-[11px] flex items-center justify-center shrink-0">
                    {sec.number}
                  </span>
                  <span>{sec.label}</span>
                </button>
              ))}
            </nav>

            {/* Included Documents Card */}
            <div className="pt-4 border-t border-white/15 space-y-2">
              <p className="text-[10.5px] uppercase tracking-widest text-white/55">
                Bundle Output
              </p>
              <div className="bg-white/[0.07] border border-white/12 rounded-xl p-3.5 space-y-1.5 text-xs text-white/85">
                <div className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-sky-300" />
                  <span>Heirship Affidavit</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-sky-300" />
                  <span>Indemnity Bond</span>
                </div>
                {authority.isGranted && (
                  <div className="flex items-center gap-2 text-sky-200">
                    <span className="w-1.5 h-1.5 rounded-full bg-sky-300" />
                    <span>Authority Letter (Included)</span>
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="shrink-0 pt-4 mt-2 border-t border-white/10">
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

        {/* ========================================================= */}
        {/* RIGHT FORM WORKSPACE                                      */}
        {/* ========================================================= */}
        <div className="relative z-20 w-full lg:w-[70%] xl:w-[72%] h-full flex flex-col bg-white lg:rounded-l-2xl shadow-2xl overflow-hidden">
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

          {/* Scrollable Form Body */}
          <div
            ref={scrollRef}
            className="flex-1 overflow-y-auto custom-slim-scroll px-4 sm:px-6 lg:px-8 py-5"
          >
            <div className="w-full space-y-5 pb-4">
              {/* Top Heading */}
              <div className="pb-4 border-b border-slate-100 animate-enter">
                <h1 className="text-xl sm:text-2xl text-[#0F172A] tracking-tight">
                  Transfer by Legal Heirship
                </h1>
                <p className="text-xs sm:text-[13px] text-slate-500 mt-0.5">
                  Fill in the details to generate the Authority Letter,
                  Affidavit, and Indemnity Bond.
                </p>
              </div>

              {/* ================= SECTION 1: APPLICANTS ================= */}
              <section
                className="animate-enter"
                style={{ animationDelay: "0.04s" }}
              >
                <SectionHeader
                  id="sec-applicants"
                  number="1"
                  title="Legal Heirs / Applicants"
                />
                <div className="bg-slate-50/70 border border-slate-200/80 rounded-xl p-4 space-y-3">
                  <InputField
                    label="Common Residential Address"
                    name="commonAddress"
                    value={commonAddress}
                    onChange={(e) => setCommonAddress(e.target.value)}
                    placeholder="e.g., 123 Main Street, Apt 4B, Navi Mumbai - 400703"
                  />

                  {applicants.map((applicant, index) => (
                    <div
                      key={`applicant-${index}`}
                      className="bg-white border border-slate-200/80 rounded-lg p-3.5 animate-enter"
                    >
                      <div className="flex justify-between items-center mb-2.5">
                        <span className="text-[11px] text-[#0B1221] bg-slate-100 border border-slate-200/70 px-2.5 py-0.5 rounded-md">
                          Applicant #{index + 1}
                        </span>
                        {applicants.length > 1 && (
                          <button
                            type="button"
                            onClick={() =>
                              removeField(index, applicants, setApplicants)
                            }
                            className="text-xs text-slate-400 hover:text-red-500 transition-colors cursor-pointer"
                          >
                            Remove
                          </button>
                        )}
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
                        <SelectField
                          label="Title"
                          name="title"
                          value={applicant.title}
                          onChange={(e) =>
                            handleArrayChange(
                              index,
                              e,
                              applicants,
                              setApplicants,
                            )
                          }
                          options={["Shri", "Smt.", "Mr.", "Mrs.", "Ms."]}
                          className="sm:col-span-2"
                        />
                        <InputField
                          label="Full Legal Name"
                          name="fullName"
                          value={applicant.fullName}
                          onChange={(e) =>
                            handleArrayChange(
                              index,
                              e,
                              applicants,
                              setApplicants,
                            )
                          }
                          placeholder="e.g., Rajesh Sharma"
                          className="sm:col-span-5"
                        />
                        <InputField
                          label="Age"
                          name="age"
                          type="number"
                          value={applicant.age}
                          onChange={(e) =>
                            handleArrayChange(
                              index,
                              e,
                              applicants,
                              setApplicants,
                            )
                          }
                          placeholder="e.g., 45"
                          className="sm:col-span-2"
                        />
                        <InputField
                          label="PAN Card No."
                          name="panCard"
                          value={applicant.panCard}
                          onChange={(e) =>
                            handleArrayChange(
                              index,
                              e,
                              applicants,
                              setApplicants,
                            )
                          }
                          placeholder="ABCDE1234F"
                          className="sm:col-span-3 uppercase"
                        />
                      </div>
                    </div>
                  ))}

                  <button
                    type="button"
                    onClick={() =>
                      addField(applicants, setApplicants, {
                        title: "",
                        fullName: "",
                        age: "",
                        panCard: "",
                      })
                    }
                    className="inline-flex items-center gap-1.5 text-xs text-[#0B1221] bg-white border border-slate-200 hover:border-slate-300 hover:bg-slate-50 px-3.5 py-1.5 rounded-lg transition-all cursor-pointer"
                  >
                    <span>+</span>
                    <span>Add Applicant</span>
                  </button>
                </div>
              </section>

              {/* ================= SECTION 2: DECEASED DETAILS ================= */}
              <section
                className="animate-enter"
                style={{ animationDelay: "0.08s" }}
              >
                <SectionHeader
                  id="sec-deceased"
                  number="2"
                  title="Deceased Owner Details"
                />
                <div className="bg-slate-50/70 border border-slate-200/80 rounded-xl p-4 space-y-3">
                  {deceasedList.map((deceased, index) => (
                    <div
                      key={`deceased-${index}`}
                      className="bg-white border border-slate-200/80 rounded-lg p-3.5 animate-enter"
                    >
                      <div className="flex justify-between items-center mb-2.5">
                        <span className="text-[11px] text-[#0B1221] bg-slate-100 border border-slate-200/70 px-2.5 py-0.5 rounded-md">
                          Deceased Person #{index + 1}
                        </span>
                        {deceasedList.length > 1 && (
                          <button
                            type="button"
                            onClick={() =>
                              removeField(index, deceasedList, setDeceasedList)
                            }
                            className="text-xs text-slate-400 hover:text-red-500 transition-colors cursor-pointer"
                          >
                            Remove
                          </button>
                        )}
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
                        <SelectField
                          label="Title"
                          name="title"
                          value={deceased.title}
                          onChange={(e) =>
                            handleArrayChange(
                              index,
                              e,
                              deceasedList,
                              setDeceasedList,
                            )
                          }
                          options={["Shri", "Smt.", "Mr.", "Mrs."]}
                          className="sm:col-span-3"
                        />
                        <InputField
                          label="Full Name of Deceased"
                          name="fullName"
                          value={deceased.fullName}
                          onChange={(e) =>
                            handleArrayChange(
                              index,
                              e,
                              deceasedList,
                              setDeceasedList,
                            )
                          }
                          placeholder="e.g., Suresh Sharma"
                          className="sm:col-span-9"
                        />
                        <InputField
                          label="Date of Death"
                          type="date"
                          name="dateOfDeath"
                          value={deceased.dateOfDeath}
                          onChange={(e) =>
                            handleArrayChange(
                              index,
                              e,
                              deceasedList,
                              setDeceasedList,
                            )
                          }
                          dateDisplayFormat="dot"
                          placeholder="e.g., 11.11.2025"
                          className="sm:col-span-4"
                        />
                        <InputField
                          label="Relationship to Applicants"
                          name="relationshipToApplicants"
                          value={deceased.relationshipToApplicants}
                          onChange={(e) =>
                            handleArrayChange(
                              index,
                              e,
                              deceasedList,
                              setDeceasedList,
                            )
                          }
                          placeholder="e.g., Father / Husband"
                          className="sm:col-span-4"
                        />
                        <InputField
                          label="Exact Place of Death"
                          name="placeOfDeath"
                          value={deceased.placeOfDeath}
                          onChange={(e) =>
                            handleArrayChange(
                              index,
                              e,
                              deceasedList,
                              setDeceasedList,
                            )
                          }
                          placeholder="e.g., Apollo Hospital, Belapur"
                          className="sm:col-span-4"
                        />
                      </div>
                    </div>
                  ))}

                  <button
                    type="button"
                    onClick={() =>
                      addField(deceasedList, setDeceasedList, {
                        title: "",
                        fullName: "",
                        dateOfDeath: "",
                        placeOfDeath: "",
                        relationshipToApplicants: "",
                      })
                    }
                    className="inline-flex items-center gap-1.5 text-xs text-[#0B1221] bg-white border border-slate-200 hover:border-slate-300 hover:bg-slate-50 px-3.5 py-1.5 rounded-lg transition-all cursor-pointer"
                  >
                    <span>+</span>
                    <span>Add Deceased Owner</span>
                  </button>
                </div>
              </section>

              {/* ================= SECTION 3: PROPERTY ================= */}
              <section
                className="animate-enter"
                style={{ animationDelay: "0.12s" }}
              >
                <SectionHeader
                  id="sec-property"
                  number="3"
                  title="Property Information"
                />
                <div className="bg-slate-50/70 border border-slate-200/80 rounded-xl p-4 space-y-3.5">
                  <InputField
                    label="Full Property Address"
                    name="fullAddress"
                    value={property.fullAddress}
                    onChange={(e) =>
                      handleObjectChange(e, property, setProperty)
                    }
                    placeholder="e.g., Flat 402, Sunrise CHS, Sector 17, Vashi, Navi Mumbai"
                  />

                  <div className="pt-3 border-t border-slate-200/70 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-[11px] text-slate-600 uppercase tracking-wider">
                        CIDCO Application Reference
                      </span>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() =>
                            setProperty({ ...property, hasCidcoApp: true })
                          }
                          className={`px-3 py-1 rounded-lg text-xs border transition-all cursor-pointer ${
                            property.hasCidcoApp
                              ? "bg-[#0B1221] text-white border-[#0B1221]"
                              : "bg-white text-slate-600 border-slate-200 hover:border-slate-300"
                          }`}
                        >
                          Have Application
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setProperty({
                              ...property,
                              hasCidcoApp: false,
                              cidcoAppNumber: "",
                              cidcoAppDate: "",
                            })
                          }
                          className={`px-3 py-1 rounded-lg text-xs border transition-all cursor-pointer ${
                            !property.hasCidcoApp
                              ? "bg-[#0B1221] text-white border-[#0B1221]"
                              : "bg-white text-slate-600 border-slate-200 hover:border-slate-300"
                          }`}
                        >
                          No Application Yet
                        </button>
                      </div>
                    </div>

                    {property.hasCidcoApp && (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 animate-enter">
                        <InputField
                          label="CIDCO Application No."
                          name="cidcoAppNumber"
                          value={property.cidcoAppNumber}
                          onChange={(e) =>
                            handleObjectChange(e, property, setProperty)
                          }
                          placeholder="e.g., APP-12345"
                        />
                        <InputField
                          label="CIDCO App Date"
                          type="date"
                          name="cidcoAppDate"
                          value={property.cidcoAppDate}
                          onChange={(e) =>
                            handleObjectChange(e, property, setProperty)
                          }
                          dateDisplayFormat="legal"
                        />
                      </div>
                    )}
                  </div>
                </div>
              </section>

              {/* ================= SECTION 4: COURT ORDER ================= */}
              <section
                className="animate-enter"
                style={{ animationDelay: "0.16s" }}
              >
                <SectionHeader
                  id="sec-court"
                  number="4"
                  title="Court Order Details"
                />
                <div className="bg-slate-50/70 border border-slate-200/80 rounded-xl p-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <InputField
                    label="Misc. Application No."
                    name="miscAppNumber"
                    value={court.miscAppNumber}
                    onChange={(e) => handleObjectChange(e, court, setCourt)}
                    placeholder="e.g., 123/2026"
                  />
                  <InputField
                    label="Exhibit No."
                    type="number"
                    name="exhibitNumber"
                    value={court.exhibitNumber}
                    onChange={(e) => handleObjectChange(e, court, setCourt)}
                    placeholder="e.g., 12"
                  />
                </div>
              </section>

              {/* ================= SECTION 5: EXECUTION ================= */}
              <section
                className="animate-enter"
                style={{ animationDelay: "0.2s" }}
              >
                <SectionHeader
                  id="sec-execution"
                  number="5"
                  title="Execution Details"
                />
                <div className="bg-slate-50/70 border border-slate-200/80 rounded-xl p-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <SelectField
                    label="Execution Place"
                    name="place"
                    value={execution.place}
                    onChange={(e) =>
                      handleObjectChange(e, execution, setExecution)
                    }
                    options={executionPlaces}
                  />
                  <InputField
                    label="Execution Date"
                    type="date"
                    name="date"
                    value={execution.date}
                    onChange={(e) =>
                      handleObjectChange(e, execution, setExecution)
                    }
                    dateDisplayFormat="legal"
                    placeholder="Select a day"
                  />
                </div>
              </section>

              {/* ================= SECTION 6: AUTHORITY LETTER ================= */}
              <section
                className="animate-enter"
                style={{ animationDelay: "0.24s" }}
              >
                <SectionHeader
                  id="sec-authority"
                  number="6"
                  title="Authority Letter"
                />
                <div className="bg-slate-50/70 border border-slate-200/80 rounded-xl p-4 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[11px] text-slate-600 uppercase tracking-wider">
                      Authorize a representative?
                    </span>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() =>
                          setAuthority({ ...authority, isGranted: true })
                        }
                        className={`px-3 py-1 rounded-lg text-xs border transition-all cursor-pointer ${
                          authority.isGranted
                            ? "bg-[#0B1221] text-white border-[#0B1221]"
                            : "bg-white text-slate-600 border-slate-200 hover:border-slate-300"
                        }`}
                      >
                        Yes, Generate Letter
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setAuthority({
                            isGranted: false,
                            title: "",
                            fullName: "",
                            address: "",
                            mobileNumber: "",
                          })
                        }
                        className={`px-3 py-1 rounded-lg text-xs border transition-all cursor-pointer ${
                          !authority.isGranted
                            ? "bg-[#0B1221] text-white border-[#0B1221]"
                            : "bg-white text-slate-600 border-slate-200 hover:border-slate-300"
                        }`}
                      >
                        Attend Personally
                      </button>
                    </div>
                  </div>

                  {authority.isGranted && (
                    <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 pt-3 border-t border-slate-200/70 animate-enter">
                      <SelectField
                        label="Title"
                        name="title"
                        value={authority.title}
                        onChange={(e) =>
                          handleObjectChange(e, authority, setAuthority)
                        }
                        options={["Shri", "Smt.", "Mr.", "Mrs.", "Ms."]}
                        className="sm:col-span-3"
                      />
                      <InputField
                        label="Full Name of Representative"
                        name="fullName"
                        value={authority.fullName}
                        onChange={(e) =>
                          handleObjectChange(e, authority, setAuthority)
                        }
                        placeholder="e.g., Amit Patil"
                        className="sm:col-span-5"
                      />
                      <InputField
                        label="Mobile Number"
                        type="tel"
                        name="mobileNumber"
                        value={authority.mobileNumber}
                        onChange={(e) =>
                          handleObjectChange(e, authority, setAuthority)
                        }
                        placeholder="e.g., 9876543210"
                        className="sm:col-span-4"
                      />
                      <InputField
                        label="Residential Address"
                        name="address"
                        value={authority.address}
                        onChange={(e) =>
                          handleObjectChange(e, authority, setAuthority)
                        }
                        placeholder="e.g., 456 Oak Avenue, Vashi, Navi Mumbai"
                        className="sm:col-span-12"
                      />
                    </div>
                  )}
                </div>
              </section>
            </div>
          </div>

          {/* Sticky Bottom Action Bar */}
          <div className="px-4 sm:px-6 lg:px-8 py-3 border-t border-slate-200/80 bg-white shrink-0">
            <div className="w-full flex items-center justify-between gap-3">
              <div className="hidden sm:flex flex-col">
                <span className="text-[10px] text-slate-400 uppercase tracking-widest">
                  Step 1 of 2
                </span>
                <span className="text-xs text-[#0F172A]">
                  Review &amp; Generate
                </span>
              </div>
              <button
                type="button"
                onClick={handleContinue}
                className="btn-premium group w-full sm:w-auto px-6 py-2.5 rounded-xl border border-slate-800/80 text-[13.5px] text-white tracking-wide flex items-center justify-center gap-2.5 cursor-pointer select-none"
              >
                <span className="relative z-10">Generate Document</span>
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
      </div>
    </>
  );
}

export default NewHeirship;
