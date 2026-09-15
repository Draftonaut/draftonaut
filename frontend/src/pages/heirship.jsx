import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";

// Updated to match your inspo code background and logo
import bgImage from "../assets/pcbg.png";
import logo from "../assets/logo.png";

// ---> NEW: Import your template file here!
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
// 1. REUSABLE PREMIUM INPUT COMPONENTS (SHARP CORNERS)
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
// 2. MAIN HEIRSHIP COMPONENT
// =========================================================================
function NewHeirship() {
  const navigate = useNavigate();
  const scrollRef = useRef(null); // Ref for precise scroll tracking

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
    hasCidcoApp: false, // New Boolean for CIDCO Toggle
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
    title: "", // New Title Field
    fullName: "",
    address: "",
    mobileNumber: "",
  });

  // =========================================================================
  // USER CUSTOM GRADIENT STYLE
  // =========================================================================
  const gradientStyle = {
    backgroundColor: "#8D81F2",
    backgroundImage:
      "linear-gradient(311deg, rgba(141, 129, 242, 1) 0%, rgba(255, 255, 255, 1) 100%)",
  };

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
  }, [
    applicants.length,
    deceasedList.length,
    property.hasCidcoApp,
    authority.isGranted,
  ]);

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
    // 1. Grammar calculations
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

    // 2. Data payload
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

    // 3. GENERATE THE HTML USING TEMPLATE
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

          .animate-fade-in {
            animation: fadeIn 0.3s ease-in-out;
          }
          @keyframes fadeIn {
            from { opacity: 0; transform: translateY(-5px); }
            to { opacity: 1; transform: translateY(0); }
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
            className="absolute top-12 left-22 h-16 object-contain cursor-pointer"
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
                CIDCO Transfer
              </div>
              <h1 className="font-pp-agrandir text-2xl lg:text-3xl font-medium text-slate-900 mb-2 tracking-tight">
                Transfer by Legal Heirship
              </h1>
              <p className="font-poppins text-slate-500 text-sm font-light">
                Fill in the details to generate the Authority Letter, Affidavit,
                and Indemnity Bond.
              </p>
            </div>

            {/* ================= LEGAL HEIRS SECTION ================= */}
            <section className="animate-on-scroll">
              <SectionHeader number="1" title="Legal Heirs / Applicants" />

              <div className="p-5 mb-5 bg-[#fcfdff] border-[0.5px] border-slate-200 rounded-none shadow-sm">
                <InputField
                  label="Common Residential Address"
                  name="commonAddress"
                  value={commonAddress}
                  onChange={(e) => setCommonAddress(e.target.value)}
                  placeholder="e.g., 123 Main Street, Apt 4B, Cityville, State-123456"
                />
              </div>

              <div className="space-y-4">
                {applicants.map((applicant, index) => (
                  <div
                    key={`applicant-${index}`}
                    className="relative p-5 md:p-6 bg-white border-[0.5px] border-slate-200 shadow-sm transition hover:border-[#8D81F2]/40 rounded-none animate-on-scroll"
                    style={{ transitionDelay: `${index * 0.1}s` }}
                  >
                    <div className="flex justify-between items-center mb-4">
                      <h3 className="font-poppins text-[#8D81F2] font-medium text-[10px] tracking-widest uppercase border-[0.5px] border-[#8D81F2] px-2 py-1 bg-[#f8f7ff]">
                        Applicant #{index + 1}
                      </h3>
                      {applicants.length > 1 && (
                        <button
                          onClick={() =>
                            removeField(index, applicants, setApplicants)
                          }
                          className="font-poppins text-red-400 hover:text-red-600 text-[10px] font-medium uppercase tracking-widest transition-colors"
                        >
                          Remove
                        </button>
                      )}
                    </div>
                    <div className="grid md:grid-cols-2 gap-4 md:gap-5">
                      <div className="flex gap-3">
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
                          className="w-[35%]"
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
                          placeholder="e.g., John Doe"
                          className="w-[65%]"
                        />
                      </div>
                      <div className="flex gap-3">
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
                          className="w-[35%]"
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
                          placeholder="e.g., ABCDE1234F"
                          className="w-[65%] uppercase"
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              <button
                onClick={() =>
                  addField(applicants, setApplicants, {
                    title: "",
                    fullName: "",
                    age: "",
                    panCard: "",
                  })
                }
                className="font-poppins flex items-center justify-center gap-2 border-[0.5px] border-[#8D81F2] bg-[#f8f7ff] text-[#8D81F2] text-xs font-medium px-4 py-3 rounded-none hover:bg-[#8D81F2] hover:text-white transition-all mt-6 w-full sm:w-auto"
              >
                <span className="text-lg leading-none font-light">+</span> ADD
                ANOTHER APPLICANT
              </button>
            </section>

            <hr className="border-slate-100 animate-on-scroll" />

            {/* ================= DECEASED DETAILS ================= */}
            <section className="animate-on-scroll">
              <SectionHeader number="2" title="Deceased Owner Details" />

              <div className="space-y-4">
                {deceasedList.map((deceased, index) => (
                  <div
                    key={`deceased-${index}`}
                    className="relative p-5 md:p-6 bg-white border-[0.5px] border-slate-200 shadow-sm transition hover:border-[#8D81F2]/40 rounded-none animate-on-scroll"
                    style={{ transitionDelay: `${index * 0.1}s` }}
                  >
                    <div className="flex justify-between items-center mb-4">
                      <h3 className="font-poppins text-[#8D81F2] font-medium text-[10px] tracking-widest uppercase border-[0.5px] border-[#8D81F2] px-2 py-1 bg-[#f8f7ff]">
                        Deceased Person #{index + 1}
                      </h3>
                      {deceasedList.length > 1 && (
                        <button
                          onClick={() =>
                            removeField(index, deceasedList, setDeceasedList)
                          }
                          className="font-poppins text-red-400 hover:text-red-600 text-[10px] font-medium uppercase tracking-widest transition-colors"
                        >
                          Remove
                        </button>
                      )}
                    </div>
                    <div className="grid md:grid-cols-2 gap-4 md:gap-5">
                      <div className="flex gap-3 md:col-span-2">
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
                          className="w-[30%]"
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
                          placeholder="e.g., Robert Doe"
                          className="w-[70%]"
                        />
                      </div>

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
                        placeholder="e.g., City Hospital, Cityville"
                        className="md:col-span-2"
                      />
                    </div>
                  </div>
                ))}
              </div>
              <button
                onClick={() =>
                  addField(deceasedList, setDeceasedList, {
                    title: "",
                    fullName: "",
                    dateOfDeath: "",
                    placeOfDeath: "",
                    relationshipToApplicants: "",
                  })
                }
                className="font-poppins flex items-center justify-center gap-2 border-[0.5px] border-[#8D81F2] bg-[#f8f7ff] text-[#8D81F2] text-xs font-medium px-4 py-3 rounded-none hover:bg-[#8D81F2] hover:text-white transition-all mt-6 w-full sm:w-auto"
              >
                <span className="text-lg leading-none font-light">+</span> ADD
                ANOTHER DECEASED OWNER
              </button>
            </section>

            <hr className="border-slate-100 animate-on-scroll" />

            {/* ================= PROPERTY DETAILS ================= */}
            <section className="animate-on-scroll">
              <SectionHeader number="3" title="Property Information" />

              <div className="grid md:grid-cols-2 gap-4 md:gap-5 p-5 md:p-6 bg-white border-[0.5px] border-slate-200 shadow-sm rounded-none">
                <InputField
                  label="Full Property Address"
                  name="fullAddress"
                  value={property.fullAddress}
                  onChange={(e) => handleObjectChange(e, property, setProperty)}
                  placeholder="e.g., 123 Main Street, Apt 4B, Cityville, State-123456"
                  className="md:col-span-2"
                />

                <div className="md:col-span-2 border-t border-slate-100 mt-2 pt-4">
                  <h3 className="font-poppins text-xs font-medium text-slate-800 uppercase tracking-wide mb-4">
                    CIDCO Application Reference
                  </h3>

                  <div className="flex gap-6 mb-6">
                    <label className="font-poppins flex items-center gap-2 cursor-pointer group">
                      <input
                        type="radio"
                        name="cidcoToggle"
                        checked={property.hasCidcoApp === true}
                        onChange={() =>
                          setProperty({ ...property, hasCidcoApp: true })
                        }
                        className="w-3.5 h-3.5 accent-[#8D81F2] rounded-none cursor-pointer"
                      />
                      <span className="text-xs text-slate-700 font-medium tracking-wide uppercase group-hover:text-[#8D81F2] transition-colors">
                        Yes, I have an application
                      </span>
                    </label>
                    <label className="font-poppins flex items-center gap-2 cursor-pointer group">
                      <input
                        type="radio"
                        name="cidcoToggle"
                        checked={property.hasCidcoApp === false}
                        onChange={() =>
                          setProperty({
                            ...property,
                            hasCidcoApp: false,
                            cidcoAppNumber: "",
                            cidcoAppDate: "",
                          })
                        }
                        className="w-3.5 h-3.5 accent-[#8D81F2] rounded-none cursor-pointer"
                      />
                      <span className="text-xs text-slate-700 font-medium tracking-wide uppercase group-hover:text-[#8D81F2] transition-colors">
                        No application yet
                      </span>
                    </label>
                  </div>

                  {property.hasCidcoApp && (
                    <div className="grid md:grid-cols-2 gap-4 animate-fade-in animate-on-scroll">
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

            <hr className="border-slate-100 animate-on-scroll" />

            {/* ================= COURT ORDER DETAILS ================= */}
            <section className="animate-on-scroll">
              <SectionHeader number="4" title="Court Order Details" />

              <div className="grid md:grid-cols-2 gap-4 md:gap-5 p-5 md:p-6 bg-[#fcfdff] border-[0.5px] border-slate-200 shadow-sm rounded-none">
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

            <hr className="border-slate-100 animate-on-scroll" />

            {/* ================= EXECUTION DETAILS ================= */}
            <section className="animate-on-scroll">
              <SectionHeader number="5" title="Execution Details" />

              <div className="grid md:grid-cols-2 gap-4 md:gap-5 p-5 md:p-6 bg-white border-[0.5px] border-slate-200 shadow-sm rounded-none">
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

            <hr className="border-slate-100 animate-on-scroll" />

            {/* ================= AUTHORITY LETTER TOGGLE ================= */}
            <section className="animate-on-scroll">
              <SectionHeader number="6" title="Authority Letter" />

              <div className="p-5 md:p-6 bg-[#fcfdff] border-[0.5px] border-slate-200 shadow-sm rounded-none">
                <p className="font-poppins text-xs text-slate-500 mb-4 uppercase font-medium tracking-wider">
                  Do you want to authorize a representative?
                </p>

                <div className="flex gap-6 mb-6">
                  <label className="font-poppins flex items-center gap-2 cursor-pointer group">
                    <input
                      type="radio"
                      name="authorityToggle"
                      checked={authority.isGranted === true}
                      onChange={() =>
                        setAuthority({ ...authority, isGranted: true })
                      }
                      className="w-3.5 h-3.5 accent-[#8D81F2] rounded-none cursor-pointer"
                    />
                    <span className="text-xs text-slate-700 font-medium tracking-wide uppercase group-hover:text-[#8D81F2] transition-colors">
                      Yes, generate Authority Letter
                    </span>
                  </label>
                  <label className="font-poppins flex items-center gap-2 cursor-pointer group">
                    <input
                      type="radio"
                      name="authorityToggle"
                      checked={authority.isGranted === false}
                      onChange={() =>
                        setAuthority({
                          ...authority,
                          isGranted: false,
                          title: "",
                          fullName: "",
                          address: "",
                          mobileNumber: "",
                        })
                      }
                      className="w-3.5 h-3.5 accent-[#8D81F2] rounded-none cursor-pointer"
                    />
                    <span className="text-xs text-slate-700 font-medium tracking-wide uppercase group-hover:text-[#8D81F2] transition-colors">
                      No, I will attend personally
                    </span>
                  </label>
                </div>

                {authority.isGranted && (
                  <div className="grid md:grid-cols-2 gap-4 md:gap-5 pt-4 border-t border-slate-100 animate-fade-in animate-on-scroll">
                    <div className="flex gap-3 md:col-span-2">
                      <SelectField
                        label="Title"
                        name="title"
                        value={authority.title}
                        onChange={(e) =>
                          handleObjectChange(e, authority, setAuthority)
                        }
                        options={["Shri", "Smt.", "Mr.", "Mrs.", "Ms."]}
                        className="w-[30%]"
                      />
                      <InputField
                        label="Full Name of Representative"
                        name="fullName"
                        value={authority.fullName}
                        onChange={(e) =>
                          handleObjectChange(e, authority, setAuthority)
                        }
                        placeholder="e.g., Michael Smith"
                        className="w-[70%]"
                      />
                    </div>

                    <InputField
                      label="Residential Address"
                      name="address"
                      value={authority.address}
                      onChange={(e) =>
                        handleObjectChange(e, authority, setAuthority)
                      }
                      placeholder="e.g., 456 Oak Avenue, Cityville"
                      className="md:col-span-2"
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
                    />
                  </div>
                )}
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

export default NewHeirship;
