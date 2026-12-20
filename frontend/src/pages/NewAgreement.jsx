import { useState, useRef } from "react";
import { useNavigate } from "react-router-dom";

import bgImage from "../assets/pcbg.png";
import whiteLogo from "../assets/wlogo.png";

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

const formatINR = (num) => {
  if (!num && num !== 0) return "₹0";
  return `₹${Number(num).toLocaleString("en-IN")}`;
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
        <label className="block text-[11px] text-slate-600 uppercase tracking-wider mb-1">
          {label}
        </label>
        <div className="relative">
          <input
            type="text"
            value={formatLegalDate(value) || ""}
            readOnly
            placeholder="Select a date..."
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
      <label className="block text-[11px] text-slate-600 uppercase tracking-wider mb-1">
        {label}
      </label>
      <input
        type={type}
        name={name}
        value={value}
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

const SectionHeader = ({ id, number, title }) => (
  <div id={id} className="scroll-mt-4 flex items-center gap-2.5 mb-2.5">
    <span className="w-5 h-5 rounded-full bg-[#0B1221] text-white text-[11px] flex items-center justify-center shrink-0">
      {number}
    </span>
    <h2 className="text-[16px] text-[#0F172A] tracking-tight">{title}</h2>
  </div>
);

const SECTIONS = [
  { id: "sec-sellers", number: "1", label: "Seller Details" },
  { id: "sec-purchasers", number: "2", label: "Purchaser Details" },
  { id: "sec-property", number: "3", label: "Property & Consideration" },
  { id: "sec-payments", number: "4", label: "Payment History" },
];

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

  const scrollToSection = (id) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  };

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

      const API_URL =
        import.meta.env?.VITE_API_URL || "https://draftonaut.onrender.com";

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
          ? String(extractedData.totalConsideration).replace(/[^0-9]/g, "")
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

    localStorage.setItem("currentFlow", "AgreementForSale");
    navigate("/upload-document");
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
        {/* LEFT NAVIGATION & LIVE SUMMARY RAIL (DESKTOP)             */}
        {/* ========================================================= */}
        <aside className="hidden lg:flex relative z-10 w-[30%] xl:w-[28%] h-full flex-col px-8 xl:px-10 py-6">
          {/* Top Logo */}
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

          {/* Scrollable Middle Area */}
          <div
            className="flex-1 overflow-y-auto hide-scrollbar space-y-6 pr-1 animate-enter"
            style={{ animationDelay: "0.06s" }}
          >
            <div>
              <h1 className="text-white text-2xl xl:text-[28px] leading-snug tracking-tight">
                Agreement for Sale
              </h1>
              <p className="text-white/70 text-[13px] mt-1.5 leading-relaxed">
                Complete party, property, and payment details to prepare your
                agreement draft.
              </p>
            </div>

            {/* Section Stepper */}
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

            {/* Live Financial Summary Card */}
            <div className="pt-4 border-t border-white/15 space-y-2">
              <p className="text-[10.5px] uppercase tracking-widest text-white/55">
                Live Summary
              </p>
              <div className="bg-white/[0.07] border border-white/12 rounded-xl p-3.5 space-y-2 text-xs">
                <div className="flex justify-between text-white/80">
                  <span>Consideration</span>
                  <span className="text-white">
                    {formatINR(totalConsiderationNum)}
                  </span>
                </div>
                <div className="flex justify-between text-white/80">
                  <span>Total Paid</span>
                  <span className="text-white">
                    {formatINR(totalPaymentsPaid)}
                  </span>
                </div>
                <div className="flex justify-between text-white/80">
                  <span>Loan Amount</span>
                  <span className="text-white">{formatINR(loanAmountNum)}</span>
                </div>
                <div className="pt-2 border-t border-white/10 flex justify-between text-white">
                  <span>Balance</span>
                  <span
                    className={
                      balanceAmount < 0 ? "text-red-300" : "text-sky-300"
                    }
                  >
                    {formatINR(balanceAmount)}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Bottom Back Button */}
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
              {/* Top Heading + Compact Upload Trigger */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100 animate-enter">
                <div>
                  <h1 className="text-xl sm:text-2xl text-[#0F172A] tracking-tight">
                    Generate New Agreement
                  </h1>
                  <p className="text-xs sm:text-[13px] text-slate-500 mt-0.5">
                    Auto-fill from an existing PDF/DOCX or enter details below.
                  </p>
                </div>

                <div className="shrink-0">
                  <input
                    type="file"
                    accept=".pdf,.doc,.docx"
                    ref={fileInputRef}
                    className="hidden"
                    onChange={handleFileUpload}
                  />
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={isExtracting}
                    className={`inline-flex items-center gap-2 px-4 py-2 bg-slate-50 hover:bg-slate-100 text-[#0B1221] border border-slate-200/90 hover:border-slate-300 rounded-xl text-xs sm:text-[13px] cursor-pointer transition-all ${
                      isExtracting ? "opacity-60 cursor-not-allowed" : ""
                    }`}
                  >
                    {isExtracting ? (
                      <>
                        <span className="w-3.5 h-3.5 border-2 border-[#0B1221] border-t-transparent rounded-full animate-spin" />
                        <span>Extracting...</span>
                      </>
                    ) : (
                      <>
                        <svg
                          className="w-4 h-4 text-slate-600"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                          strokeWidth="1.8"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"
                          />
                        </svg>
                        <span>Upload to Auto-Fill</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* ================= SECTION 1: SELLERS ================= */}
              <section
                className="animate-enter"
                style={{ animationDelay: "0.05s" }}
              >
                <SectionHeader
                  id="sec-sellers"
                  number="1"
                  title="Seller Details"
                />
                <div className="bg-slate-50/70 border border-slate-200/80 rounded-xl p-4 space-y-3">
                  <InputField
                    label="Common Address for All Sellers"
                    name="sellerAddress"
                    value={sellerAddress}
                    onChange={(e) => setSellerAddress(e.target.value)}
                    placeholder="Enter shared residential address..."
                  />

                  {sellers.map((seller, index) => (
                    <div
                      key={`seller-${index}`}
                      className="bg-white border border-slate-200/80 rounded-lg p-3.5 animate-enter"
                    >
                      <div className="flex justify-between items-center mb-2.5">
                        <span className="text-[11px] text-[#0B1221] bg-slate-100 border border-slate-200/70 px-2.5 py-0.5 rounded-md">
                          Seller #{index + 1}
                        </span>
                        {sellers.length > 1 && (
                          <button
                            type="button"
                            onClick={() =>
                              removeField(index, sellers, setSellers)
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
                          value={seller.title}
                          onChange={(e) =>
                            handleArrayChange(index, e, sellers, setSellers)
                          }
                          options={["Shri", "Smt.", "Mr.", "Mrs.", "Ms."]}
                          className="sm:col-span-2"
                        />
                        <InputField
                          label="Full Legal Name"
                          name="fullName"
                          value={seller.fullName}
                          onChange={(e) =>
                            handleArrayChange(index, e, sellers, setSellers)
                          }
                          placeholder="e.g. Rajesh Sharma"
                          className="sm:col-span-5"
                        />
                        <InputField
                          label="Age"
                          name="age"
                          type="number"
                          value={seller.age}
                          onChange={(e) =>
                            handleArrayChange(index, e, sellers, setSellers)
                          }
                          placeholder="Years"
                          className="sm:col-span-2"
                        />
                        <InputField
                          label="PAN Card No."
                          name="panCard"
                          value={seller.panCard}
                          onChange={(e) =>
                            handleArrayChange(index, e, sellers, setSellers)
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
                      addField(sellers, setSellers, {
                        title: "",
                        fullName: "",
                        age: "",
                        panCard: "",
                      })
                    }
                    className="inline-flex items-center gap-1.5 text-xs text-[#0B1221] bg-white border border-slate-200 hover:border-slate-300 hover:bg-slate-50 px-3.5 py-1.5 rounded-lg transition-all cursor-pointer"
                  >
                    <span>+</span>
                    <span>Add Seller</span>
                  </button>
                </div>
              </section>

              {/* ================= SECTION 2: PURCHASERS ================= */}
              <section
                className="animate-enter"
                style={{ animationDelay: "0.1s" }}
              >
                <SectionHeader
                  id="sec-purchasers"
                  number="2"
                  title="Purchaser Details"
                />
                <div className="bg-slate-50/70 border border-slate-200/80 rounded-xl p-4 space-y-3">
                  <InputField
                    label="Common Address for All Purchasers"
                    name="purchaserAddress"
                    value={purchaserAddress}
                    onChange={(e) => setPurchaserAddress(e.target.value)}
                    placeholder="Enter shared residential address..."
                  />

                  {purchasers.map((purchaser, index) => (
                    <div
                      key={`purchaser-${index}`}
                      className="bg-white border border-slate-200/80 rounded-lg p-3.5 animate-enter"
                    >
                      <div className="flex justify-between items-center mb-2.5">
                        <span className="text-[11px] text-[#0B1221] bg-slate-100 border border-slate-200/70 px-2.5 py-0.5 rounded-md">
                          Purchaser #{index + 1}
                        </span>
                        {purchasers.length > 1 && (
                          <button
                            type="button"
                            onClick={() =>
                              removeField(index, purchasers, setPurchasers)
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
                          className="sm:col-span-2"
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
                          placeholder="e.g. Amit Patil"
                          className="sm:col-span-5"
                        />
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
                          className="sm:col-span-2"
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
                          className="sm:col-span-3 uppercase"
                        />
                      </div>
                    </div>
                  ))}

                  <button
                    type="button"
                    onClick={() =>
                      addField(purchasers, setPurchasers, {
                        title: "",
                        fullName: "",
                        age: "",
                        panCard: "",
                      })
                    }
                    className="inline-flex items-center gap-1.5 text-xs text-[#0B1221] bg-white border border-slate-200 hover:border-slate-300 hover:bg-slate-50 px-3.5 py-1.5 rounded-lg transition-all cursor-pointer"
                  >
                    <span>+</span>
                    <span>Add Purchaser</span>
                  </button>
                </div>
              </section>

              {/* ================= SECTION 3: PROPERTY & CONSIDERATION ================= */}
              <section
                className="animate-enter"
                style={{ animationDelay: "0.15s" }}
              >
                <SectionHeader
                  id="sec-property"
                  number="3"
                  title="Property & Consideration"
                />
                <div className="space-y-3.5">
                  <div className="bg-slate-50/70 border border-slate-200/80 rounded-xl p-4 space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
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
                            ? `${property.propertyType} No.`
                            : "Flat / Unit No."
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
                        label="Building / Society Name"
                        name="buildingName"
                        value={property.buildingName}
                        onChange={handlePropertyChange}
                        placeholder="e.g. Sunshine CHS"
                      />
                      <InputField
                        label="Full Property Address"
                        name="fullAddress"
                        value={property.fullAddress}
                        onChange={handlePropertyChange}
                        placeholder="Detailed address of the property..."
                        className="sm:col-span-2 lg:col-span-4"
                      />
                    </div>

                    {/* Share Certificate */}
                    <div className="pt-3 border-t border-slate-200/70 space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-[11px] text-slate-600 uppercase tracking-wider">
                          Share Certificate Details
                        </span>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() =>
                              setProperty({
                                ...property,
                                isShareCertificateIssued: true,
                              })
                            }
                            className={`px-3 py-1 rounded-lg text-xs border transition-all cursor-pointer ${
                              property.isShareCertificateIssued
                                ? "bg-[#0B1221] text-white border-[#0B1221]"
                                : "bg-white text-slate-600 border-slate-200 hover:border-slate-300"
                            }`}
                          >
                            Issued
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setProperty({
                                ...property,
                                isShareCertificateIssued: false,
                                shareCertificateNumber: "",
                                shareDistinctiveNumberFrom: "",
                                shareDistinctiveNumberTo: "",
                              })
                            }
                            className={`px-3 py-1 rounded-lg text-xs border transition-all cursor-pointer ${
                              !property.isShareCertificateIssued
                                ? "bg-[#0B1221] text-white border-[#0B1221]"
                                : "bg-white text-slate-600 border-slate-200 hover:border-slate-300"
                            }`}
                          >
                            Not Issued
                          </button>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <InputField
                          label="Share Certificate No."
                          name="shareCertificateNumber"
                          value={property.shareCertificateNumber}
                          onChange={handlePropertyChange}
                          readOnly={!property.isShareCertificateIssued}
                          placeholder={
                            !property.isShareCertificateIssued
                              ? "N/A (Not Issued)"
                              : "e.g. 1502"
                          }
                        />
                        <InputField
                          label="Distinctive From"
                          name="shareDistinctiveNumberFrom"
                          value={property.shareDistinctiveNumberFrom}
                          onChange={handlePropertyChange}
                          readOnly={!property.isShareCertificateIssued}
                          placeholder={
                            !property.isShareCertificateIssued ? "N/A" : "From"
                          }
                        />
                        <InputField
                          label="Distinctive To"
                          name="shareDistinctiveNumberTo"
                          value={property.shareDistinctiveNumberTo}
                          onChange={handlePropertyChange}
                          readOnly={!property.isShareCertificateIssued}
                          placeholder={
                            !property.isShareCertificateIssued ? "N/A" : "To"
                          }
                        />
                      </div>
                    </div>

                    {/* Property Boundaries */}
                    <div className="pt-3 border-t border-slate-200/70">
                      <p className="text-[11px] text-slate-600 uppercase tracking-wider mb-2.5">
                        Property Boundaries
                      </p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                        <InputField
                          label="North By"
                          name="northBy"
                          value={property.northBy}
                          onChange={handlePropertyChange}
                        />
                        <InputField
                          label="South By"
                          name="southBy"
                          value={property.southBy}
                          onChange={handlePropertyChange}
                        />
                        <InputField
                          label="East By"
                          name="eastBy"
                          value={property.eastBy}
                          onChange={handlePropertyChange}
                        />
                        <InputField
                          label="West By"
                          name="westBy"
                          value={property.westBy}
                          onChange={handlePropertyChange}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Financial Overview */}
                  <div className="bg-slate-50/70 border border-slate-200/80 rounded-xl p-4 space-y-3">
                    <p className="text-[11px] text-slate-600 uppercase tracking-wider">
                      Financial Overview
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                      <InputField
                        label="Total Consideration"
                        type="number"
                        name="totalConsideration"
                        value={property.totalConsideration}
                        onChange={handlePropertyChange}
                        placeholder="₹ 0"
                      />
                      {showTDS && (
                        <InputField
                          className="animate-enter"
                          label="TDS Amount (1%)"
                          type="number"
                          name="tdsAmount"
                          value={property.tdsAmount}
                          onChange={handlePropertyChange}
                          placeholder="₹ 0"
                        />
                      )}
                      <InputField
                        label="Loan Amount"
                        type="number"
                        name="loanAmount"
                        value={property.loanAmount}
                        onChange={handlePropertyChange}
                        placeholder="₹ 0"
                      />
                      <SelectField
                        label="Loan Bank Name"
                        name="loanBankName"
                        value={property.loanBankName}
                        onChange={handlePropertyChange}
                        options={loanBankOptions}
                      />
                      <div className="sm:col-span-2 lg:col-span-4 bg-white border border-slate-200/90 rounded-lg p-3">
                        <InputField
                          label="Balance Amount To Be Paid (Auto-Calculated)"
                          type="number"
                          name="balanceAmount"
                          value={balanceAmount}
                          readOnly={true}
                          placeholder="₹ 0"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </section>

              {/* ================= SECTION 4: PAYMENTS ================= */}
              <section
                className="animate-enter"
                style={{ animationDelay: "0.2s" }}
              >
                <SectionHeader
                  id="sec-payments"
                  number="4"
                  title="Payment History"
                />
                <div className="bg-slate-50/70 border border-slate-200/80 rounded-xl p-4 space-y-3">
                  {payments.map((payment, index) => (
                    <div
                      key={`payment-${index}`}
                      className="bg-white border border-slate-200/80 rounded-lg p-3.5 space-y-3 animate-enter"
                    >
                      <div className="flex justify-between items-center">
                        <span className="text-[11px] text-[#0B1221] bg-slate-100 border border-slate-200/70 px-2.5 py-0.5 rounded-md">
                          Transaction #{index + 1}
                        </span>
                        {payments.length > 1 && (
                          <button
                            type="button"
                            onClick={() =>
                              removeField(index, payments, setPayments)
                            }
                            className="text-xs text-slate-400 hover:text-red-500 transition-colors cursor-pointer"
                          >
                            Remove
                          </button>
                        )}
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                        <SelectField
                          label="Payment Type"
                          name="paymentType"
                          value={payment.paymentType}
                          onChange={(e) =>
                            handleArrayChange(index, e, payments, setPayments)
                          }
                          options={["Full Payment", "Part Payment"]}
                          className="sm:col-span-2 lg:col-span-3"
                        />

                        {payment.paymentType === "Part Payment" && (
                          <div className="sm:col-span-2 lg:col-span-3 grid grid-cols-1 sm:grid-cols-2 gap-3 p-3 bg-slate-50 border border-slate-200/90 rounded-lg animate-enter">
                            <InputField
                              label="Token Amount"
                              type="number"
                              name="tokenAmount"
                              value={payment.tokenAmount}
                              onChange={(e) =>
                                handleArrayChange(
                                  index,
                                  e,
                                  payments,
                                  setPayments,
                                )
                              }
                              placeholder="₹ 0"
                            />
                            <SelectField
                              label="Token Payment Mode"
                              name="tokenMode"
                              value={payment.tokenMode}
                              onChange={(e) =>
                                handleArrayChange(
                                  index,
                                  e,
                                  payments,
                                  setPayments,
                                )
                              }
                              options={paymentModeOptions}
                            />
                          </div>
                        )}

                        <InputField
                          label={
                            payment.paymentType === "Part Payment"
                              ? "Main Amount Paid"
                              : "Total Amount Paid"
                          }
                          type="number"
                          name="amount"
                          value={payment.amount}
                          onChange={(e) =>
                            handleArrayChange(index, e, payments, setPayments)
                          }
                          placeholder="₹ 0"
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
                          className="sm:col-span-2"
                        />
                      </div>
                    </div>
                  ))}

                  <button
                    type="button"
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
                    className="inline-flex items-center gap-1.5 text-xs text-[#0B1221] bg-white border border-slate-200 hover:border-slate-300 hover:bg-slate-50 px-3.5 py-1.5 rounded-lg transition-all cursor-pointer"
                  >
                    <span>+</span>
                    <span>Add Transaction</span>
                  </button>
                </div>
              </section>
            </div>
          </div>

          {/* Compact Sticky Bottom Action Bar */}
          <div className="px-4 sm:px-6 lg:px-8 py-3 border-t border-slate-200/80 bg-white shrink-0">
            <div className="w-full flex items-center justify-between gap-3">
              <div className="hidden sm:flex flex-col">
                <span className="text-[10px] text-slate-400 uppercase tracking-widest">
                  Step 1 of 2
                </span>
                <span className="text-xs text-[#0F172A]">
                  Review &amp; Continue
                </span>
              </div>
              <button
                type="button"
                onClick={handleContinue}
                className="btn-premium group w-full sm:w-auto px-6 py-2.5 rounded-xl border border-slate-800/80 text-[13.5px] text-white tracking-wide flex items-center justify-center gap-2.5 cursor-pointer select-none"
              >
                <span className="relative z-10">Upload Documents</span>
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

export default NewAgreement;
