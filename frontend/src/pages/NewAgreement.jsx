import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";

import bgImage from "../assets/pcbg.png";
import logo from "../assets/logo.png";

const formatLegalDate = (dateString) => {
  if (!dateString) return "";

  // Split manually to avoid timezone shift issues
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

const InputField = ({
  label,
  type = "text",
  name,
  value,
  onChange,
  placeholder,
  className = "",
  readOnly = false,
  isLegalDate = false,
}) => {
  if (type === "date" && isLegalDate) {
    return (
      <div className={className}>
        <label className="block mb-1.5 text-[10px] font-poppins font-medium text-slate-500 uppercase tracking-wider">
          {label}
        </label>
        <div className="relative">
          <input
            type="text"
            value={formatLegalDate(value) || ""}
            readOnly
            placeholder="Select a date..."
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
        Select {label.replace(" Mode", "").replace(" Type", "")}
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

function NewAgreement() {
  const navigate = useNavigate();
  const scrollRef = useRef(null);
  const fileInputRef = useRef(null);

  const [isExtracting, setIsExtracting] = useState(false);

  // Dynamic States
  const [sellers, setSellers] = useState([
    { title: "", fullName: "", age: "", panCard: "" },
  ]);
  const [purchasers, setPurchasers] = useState([
    { title: "", fullName: "", age: "", panCard: "" },
  ]);
  const [sellerAddress, setSellerAddress] = useState("");
  const [purchaserAddress, setPurchaserAddress] = useState("");
  const [payments, setPayments] = useState([
    {
      paymentType: "",
      tokenAmount: "",
      tokenMode: "",
      amount: "",
      mode: "",
      date: "",
      bankName: "",
      transactionDetails: "",
    },
  ]);

  // Property State
  const [property, setProperty] = useState({
    propertyType: "",
    flatNumber: "",
    buildingName: "",
    fullAddress: "",
    agreementDate: "",
    isShareCertificateIssued: true,
    shareCertificateNumber: "",
    shareDistinctiveNumberFrom: "",
    shareDistinctiveNumberTo: "",
    northBy: "",
    southBy: "",
    eastBy: "",
    westBy: "",
    totalConsideration: "",
    tdsAmount: "",
    loanAmount: "",
    loanBankName: "",
  });

  const gradientStyle = {
    backgroundColor: "#8D81F2",
    backgroundImage:
      "linear-gradient(311deg, rgba(141, 129, 242, 1) 0%, rgba(255, 255, 255, 1) 100%)",
  };

  // Calculations
  const totalConsiderationNum = Number(property.totalConsideration) || 0;
  const loanAmountNum = Number(property.loanAmount) || 0;
  const totalPaymentsPaid = payments.reduce(
    (sum, p) => sum + (Number(p.amount) || 0) + (Number(p.tokenAmount) || 0),
    0,
  );
  const balanceAmount =
    totalConsiderationNum - totalPaymentsPaid - loanAmountNum;
  const showTDS = totalConsiderationNum > 5000000;

  const propertyTypeOptions = [
    "Flat",
    "Apartment",
    "Unit",
    "Shop",
    "Row House",
  ];
  const loanBankOptions = [
    "HDFC Bank",
    "ICICI Bank",
    "State Bank of India",
    "Axis Bank",
    "Kotak Mahindra Bank",
    "Bank of Baroda",
    "Punjab National Bank",
    "Canara Bank",
    "Union Bank of India",
    "IDBI Bank",
  ];
  const paymentModeOptions = ["Cash", "UPI", "RTGS", "NEFT", "Cheque", "Draft"];

  // Scroll Animations
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { root: scrollRef.current, rootMargin: "50px", threshold: 0.1 },
    );

    document
      .querySelectorAll(".animate-on-scroll:not(.is-visible)")
      .forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [
    sellers.length,
    purchasers.length,
    payments.length,
    property.isShareCertificateIssued,
    showTDS,
  ]);

  // =========================================================================
  // AI AUTOFILL DOCUMENT UPLOAD
  // =========================================================================
  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setIsExtracting(true);

    try {
      const formData = new FormData();
      formData.append("document", file);

      // --- FIX: Dynamic Backend URL instead of hardcoded localhost ---
      const API_URL =
        import.meta.env.VITE_API_URL ||
        process.env.REACT_APP_API_URL ||
        "https://draftonaut.onrender.com";

      const response = await fetch(`${API_URL}/api/extract`, {
        method: "POST",
        body: formData,
      });

      if (!response.ok) throw new Error("Failed to extract data from backend");
      const extractedData = await response.json();
      console.log("AI Extracted Data:", extractedData);

      if (extractedData.sellers?.length > 0) {
        setSellers(
          extractedData.sellers.map((s) => ({
            title: s.title || "",
            fullName: s.name || "",
            age: s.age || "",
            panCard: s.pan || "",
          })),
        );
      }

      if (extractedData.purchasers?.length > 0) {
        setPurchasers(
          extractedData.purchasers.map((p) => ({
            title: p.title || "",
            fullName: p.name || "",
            age: p.age || "",
            panCard: p.pan || "",
          })),
        );
      }

      if (extractedData.sellerAddress)
        setSellerAddress(extractedData.sellerAddress);
      if (extractedData.purchaserAddress)
        setPurchaserAddress(extractedData.purchaserAddress);

      if (extractedData.payments?.length > 0) {
        setPayments(
          extractedData.payments.map((p) => ({
            paymentType: p.paymentType || "Part Payment",
            tokenAmount: p.tokenAmount || "",
            tokenMode: p.tokenMode || "",
            amount: p.amount || "",
            mode: p.mode || "",
            date: p.date || "",
            bankName: p.bankName || "",
            transactionDetails: p.transactionDetails || "",
          })),
        );
      }

      setProperty((prev) => ({
        ...prev,
        flatNumber: extractedData.flatNo || prev.flatNumber,
        buildingName: extractedData.societyName || prev.buildingName,
        fullAddress:
          extractedData.receiptFullAddress ||
          extractedData.propertyAddress ||
          prev.fullAddress,
        shareCertificateNumber:
          extractedData.shareCertificateNumber || prev.shareCertificateNumber,
        shareDistinctiveNumberFrom:
          extractedData.shareDistinctiveFrom || prev.shareDistinctiveNumberFrom,
        shareDistinctiveNumberTo:
          extractedData.shareDistinctiveTo || prev.shareDistinctiveNumberTo,
        isShareCertificateIssued:
          !!(
            extractedData.shareCertificateNumber ||
            extractedData.shareDistinctiveFrom
          ) || prev.isShareCertificateIssued,
        totalConsideration: extractedData.totalConsideration
          ? extractedData.totalConsideration.replace(/[^0-9]/g, "")
          : prev.totalConsideration,
        loanBankName: extractedData.bankName || prev.loanBankName,
      }));
    } catch (error) {
      console.error("Extraction error:", error);
      alert("Failed to read document. Please ensure your backend is running.");
    } finally {
      setIsExtracting(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  // State Handlers
  const handlePropertyChange = (e) =>
    setProperty({ ...property, [e.target.name]: e.target.value });

  const handleArrayChange = (index, e, state, setState) => {
    setState(
      state.map((item, i) => {
        if (i === index) {
          if (
            e.target.name === "paymentType" &&
            e.target.value === "Full Payment"
          ) {
            return {
              ...item,
              [e.target.name]: e.target.value,
              tokenAmount: "",
              tokenMode: "",
            };
          }
          return { ...item, [e.target.name]: e.target.value };
        }
        return item;
      }),
    );
  };

  const addField = (state, setState, defaultObject) =>
    setState([...state, defaultObject]);
  const removeField = (index, state, setState) =>
    setState(state.filter((_, i) => i !== index));

  const generatePartyFormats = (parties, commonAddress) => {
    const validParties = parties.filter((p) => p.fullName.trim() !== "");
    if (validParties.length === 0) return null;
    let memberStrings = [];
    let addressStr = commonAddress || "[Address]";

    validParties.forEach((p, i) => {
      let prefix = p.title ? `${p.title} ` : "";
      if (validParties.length === 1) {
        memberStrings.push(
          `${prefix}${p.fullName}, aged ${p.age || "[Age]"} years, having PAN card ${p.panCard || "[PAN]"}`,
        );
      } else {
        memberStrings.push(
          `(${i + 1}) ${prefix}${p.fullName}, aged ${p.age || "[Age]"} years, ${i === 0 ? `having PAN card ${p.panCard || "[PAN]"}` : `(${p.panCard || "[PAN]"})`}`,
        );
      }
    });
    return (
      memberStrings.join(", ") +
      (validParties.length > 1
        ? ` both/all residing at ${addressStr}.`
        : ` residing at ${addressStr}.`)
    );
  };

  const handleContinue = () => {
    localStorage.setItem(
      "agreementForm",
      JSON.stringify({
        sellers,
        sellerAddress,
        purchasers,
        purchaserAddress,
        property: {
          ...property,
          balanceAmount,
          agreementDate: formatLegalDate(property.agreementDate),
          rawAgreementDate: property.agreementDate,
        },
        payments: payments.map((p) => ({
          ...p,
          formattedDate: formatLegalDate(p.date),
        })),
        generatedClauses: {
          sellersFormatted: generatePartyFormats(sellers, sellerAddress),
          purchasersFormatted: generatePartyFormats(
            purchasers,
            purchaserAddress,
          ),
        },
      }),
    );

    // --> CRITICAL ADDITION: Tell the app we are doing an Agreement for Sale
    localStorage.setItem("currentFlow", "AgreementForSale");

    navigate("/upload-document");
  };

  return (
    <>
      <style>
        {`
          @import url('https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@300;400;500;600;700&family=Poppins:wght@300;400;500;600&display=swap');
          .font-futura { font-family: "Futura PT", system-ui, sans-serif; }
          .font-poppins { font-family: 'Poppins', sans-serif; }
          .font-pp-agrandir { font-family: 'PP Agrandir', "Futura PT", system-ui, sans-serif; }
          .custom-slim-scroll::-webkit-scrollbar { width: 6px; }
          .custom-slim-scroll::-webkit-scrollbar-track { background: transparent; }
          .custom-slim-scroll::-webkit-scrollbar-thumb { background-color: rgba(203, 213, 225, 0.8); border-radius: 0px; }
          .animate-fade-in { animation: fadeIn 0.3s ease-in-out; }
          @keyframes fadeIn { from { opacity: 0; transform: translateY(-5px); } to { opacity: 1; transform: translateY(0); } }
          .animate-pulse-slow { animation: pulseSlow 2s infinite; }
          @keyframes pulseSlow { 0%, 100% { opacity: 1; } 50% { opacity: 0.6; } }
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

      <div className="fixed inset-0 w-full overflow-hidden font-futura flex bg-slate-50">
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
            className="absolute top-12 left-22 h-14 object-contain cursor-pointer"
            onClick={() => navigate("/")}
          />
          <div className="flex flex-col items-start text-[#0169fe] text-[3rem] sm:text-[3.5rem] md:text-[6rem] lg:text-[7.5rem] xl:text-[7.5rem] leading-[0.85] tracking-normal font-barlow-condensed font-light uppercase">
            <span className="clip-type type-1">DRAFT</span>
            <span className="clip-type type-2">IN</span>
            <span className="clip-type type-3">SECONDS</span>
          </div>
          <p className="font-poppins text-[0.75rem] md:text-[1.1rem] lg:text-[1.1rem] leading-snug font-light mt-4 md:mt-5 clip-type type-4 text-[#0169fe] opacity-90 tracking-wide max-w-sm md:max-w-md lg:max-w-lg whitespace-normal drop-shadow-sm">
            Say goodbye to manual paperwork. Generate flawless & Accurate,
            customized agreements instantly.
          </p>
        </div>

        <div
          ref={scrollRef}
          className="absolute right-0 top-0 h-full w-full lg:w-1/2 z-20 flex flex-col bg-white/95 backdrop-blur-md shadow-2xl overflow-y-auto custom-slim-scroll border-l border-slate-200/50"
        >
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

          <div className="w-full flex flex-col px-5 sm:px-10 lg:px-12 max-w-5xl mx-auto lg:pt-10 pb-20 space-y-10">
            <div
              className="pt-6 lg:pt-0 animate-on-scroll"
              style={{ transitionDelay: "0.1s" }}
            >
              <div className="inline-block font-poppins bg-[#f8f7ff] text-[#8D81F2] font-medium text-[10px] px-3 py-1.5 mb-3 rounded-none tracking-widest uppercase border-[0.5px] border-[#efedff]">
                AI Powered Agreement
              </div>
              <h1 className="font-pp-agrandir text-2xl lg:text-3xl font-medium text-slate-900 mb-2 tracking-tight">
                Generate New Agreement
              </h1>
              <p className="font-poppins text-slate-500 text-sm font-light mb-6">
                Fill in the details below to draft your legal document
                instantly.
              </p>

              <hr className="border-slate-100 mb-6" />

              <input
                type="file"
                accept=".pdf,.doc,.docx"
                ref={fileInputRef}
                className="hidden"
                onChange={handleFileUpload}
              />
              <button
                onClick={() => fileInputRef.current?.click()}
                disabled={isExtracting}
                className={`w-full flex items-center justify-center gap-3 bg-[#f8f9fb] border border-slate-200 text-slate-600 font-poppins text-xs font-semibold tracking-widest uppercase py-5 rounded-none transition-colors shadow-sm ${isExtracting ? "opacity-70 cursor-not-allowed" : "hover:bg-slate-100"}`}
              >
                {isExtracting ? (
                  <span className="flex items-center gap-2 animate-pulse-slow">
                    <svg
                      className="animate-spin w-5 h-5"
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
                    Extracting Info...
                  </span>
                ) : (
                  <>
                    <svg
                      className="w-5 h-5 text-slate-400"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="1.5"
                        d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"
                      />
                    </svg>
                    UPLOAD DOCUMENT TO AUTO-FILL
                  </>
                )}
              </button>
            </div>

            {/* SELLERS */}
            <section className="animate-on-scroll">
              <SectionHeader number="1" title="Seller Details" />
              <div className="p-5 mb-5 bg-[#fcfdff] border-[0.5px] border-slate-200 rounded-none shadow-sm">
                <InputField
                  label="Common Address for All Sellers"
                  name="sellerAddress"
                  value={sellerAddress}
                  onChange={(e) => setSellerAddress(e.target.value)}
                  placeholder="Enter the shared residential address here..."
                />
              </div>
              <div className="space-y-4">
                {sellers.map((seller, index) => (
                  <div
                    key={`seller-${index}`}
                    className="relative p-5 md:p-6 bg-white border-[0.5px] border-slate-200 shadow-sm transition hover:border-[#8D81F2]/40 rounded-none animate-on-scroll"
                    style={{ transitionDelay: `${index * 0.1}s` }}
                  >
                    <div className="flex justify-between items-center mb-4">
                      <h3 className="font-poppins text-[#8D81F2] font-medium text-[10px] tracking-widest uppercase border-[0.5px] border-[#8D81F2] px-2 py-1 bg-[#f8f7ff]">
                        Seller #{index + 1}
                      </h3>
                      {sellers.length > 1 && (
                        <button
                          onClick={() =>
                            removeField(index, sellers, setSellers)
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
                          value={seller.title}
                          onChange={(e) =>
                            handleArrayChange(index, e, sellers, setSellers)
                          }
                          options={["Shri", "Smt.", "Mr.", "Mrs.", "Ms."]}
                          className="w-[35%]"
                        />
                        <InputField
                          label="Full Legal Name"
                          name="fullName"
                          value={seller.fullName}
                          onChange={(e) =>
                            handleArrayChange(index, e, sellers, setSellers)
                          }
                          placeholder="e.g. John Doe"
                          className="w-[65%]"
                        />
                      </div>
                      <div className="flex gap-3">
                        <InputField
                          label="Age"
                          name="age"
                          type="number"
                          value={seller.age}
                          onChange={(e) =>
                            handleArrayChange(index, e, sellers, setSellers)
                          }
                          placeholder="Years"
                          className="w-[35%]"
                        />
                        <InputField
                          label="PAN Card No."
                          name="panCard"
                          value={seller.panCard}
                          onChange={(e) =>
                            handleArrayChange(index, e, sellers, setSellers)
                          }
                          placeholder="ABCDE1234F"
                          className="w-[65%] uppercase"
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              <button
                onClick={() =>
                  addField(sellers, setSellers, {
                    title: "",
                    fullName: "",
                    age: "",
                    panCard: "",
                  })
                }
                className="font-poppins flex items-center justify-center gap-2 border-[0.5px] border-[#8D81F2] bg-[#f8f7ff] text-[#8D81F2] text-xs font-medium px-4 py-3 rounded-none hover:bg-[#8D81F2] hover:text-white transition-all mt-6 w-full sm:w-auto"
              >
                <span className="text-lg leading-none font-light">+</span> ADD
                ANOTHER SELLER
              </button>
            </section>
            <hr className="border-slate-100 animate-on-scroll" />

            {/* PURCHASERS */}
            <section className="animate-on-scroll">
              <SectionHeader number="2" title="Purchaser Details" />
              <div className="p-5 mb-5 bg-[#fcfdff] border-[0.5px] border-slate-200 rounded-none shadow-sm">
                <InputField
                  label="Common Address for All Purchasers"
                  name="purchaserAddress"
                  value={purchaserAddress}
                  onChange={(e) => setPurchaserAddress(e.target.value)}
                  placeholder="Enter the shared residential address here..."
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
                        Purchaser #{index + 1}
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
                    <div className="grid md:grid-cols-2 gap-4 md:gap-5">
                      <div className="flex gap-3">
                        <SelectField
                          label="Title"
                          name="title"
                          value={purchaser.title}
                          onChange={(e) =>
                            handleArrayChange(
                              index,
                              e,
                              purchasers,
                              setPurchasers,
                            )
                          }
                          options={["Shri", "Smt.", "Mr.", "Mrs.", "Ms."]}
                          className="w-[35%]"
                        />
                        <InputField
                          label="Full Legal Name"
                          name="fullName"
                          value={purchaser.fullName}
                          onChange={(e) =>
                            handleArrayChange(
                              index,
                              e,
                              purchasers,
                              setPurchasers,
                            )
                          }
                          placeholder="e.g. Jane Doe"
                          className="w-[65%]"
                        />
                      </div>
                      <div className="flex gap-3">
                        <InputField
                          label="Age"
                          name="age"
                          type="number"
                          value={purchaser.age}
                          onChange={(e) =>
                            handleArrayChange(
                              index,
                              e,
                              purchasers,
                              setPurchasers,
                            )
                          }
                          placeholder="Years"
                          className="w-[35%]"
                        />
                        <InputField
                          label="PAN Card No."
                          name="panCard"
                          value={purchaser.panCard}
                          onChange={(e) =>
                            handleArrayChange(
                              index,
                              e,
                              purchasers,
                              setPurchasers,
                            )
                          }
                          placeholder="ABCDE1234F"
                          className="w-[65%] uppercase"
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              <button
                onClick={() =>
                  addField(purchasers, setPurchasers, {
                    title: "",
                    fullName: "",
                    age: "",
                    panCard: "",
                  })
                }
                className="font-poppins flex items-center justify-center gap-2 border-[0.5px] border-[#8D81F2] bg-[#f8f7ff] text-[#8D81F2] text-xs font-medium px-4 py-3 rounded-none hover:bg-[#8D81F2] hover:text-white transition-all mt-6 w-full sm:w-auto"
              >
                <span className="text-lg leading-none font-light">+</span> ADD
                ANOTHER PURCHASER
              </button>
            </section>
            <hr className="border-slate-100 animate-on-scroll" />

            {/* PROPERTY */}
            <section className="animate-on-scroll">
              <SectionHeader number="3" title="Property & Consideration" />
              <div className="grid md:grid-cols-2 gap-4 md:gap-5 p-5 md:p-6 bg-white border-[0.5px] border-slate-200 shadow-sm mb-6 rounded-none">
                <SelectField
                  label="Property Type"
                  name="propertyType"
                  value={property.propertyType}
                  onChange={handlePropertyChange}
                  options={propertyTypeOptions}
                />
                <InputField
                  label="Date of Agreement"
                  type="date"
                  name="agreementDate"
                  value={property.agreementDate}
                  onChange={handlePropertyChange}
                  isLegalDate={true}
                />
                <InputField
                  label={
                    property.propertyType
                      ? `${property.propertyType} Number`
                      : "Flat/Unit/Shop Number"
                  }
                  name="flatNumber"
                  value={property.flatNumber}
                  onChange={handlePropertyChange}
                  placeholder={
                    property.propertyType
                      ? `e.g. ${property.propertyType} 101`
                      : "e.g. A-101"
                  }
                />
                <InputField
                  label="Building Name"
                  name="buildingName"
                  value={property.buildingName}
                  onChange={handlePropertyChange}
                  placeholder="e.g. Sunshine Apartments"
                />
                <InputField
                  label="Full Property Address"
                  name="fullAddress"
                  value={property.fullAddress}
                  onChange={handlePropertyChange}
                  placeholder="Detailed address of the property..."
                  className="md:col-span-2"
                />

                <div className="md:col-span-2 mt-4 md:mt-6 border-b border-slate-100 pb-4 mb-2">
                  <h3 className="font-poppins text-xs font-medium text-slate-800 uppercase tracking-wide mb-4">
                    Share Certificate Details
                  </h3>
                  <div className="flex gap-6 mb-2">
                    <label className="font-poppins flex items-center gap-2 cursor-pointer group">
                      <input
                        type="radio"
                        name="shareCertStatus"
                        checked={property.isShareCertificateIssued === true}
                        onChange={() =>
                          setProperty({
                            ...property,
                            isShareCertificateIssued: true,
                          })
                        }
                        className="w-3.5 h-3.5 accent-[#8D81F2] rounded-none cursor-pointer"
                      />
                      <span className="text-xs text-slate-700 font-medium tracking-wide uppercase group-hover:text-[#8D81F2] transition-colors">
                        Issued
                      </span>
                    </label>
                    <label className="font-poppins flex items-center gap-2 cursor-pointer group">
                      <input
                        type="radio"
                        name="shareCertStatus"
                        checked={property.isShareCertificateIssued === false}
                        onChange={() =>
                          setProperty({
                            ...property,
                            isShareCertificateIssued: false,
                            shareCertificateNumber: "",
                            shareDistinctiveNumberFrom: "",
                            shareDistinctiveNumberTo: "",
                          })
                        }
                        className="w-3.5 h-3.5 accent-[#8D81F2] rounded-none cursor-pointer"
                      />
                      <span className="text-xs text-slate-700 font-medium tracking-wide uppercase group-hover:text-[#8D81F2] transition-colors">
                        Not Issued
                      </span>
                    </label>
                  </div>
                </div>

                <InputField
                  className="animate-on-scroll"
                  label="Share Certificate Number"
                  name="shareCertificateNumber"
                  value={property.shareCertificateNumber}
                  onChange={handlePropertyChange}
                  readOnly={!property.isShareCertificateIssued}
                  placeholder={
                    !property.isShareCertificateIssued ? "N/A (Not Issued)" : ""
                  }
                />
                <InputField
                  className="animate-on-scroll"
                  label="Distinctive Number From"
                  name="shareDistinctiveNumberFrom"
                  value={property.shareDistinctiveNumberFrom}
                  onChange={handlePropertyChange}
                  readOnly={!property.isShareCertificateIssued}
                  placeholder={
                    !property.isShareCertificateIssued ? "N/A (Not Issued)" : ""
                  }
                />
                <InputField
                  className="animate-on-scroll"
                  label="Distinctive Number To"
                  name="shareDistinctiveNumberTo"
                  value={property.shareDistinctiveNumberTo}
                  onChange={handlePropertyChange}
                  readOnly={!property.isShareCertificateIssued}
                  placeholder={
                    !property.isShareCertificateIssued ? "N/A (Not Issued)" : ""
                  }
                />

                <div className="md:col-span-2 mt-4 md:mt-6 animate-on-scroll">
                  <h3 className="font-poppins text-xs font-medium text-slate-800 uppercase tracking-wide border-b border-slate-100 pb-2 mb-4">
                    Property Boundaries
                  </h3>
                </div>
                <InputField
                  className="animate-on-scroll"
                  label="North By"
                  name="northBy"
                  value={property.northBy}
                  onChange={handlePropertyChange}
                />
                <InputField
                  className="animate-on-scroll"
                  label="South By"
                  name="southBy"
                  value={property.southBy}
                  onChange={handlePropertyChange}
                />
                <InputField
                  className="animate-on-scroll"
                  label="East By"
                  name="eastBy"
                  value={property.eastBy}
                  onChange={handlePropertyChange}
                />
                <InputField
                  className="animate-on-scroll"
                  label="West By"
                  name="westBy"
                  value={property.westBy}
                  onChange={handlePropertyChange}
                />
              </div>

              <div className="grid md:grid-cols-2 gap-4 md:gap-5 p-5 md:p-6 bg-[#fcfdff] border-[0.5px] border-slate-200 shadow-sm rounded-none animate-on-scroll">
                <div className="md:col-span-2 mb-1">
                  <h3 className="font-poppins text-xs font-medium text-slate-800 uppercase tracking-wide border-b border-slate-100 pb-2">
                    Financial Overview
                  </h3>
                </div>
                <InputField
                  label="Total Consideration Amount"
                  type="number"
                  name="totalConsideration"
                  value={property.totalConsideration}
                  onChange={handlePropertyChange}
                  placeholder="₹ 0.00"
                />
                {showTDS && (
                  <div className="animate-fade-in animate-on-scroll">
                    <InputField
                      label="TDS Amount (1%)"
                      type="number"
                      name="tdsAmount"
                      value={property.tdsAmount}
                      onChange={handlePropertyChange}
                      placeholder="₹ 0.00"
                    />
                  </div>
                )}
                <div className="animate-on-scroll">
                  <InputField
                    label="Loan Amount"
                    type="number"
                    name="loanAmount"
                    value={property.loanAmount}
                    onChange={handlePropertyChange}
                    placeholder="₹ 0.00"
                  />
                </div>
                <div className="animate-on-scroll">
                  <SelectField
                    label="Loan Bank Name"
                    name="loanBankName"
                    value={property.loanBankName}
                    onChange={handlePropertyChange}
                    options={loanBankOptions}
                  />
                </div>
                <div className="md:col-span-2 mt-2 p-4 bg-[#8D81F2]/5 border-[0.5px] border-[#8D81F2]/20 rounded-none animate-on-scroll">
                  <InputField
                    label="Balance Amount To Be Paid (Auto-Calculated)"
                    type="number"
                    name="balanceAmount"
                    value={balanceAmount}
                    readOnly={true}
                    placeholder="₹ 0.00"
                  />
                </div>
              </div>
            </section>
            <hr className="border-slate-100 animate-on-scroll" />

            {/* PAYMENTS */}
            <section className="animate-on-scroll">
              <SectionHeader number="4" title="Payment History" />
              <div className="space-y-5">
                {payments.map((payment, index) => (
                  <div
                    key={`payment-${index}`}
                    className="relative p-5 md:p-6 bg-white border-[0.5px] border-slate-200 shadow-sm transition hover:border-[#8D81F2]/40 rounded-none animate-on-scroll"
                    style={{ transitionDelay: `${index * 0.1}s` }}
                  >
                    <div className="flex justify-between items-center mb-5">
                      <h3 className="font-poppins text-[#8D81F2] font-medium text-[10px] tracking-widest uppercase border-[0.5px] border-[#8D81F2] px-2 py-1 bg-[#f8f7ff]">
                        Transaction #{index + 1}
                      </h3>
                      {payments.length > 1 && (
                        <button
                          onClick={() =>
                            removeField(index, payments, setPayments)
                          }
                          className="font-poppins text-red-400 hover:text-red-600 text-[10px] font-medium uppercase tracking-widest transition-colors"
                        >
                          Remove
                        </button>
                      )}
                    </div>
                    <div className="grid md:grid-cols-2 gap-4 md:gap-5">
                      <div className="md:col-span-2">
                        <SelectField
                          label="Payment Type"
                          name="paymentType"
                          value={payment.paymentType}
                          onChange={(e) =>
                            handleArrayChange(index, e, payments, setPayments)
                          }
                          options={["Full Payment", "Part Payment"]}
                        />
                      </div>
                      {payment.paymentType === "Part Payment" && (
                        <div className="md:col-span-2 grid md:grid-cols-2 gap-4 md:gap-5 p-4 md:p-5 bg-[#8D81F2]/5 border-[0.5px] border-[#8D81F2]/30 relative overflow-hidden animate-fade-in rounded-none">
                          <div className="absolute left-0 top-0 bottom-0 w-1.5 bg-[#8D81F2]"></div>
                          <div className="md:col-span-2">
                            <p className="font-poppins text-[10px] font-medium text-[#8D81F2] uppercase tracking-wide flex items-center gap-1.5">
                              <svg
                                className="w-3.5 h-3.5"
                                fill="currentColor"
                                viewBox="0 0 20 20"
                              >
                                <path
                                  fillRule="evenodd"
                                  d="M11.3 1.046A1 1 0 0112 2v5h4a1 1 0 01.82 1.573l-7 10A1 1 0 018 18v-5H4a1 1 0 01-.82-1.573l7-10a1 1 0 011.12-.38z"
                                  clipRule="evenodd"
                                />
                              </svg>
                              Token Payment Details
                            </p>
                          </div>
                          <InputField
                            label="Token Amount"
                            type="number"
                            name="tokenAmount"
                            value={payment.tokenAmount}
                            onChange={(e) =>
                              handleArrayChange(index, e, payments, setPayments)
                            }
                            placeholder="₹ 0.00"
                          />
                          <SelectField
                            label="Token Payment Mode"
                            name="tokenMode"
                            value={payment.tokenMode}
                            onChange={(e) =>
                              handleArrayChange(index, e, payments, setPayments)
                            }
                            options={paymentModeOptions}
                          />
                        </div>
                      )}
                      <InputField
                        label={
                          payment.paymentType === "Part Payment"
                            ? "Remaining / Main Amount Paid"
                            : "Total Amount Paid"
                        }
                        type="number"
                        name="amount"
                        value={payment.amount}
                        onChange={(e) =>
                          handleArrayChange(index, e, payments, setPayments)
                        }
                        placeholder="₹ 0.00"
                      />
                      <SelectField
                        label="Payment Mode"
                        name="mode"
                        value={payment.mode}
                        onChange={(e) =>
                          handleArrayChange(index, e, payments, setPayments)
                        }
                        options={paymentModeOptions}
                      />
                      <InputField
                        label="Date of Payment"
                        type="date"
                        name="date"
                        value={payment.date}
                        onChange={(e) =>
                          handleArrayChange(index, e, payments, setPayments)
                        }
                        isLegalDate={true}
                      />
                      <InputField
                        label="Bank Name"
                        name="bankName"
                        value={payment.bankName}
                        onChange={(e) =>
                          handleArrayChange(index, e, payments, setPayments)
                        }
                        placeholder="e.g. HDFC Bank"
                      />
                      <InputField
                        label="Transaction / Cheque Details"
                        name="transactionDetails"
                        value={payment.transactionDetails}
                        onChange={(e) =>
                          handleArrayChange(index, e, payments, setPayments)
                        }
                        placeholder="Ref No. / Cheque No."
                        className="md:col-span-2"
                      />
                    </div>
                  </div>
                ))}
              </div>
              <button
                onClick={() =>
                  addField(payments, setPayments, {
                    paymentType: "",
                    tokenAmount: "",
                    tokenMode: "",
                    amount: "",
                    date: "",
                    mode: "",
                    bankName: "",
                    transactionDetails: "",
                  })
                }
                className="font-poppins flex items-center justify-center gap-2 border-[0.5px] border-[#8D81F2] bg-[#f8f7ff] text-[#8D81F2] text-xs font-medium px-4 py-3 rounded-none hover:bg-[#8D81F2] hover:text-white transition-all mt-6 w-full sm:w-auto"
              >
                <span className="text-lg leading-none font-light">+</span> ADD
                ANOTHER TRANSACTION
              </button>
            </section>

            {/* FOOTER */}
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
                UPLOAD DOCUMENTS{" "}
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

export default NewAgreement;
