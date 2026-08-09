import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import logo from "../assets/logoblue.png";
import bgImage from "../assets/formbg.webp";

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

// =========================================================================
// 2. MAIN HEIRSHIP COMPONENT
// =========================================================================
function NewHeirship() {
  const navigate = useNavigate();
  const scrollRef = useRef(null); // Added ref for perfect scroll tracking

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
      root: scrollRef.current, // Fixed to track correct element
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
    // Fixed: Removed 'relative' class so this container perfectly spans the full screen without layout collapse
    <div
      className="fixed inset-0 w-full h-full bg-slate-50 overflow-hidden font-futura"
      style={{
        fontFamily: "Futura PT, Futura, sans-serif",
      }}
    >
      {/* 1. DESKTOP LOGO BACKGROUND: Hidden on mobile */}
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

      {/* 3. RIGHT SIDE: Form Container mapped with scrollRef */}
      <div
        ref={scrollRef}
        className="absolute right-0 top-0 h-full w-full lg:w-1/2 flex flex-col bg-white lg:bg-white/95 lg:backdrop-blur-md lg:border-l border-white/40 z-10 lg:shadow-[-20px_0_40px_rgba(0,0,0,0.1)] overflow-y-auto custom-scrollbar"
      >
        {/* 2. MOBILE HEADER: Inside scroll container but sticky/top to avoid layout break */}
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

        {/* Form Area */}
        <div className="w-full max-w-3xl mx-auto p-5 md:p-10 lg:p-12 flex flex-col space-y-10 pb-20">
          <div className="border-b border-slate-200 pb-6 text-center lg:text-left pt-2 lg:pt-0 animate-on-scroll">
            <div className="inline-flex items-center justify-center px-3 py-1 mb-4 bg-[#f8f7ff] border border-[#efedff] text-[#8D81F2] text-[10px] font-bold uppercase tracking-widest rounded-none">
              CIDCO Transfer
            </div>
            <h1 className="text-2xl md:text-3xl font-bold text-slate-800 tracking-tight">
              Transfer by Legal Heirship
            </h1>
            <p className="text-sm text-slate-500 mt-2">
              Fill in the details to generate the Authority Letter, Affidavit,
              and Indemnity Bond.
            </p>
          </div>

          {/* ================= LEGAL HEIRS SECTION ================= */}
          <section>
            <div className="flex items-center justify-between mb-5 animate-on-scroll">
              <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                <span className="w-6 h-6 bg-[#8D81F2] text-white flex items-center justify-center text-xs rounded-none">
                  1
                </span>
                Legal Heirs / Applicants
              </h2>
            </div>

            <div className="p-4 md:p-5 mb-5 bg-slate-50 border border-slate-200 rounded-none animate-on-scroll">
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
                  className="relative p-5 md:p-6 bg-white border border-slate-200 shadow-sm transition hover:border-[#8D81F2]/40 rounded-none animate-on-scroll"
                  style={{ transitionDelay: `${index * 0.1}s` }}
                >
                  {applicants.length > 1 && (
                    <button
                      onClick={() =>
                        removeField(index, applicants, setApplicants)
                      }
                      className="absolute top-4 right-4 text-[10px] bg-red-50 text-red-600 px-2 py-1 hover:bg-red-100 font-bold uppercase tracking-wider transition rounded-none"
                    >
                      Remove
                    </button>
                  )}
                  <h3 className="text-xs font-bold text-[#8D81F2] mb-4 uppercase tracking-wider">
                    Applicant #{index + 1}
                  </h3>
                  <div className="grid md:grid-cols-2 gap-4 md:gap-5">
                    <div className="flex gap-3">
                      <SelectField
                        label="Title"
                        name="title"
                        value={applicant.title}
                        onChange={(e) =>
                          handleArrayChange(index, e, applicants, setApplicants)
                        }
                        options={["Shri", "Smt.", "Mr.", "Mrs.", "Ms."]}
                        className="w-[35%]"
                      />
                      <InputField
                        label="Full Legal Name"
                        name="fullName"
                        value={applicant.fullName}
                        onChange={(e) =>
                          handleArrayChange(index, e, applicants, setApplicants)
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
                          handleArrayChange(index, e, applicants, setApplicants)
                        }
                        placeholder="e.g., 45"
                        className="w-[35%]"
                      />
                      <InputField
                        label="PAN Card No."
                        name="panCard"
                        value={applicant.panCard}
                        onChange={(e) =>
                          handleArrayChange(index, e, applicants, setApplicants)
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
              </svg>{" "}
              Add Another Applicant
            </button>
          </section>

          {/* ================= DECEASED DETAILS ================= */}
          <section>
            <div className="flex items-center justify-between mb-5 pt-6 border-t border-slate-200 animate-on-scroll">
              <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                <span className="w-6 h-6 bg-[#8D81F2] text-white flex items-center justify-center text-xs rounded-none">
                  2
                </span>{" "}
                Deceased Owner Details
              </h2>
            </div>

            <div className="space-y-4">
              {deceasedList.map((deceased, index) => (
                <div
                  key={`deceased-${index}`}
                  className="relative p-5 md:p-6 bg-white border border-slate-200 shadow-sm transition hover:border-[#8D81F2]/40 rounded-none animate-on-scroll"
                  style={{ transitionDelay: `${index * 0.1}s` }}
                >
                  {deceasedList.length > 1 && (
                    <button
                      onClick={() =>
                        removeField(index, deceasedList, setDeceasedList)
                      }
                      className="absolute top-4 right-4 text-[10px] bg-red-50 text-red-600 px-2 py-1 hover:bg-red-100 font-bold uppercase tracking-wider transition rounded-none"
                    >
                      Remove
                    </button>
                  )}
                  <h3 className="text-xs font-bold text-[#8D81F2] mb-4 uppercase tracking-wider">
                    Deceased Person #{index + 1}
                  </h3>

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
              </svg>{" "}
              Add Another Deceased Owner
            </button>
          </section>

          {/* ================= PROPERTY DETAILS ================= */}
          <section className="animate-on-scroll">
            <div className="flex items-center justify-between mb-5 pt-6 border-t border-slate-200">
              <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                <span className="w-6 h-6 bg-[#8D81F2] text-white flex items-center justify-center text-xs rounded-none">
                  3
                </span>{" "}
                Property Information
              </h2>
            </div>
            <div className="grid md:grid-cols-2 gap-4 md:gap-5 p-5 md:p-6 bg-white border border-slate-200 shadow-sm rounded-none">
              <InputField
                label="Full Property Address"
                name="fullAddress"
                value={property.fullAddress}
                onChange={(e) => handleObjectChange(e, property, setProperty)}
                placeholder="e.g., 123 Main Street, Apt 4B, Cityville, State-123456"
                className="md:col-span-2"
              />

              <div className="md:col-span-2 border-t border-slate-200 mt-2 pt-4">
                <h3 className="text-sm font-bold text-slate-800 mb-4">
                  CIDCO Application Reference
                </h3>

                <div className="flex gap-6 mb-6">
                  <label className="flex items-center gap-2 cursor-pointer group">
                    <input
                      type="radio"
                      name="cidcoToggle"
                      checked={property.hasCidcoApp === true}
                      onChange={() =>
                        setProperty({ ...property, hasCidcoApp: true })
                      }
                      className="w-4 h-4 accent-[#8D81F2] cursor-pointer"
                    />
                    <span className="text-sm text-slate-700 font-semibold group-hover:text-[#8D81F2] transition-colors">
                      Yes, I have an application
                    </span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer group">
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
                      className="w-4 h-4 accent-[#8D81F2] cursor-pointer"
                    />
                    <span className="text-sm text-slate-700 font-semibold group-hover:text-[#8D81F2] transition-colors">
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

          {/* ================= COURT ORDER DETAILS ================= */}
          <section className="animate-on-scroll">
            <div className="flex items-center justify-between mb-5 pt-6 border-t border-slate-200">
              <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                <span className="w-6 h-6 bg-[#8D81F2] text-white flex items-center justify-center text-xs rounded-none">
                  4
                </span>{" "}
                Court Order Details
              </h2>
            </div>
            <div className="grid md:grid-cols-2 gap-4 md:gap-5 p-5 md:p-6 bg-slate-50 border border-slate-200 shadow-sm rounded-none">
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

          {/* ================= EXECUTION DETAILS ================= */}
          <section className="animate-on-scroll">
            <div className="flex items-center justify-between mb-5 pt-6 border-t border-slate-200">
              <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                <span className="w-6 h-6 bg-[#8D81F2] text-white flex items-center justify-center text-xs rounded-none">
                  5
                </span>{" "}
                Execution Details
              </h2>
            </div>
            <div className="grid md:grid-cols-2 gap-4 md:gap-5 p-5 md:p-6 bg-white border border-slate-200 shadow-sm rounded-none">
              <SelectField
                label="Execution Place"
                name="place"
                value={execution.place}
                onChange={(e) => handleObjectChange(e, execution, setExecution)}
                options={executionPlaces}
              />
              <InputField
                label="Execution Date"
                type="date"
                name="date"
                value={execution.date}
                onChange={(e) => handleObjectChange(e, execution, setExecution)}
                dateDisplayFormat="legal"
                placeholder="Select a day"
              />
            </div>
          </section>

          {/* ================= AUTHORITY LETTER TOGGLE ================= */}
          <section className="animate-on-scroll">
            <div className="flex items-center justify-between mb-5 pt-6 border-t border-slate-200">
              <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                <span className="w-6 h-6 bg-[#8D81F2] text-white flex items-center justify-center text-xs rounded-none">
                  6
                </span>{" "}
                Authority Letter
              </h2>
            </div>

            <div className="p-5 md:p-6 bg-white border border-slate-200 shadow-sm rounded-none">
              <p className="text-xs text-slate-500 mb-4 uppercase font-bold tracking-wider">
                Do you want to authorize a representative?
              </p>

              <div className="flex gap-6 mb-6">
                <label className="flex items-center gap-2 cursor-pointer group">
                  <input
                    type="radio"
                    name="authorityToggle"
                    checked={authority.isGranted === true}
                    onChange={() =>
                      setAuthority({ ...authority, isGranted: true })
                    }
                    className="w-4 h-4 accent-[#8D81F2] cursor-pointer"
                  />
                  <span className="text-sm text-slate-700 font-semibold group-hover:text-[#8D81F2] transition-colors">
                    Yes, generate Authority Letter
                  </span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer group">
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
                    className="w-4 h-4 accent-[#8D81F2] cursor-pointer"
                  />
                  <span className="text-sm text-slate-700 font-semibold group-hover:text-[#8D81F2] transition-colors">
                    No, I will attend personally
                  </span>
                </label>
              </div>

              {authority.isGranted && (
                <div className="grid md:grid-cols-2 gap-4 md:gap-5 pt-4 border-t border-slate-200 animate-fade-in animate-on-scroll">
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
        .animate-fade-in {
          animation: fadeIn 0.3s ease-in-out;
        }
        @keyframes fadeIn {
          from {
            opacity: 0;
            transform: translateY(-5px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        /* =========================================================
           PERFECT SCROLL ANIMATIONS (Slow & Synced)
           ========================================================= */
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

export default NewHeirship;
