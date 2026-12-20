import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";

import bgImage from "../assets/pcbg.png";
import whiteLogo from "../assets/wlogo.png";

// =========================================================================
// DATE & NUMBER FORMATTERS
// =========================================================================
const formatLegalDate = (dateString) => {
  if (!dateString) return "";
  const parts = dateString.split("-");
  if (parts.length !== 3) return dateString;
  const year = parts[0];
  const month = parts[1];
  const day = parts[2];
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

const formatPaymentDate = (dateString) => {
  if (!dateString) return "";
  const [year, month, day] = dateString.split("-");
  if (!year || !month || !day) return dateString;
  return `${day}.${month}.${year}`;
};

const formatIndianComma = (value) => {
  if (!value) return "";
  const num = value.toString().replace(/\D/g, "");
  if (!num) return "";
  return Number(num).toLocaleString("en-IN");
};

const convertNumberToWords = (amount) => {
  if (!amount) return "";
  let num = parseInt(amount.toString().replace(/,/g, ""), 10);
  if (isNaN(num)) return "";
  if (num === 0) return "Zero Only";

  const a = [
    "",
    "One",
    "Two",
    "Three",
    "Four",
    "Five",
    "Six",
    "Seven",
    "Eight",
    "Nine",
    "Ten",
    "Eleven",
    "Twelve",
    "Thirteen",
    "Fourteen",
    "Fifteen",
    "Sixteen",
    "Seventeen",
    "Eighteen",
    "Nineteen",
  ];
  const b = [
    "",
    "",
    "Twenty",
    "Thirty",
    "Forty",
    "Fifty",
    "Sixty",
    "Seventy",
    "Eighty",
    "Ninety",
  ];

  const numToWords = (n) => {
    if (n < 20) return a[n];
    return b[Math.floor(n / 10)] + (n % 10 !== 0 ? " " + a[n % 10] : "");
  };

  let word = "";
  if (Math.floor(num / 10000000) > 0) {
    word += numToWords(Math.floor(num / 10000000)) + " Crore ";
    num %= 10000000;
  }
  if (Math.floor(num / 100000) > 0) {
    word += numToWords(Math.floor(num / 100000)) + " Lakh ";
    num %= 100000;
  }
  if (Math.floor(num / 1000) > 0) {
    word += numToWords(Math.floor(num / 1000)) + " Thousand ";
    num %= 1000;
  }
  if (Math.floor(num / 100) > 0) {
    word += numToWords(Math.floor(num / 100)) + " Hundred ";
    num %= 100;
  }
  if (num > 0) {
    word += numToWords(num);
  }
  return word.trim() + " Only";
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
  isLegalDate = false,
  isPaymentDate = false,
}) => {
  if (type === "date" && (isLegalDate || isPaymentDate)) {
    const displayValue = value
      ? isPaymentDate
        ? formatPaymentDate(value)
        : formatLegalDate(value)
      : "";

    return (
      <div className={className}>
        <label className="block text-[11px] text-slate-600 uppercase tracking-wider mb-1">
          {label}
        </label>
        <div className="relative">
          <input
            type="text"
            value={displayValue}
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
  { id: "sec-execution", number: "1", label: "Execution Details" },
  { id: "sec-sellers", number: "2", label: "Transferor (Seller)" },
  { id: "sec-purchasers", number: "3", label: "Transferee (Purchaser)" },
  { id: "sec-property", number: "4", label: "Property & Society" },
  { id: "sec-financials", number: "5", label: "Financials & Tranches" },
  { id: "sec-stamps", number: "6", label: "Prev. Deed & Stamps" },
];

// =========================================================================
// MAIN COMPONENT
// =========================================================================
function RishiVohraSaleDeed() {
  const navigate = useNavigate();
  const scrollRef = useRef(null);
  const fileInputRef = useRef(null);
  const [isExtracting, setIsExtracting] = useState(false);
  const [extractionStatus, setExtractionStatus] = useState(
    "Upload to Auto-Fill",
  );

  const [sellers, setSellers] = useState([
    { title: "", fullName: "", age: "", panCard: "" },
  ]);
  const [sellerAddress, setSellerAddress] = useState("");
  const [purchasers, setPurchasers] = useState([
    { title: "", fullName: "", age: "", panCard: "" },
  ]);
  const [transfereeAddress, setTransfereeAddress] = useState("");

  const [execution, setExecution] = useState({ place: "", date: "" });
  const [property, setProperty] = useState({
    fullPropertyAddress: "",
    societyName: "",
    societyRegNo: "",
    societyRegDate: "",
    shareCertificateNo: "",
    distinctiveFrom: "",
    distinctiveTo: "",
    previousAgreementDate: "",
    subRegistrarOffice: "",
    previousRegistrationNo: "",
    registrationFee: "30,000",
    registrationFeeWords: "Thirty Thousand Only",
  });

  const [financials, setFinancials] = useState({
    totalConsideration: "",
    totalConsiderationWords: "",
    tokenAmount: "",
    tokenAmountWords: "",
    tokenMode: "Cheque",
    chequeNo: "",
    chequeDate: "",
    bankName: "",
    loanBalanceAmount: "",
    loanBalanceAmountWords: "",
    loanBankName: "",
    loanBranch: "",
    loanRefNo: "",
    loanDate: "",
    loanTimeframeDays: "",
    stampDuty: "",
    stampDutyWords: "",
    tdsAmount: "",
    tdsAmountWords: "",
    tdsRefNo: "",
    tdsDate: "",
  });

  const [partPayments, setPartPayments] = useState([]);
  const [showToken, setShowToken] = useState(false);
  const [showLoan, setShowLoan] = useState(false);
  const [isTdsApplicable, setIsTdsApplicable] = useState(false);

  const paymentModeOptions = [
    "Cheque",
    "RTGS",
    "NEFT",
    "UPI",
    "Cash",
    "Demand Draft",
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
    "GP Parsik Bank",
  ];
  const executionPlaceOptions = [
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
  ];

  const scrollToSection = (id) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  // Auto-calculate 6% Stamp Duty & 1% TDS (if Consideration >= 50,00,000)
  useEffect(() => {
    const rawVal = financials.totalConsideration
      ? financials.totalConsideration.replace(/,/g, "")
      : "";
    const consideration = parseFloat(rawVal);
    const newStampDuty = consideration ? (consideration * 0.06).toFixed(0) : "";

    const qualifiesForTds = !isNaN(consideration) && consideration >= 5000000;
    const newTds = qualifiesForTds ? (consideration * 0.01).toFixed(0) : "";

    setIsTdsApplicable(qualifiesForTds);

    setFinancials((prev) => ({
      ...prev,
      stampDuty: financials.totalConsideration
        ? formatIndianComma(newStampDuty)
        : prev.stampDuty,
      stampDutyWords: convertNumberToWords(newStampDuty),
      tdsAmount: qualifiesForTds ? formatIndianComma(newTds) : "",
      tdsAmountWords: qualifiesForTds ? convertNumberToWords(newTds) : "",
      tdsRefNo: qualifiesForTds ? prev.tdsRefNo : "",
      tdsDate: qualifiesForTds ? prev.tdsDate : "",
    }));
  }, [financials.totalConsideration]);

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setIsExtracting(true);

    const fileExtension = file.name.split(".").pop().toLowerCase();
    const isPDF = fileExtension === "pdf";
    const isWord = fileExtension === "doc" || fileExtension === "docx";

    if (isPDF) {
      setExtractionStatus("Extracting PDF...");
    } else if (isWord) {
      setExtractionStatus("Extracting DOCX...");
    } else {
      setExtractionStatus("Extracting...");
    }

    try {
      const formData = new FormData();
      formData.append("document", file);
      const API_URL = "https://draftonaut.onrender.com";

      const endpoint = isPDF
        ? `${API_URL}/api/extract-pdf`
        : `${API_URL}/api/extract-docx`;

      const response = await fetch(endpoint, {
        method: "POST",
        body: formData,
      });

      if (!response.ok) throw new Error("Failed to extract data");

      const data = await response.json();

      if (data.execution) {
        setExecution((prev) => ({
          place: data.execution.place || prev.place,
          date: data.execution.date || prev.date,
        }));
      }

      if (data.sellers && data.sellers.length > 0) {
        setSellers(
          data.sellers.map((s) => ({
            title: s.title || "",
            fullName: s.name || s.fullName || "",
            age: s.age ? s.age.toString().replace(/\D/g, "") : "",
            panCard: s.pan || s.panCard || "",
          })),
        );
      }

      if (data.purchasers && data.purchasers.length > 0) {
        setPurchasers(
          data.purchasers.map((p) => ({
            title: p.title || "",
            fullName: p.name || p.fullName || "",
            age: p.age ? p.age.toString().replace(/\D/g, "") : "",
            panCard: p.pan || p.panCard || "",
          })),
        );
      }

      if (data.sellerAddress) setSellerAddress(data.sellerAddress);
      if (data.purchaserAddress) setTransfereeAddress(data.purchaserAddress);

      if (data.property) {
        setProperty((prev) => ({
          ...prev,
          fullPropertyAddress:
            data.property.fullPropertyAddress || prev.fullPropertyAddress,
          societyName: data.property.societyName || prev.societyName,
          societyRegNo: data.property.societyRegNo || prev.societyRegNo,
          societyRegDate: data.property.societyRegDate || prev.societyRegDate,
          shareCertificateNo:
            data.property.shareCertificateNo || prev.shareCertificateNo,
          distinctiveFrom:
            data.property.distinctiveFrom || prev.distinctiveFrom,
          distinctiveTo: data.property.distinctiveTo || prev.distinctiveTo,
          subRegistrarOffice:
            data.property.subRegistrarOffice || prev.subRegistrarOffice,
          previousRegistrationNo:
            data.property.previousRegistrationNo || prev.previousRegistrationNo,
          previousAgreementDate:
            data.property.previousAgreementDate || prev.previousAgreementDate,
        }));
      }

      if (data.financials) {
        if (data.financials.totalConsideration) {
          const clean = data.financials.totalConsideration
            .toString()
            .replace(/[^0-9]/g, "");
          setFinancials((prev) => ({
            ...prev,
            totalConsideration: formatIndianComma(clean),
            totalConsiderationWords: convertNumberToWords(clean),
          }));
        }

        if (data.financials.tokenAmount) {
          const tokenClean = data.financials.tokenAmount
            .toString()
            .replace(/[^0-9]/g, "");
          setFinancials((prev) => ({
            ...prev,
            tokenAmount: formatIndianComma(tokenClean),
            tokenAmountWords: convertNumberToWords(tokenClean),
            tokenMode: data.financials.tokenMode || prev.tokenMode,
            chequeNo: data.financials.chequeNo || prev.chequeNo,
            bankName: data.financials.bankName || prev.bankName,
            chequeDate: data.financials.chequeDate || prev.chequeDate,
          }));
          setShowToken(true);
        }
      }

      if (
        data.partPayments &&
        Array.isArray(data.partPayments) &&
        data.partPayments.length > 0
      ) {
        setPartPayments(
          data.partPayments.map((p) => ({
            paymentType: p.paymentType || "Part Payment",
            amount: p.amount
              ? formatIndianComma(p.amount.toString().replace(/[^0-9]/g, ""))
              : "",
            amountWords: p.amount
              ? convertNumberToWords(p.amount.toString().replace(/[^0-9]/g, ""))
              : "",
            mode: p.mode || "Cheque",
            refNo: p.refNo || "",
            bank: p.bank || "",
            date: p.date || "",
          })),
        );
      }
    } catch (error) {
      console.error("Extraction error:", error);
      alert(
        "Failed to extract document data. Please ensure the file format is correct.",
      );
    } finally {
      setIsExtracting(false);
      setExtractionStatus("Upload to Auto-Fill");
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const handleObjectChange = (e, state, setState) =>
    setState({ ...state, [e.target.name]: e.target.value });

  const handleFinancialsChange = (e) => {
    let { name, value } = e.target;
    const amountFields = [
      "totalConsideration",
      "tokenAmount",
      "loanBalanceAmount",
      "stampDuty",
      "tdsAmount",
    ];
    let cleanValue = value;
    if (amountFields.includes(name)) {
      cleanValue = value.replace(/,/g, "");
      if (cleanValue && isNaN(cleanValue)) return;
      value = formatIndianComma(cleanValue);
    }
    setFinancials((prev) => ({
      ...prev,
      [name]: value,
      [`${name}Words`]: amountFields.includes(name)
        ? convertNumberToWords(cleanValue)
        : prev[`${name}Words`],
    }));
  };

  const handlePropertyChange = (e) => {
    let { name, value } = e.target;
    if (name === "registrationFee") {
      const clean = value.replace(/,/g, "");
      if (clean && isNaN(clean)) return;
      setProperty((prev) => ({
        ...prev,
        registrationFee: formatIndianComma(clean),
        registrationFeeWords: convertNumberToWords(clean),
      }));
    } else {
      setProperty((prev) => ({ ...prev, [name]: value }));
    }
  };

  const addPartPayment = () =>
    setPartPayments([
      ...partPayments,
      {
        paymentType: "Part Payment",
        amount: "",
        amountWords: "",
        mode: "Cheque",
        refNo: "",
        bank: "",
        date: "",
      },
    ]);

  const removePartPayment = (index) =>
    setPartPayments(partPayments.filter((_, i) => i !== index));

  const handlePartPaymentChange = (index, e) => {
    let { name, value } = e.target;
    const updated = [...partPayments];
    if (name === "amount") {
      const raw = value.replace(/,/g, "");
      if (raw && isNaN(raw)) return;
      value = formatIndianComma(raw);
      updated[index].amountWords = convertNumberToWords(raw);
    }
    updated[index][name] = value;
    setPartPayments(updated);
  };

  const handleArrayChange = (index, e, state, setState) => {
    const { name, value } = e.target;
    setState(
      state.map((item, i) => (i === index ? { ...item, [name]: value } : item)),
    );
  };

  const addField = (state, setState, defaultObj) =>
    setState([...state, defaultObj]);

  const removeField = (index, state, setState) =>
    setState(state.filter((_, i) => i !== index));

  const generatePartyFormats = (parties, commonAddress) => {
    const validParties = parties.filter((p) => p.fullName.trim() !== "");
    if (validParties.length === 0) return null;
    let memberStrings = validParties.map((p, i) => {
      let prefix = p.title ? `${p.title} ` : "";
      let ageStr = p.age ? p.age : "___";
      let panStr = p.panCard ? p.panCard : "___________";
      let baseStr = `${prefix}${p.fullName}, aged ${ageStr} years, having PAN-${panStr}`;
      return validParties.length === 1
        ? `${baseStr}, Adult/s, Indian Inhabitant/s`
        : `${i + 1}. ${baseStr}`;
    });
    let addressStr = commonAddress ? commonAddress : "___________";
    return (
      memberStrings.join(" & ") +
      (validParties.length > 1
        ? `, both/all Adult/s, Indian Inhabitant/s, residing at ${addressStr}`
        : `, residing at ${addressStr}`)
    );
  };

  const handleContinue = () => {
    localStorage.setItem(
      "agreementForm",
      JSON.stringify({
        transferors: sellers,
        transferorAddress: sellerAddress,
        transferees: purchasers,
        transfereeAddress,
        execution: {
          place: execution.place,
          date: formatLegalDate(execution.date),
        },
        property: {
          ...property,
          previousAgreementDateFormatted: property.previousAgreementDate
            ? formatLegalDate(property.previousAgreementDate)
            : "",
          societyRegDateFormatted: property.societyRegDate
            ? formatLegalDate(property.societyRegDate)
            : "",
        },
        financials: {
          ...financials,
          chequeDateFormatted: financials.chequeDate
            ? formatPaymentDate(financials.chequeDate)
            : "",
          loanDateFormatted: financials.loanDate
            ? formatPaymentDate(financials.loanDate)
            : "",
          tdsDateFormatted: financials.tdsDate
            ? formatPaymentDate(financials.tdsDate)
            : "",
        },
        partPayments: partPayments.map((p) => ({
          ...p,
          formattedDate: p.date ? formatPaymentDate(p.date) : "",
        })),
        generatedClauses: {
          transferorsFormatted: generatePartyFormats(sellers, sellerAddress),
          transfereesFormatted: generatePartyFormats(
            purchasers,
            transfereeAddress,
          ),
        },
      }),
    );
    localStorage.setItem("currentFlow", "RishiVohraSaleDeed");
    navigate("/rishi-vohra-sale-deed-preview");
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
        {/* LEFT NAVIGATION & LIVE DUTY SUMMARY RAIL (DESKTOP)        */}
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
                Sale Deed
              </h1>
              <p className="text-white/70 text-[13px] mt-1.5 leading-relaxed">
                Auto-fill from a PDF/DOCX or enter details with live 6% stamp
                duty and 1% TDS calculation.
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

            {/* Live Financial & Duty Summary */}
            <div className="pt-4 border-t border-white/15 space-y-2">
              <p className="text-[10.5px] uppercase tracking-widest text-white/55">
                Duty &amp; Value Summary
              </p>
              <div className="bg-white/[0.07] border border-white/12 rounded-xl p-3.5 space-y-2 text-xs">
                <div className="flex justify-between text-white/80">
                  <span>Consideration</span>
                  <span className="text-white">
                    {financials.totalConsideration
                      ? `₹${financials.totalConsideration}`
                      : "₹0"}
                  </span>
                </div>
                <div className="flex justify-between text-white/80">
                  <span>Stamp Duty (6%)</span>
                  <span className="text-white">
                    {financials.stampDuty ? `₹${financials.stampDuty}` : "₹0"}
                  </span>
                </div>
                <div className="flex justify-between text-white/80">
                  <span>Reg. Fee</span>
                  <span className="text-white">
                    ₹{property.registrationFee || "0"}
                  </span>
                </div>
                {isTdsApplicable && financials.tdsAmount && (
                  <div className="pt-2 border-t border-white/10 flex justify-between text-amber-200">
                    <span>TDS (1%)</span>
                    <span>₹{financials.tdsAmount}</span>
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
              {/* Top Heading + Compact Auto-Fill Upload */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100 animate-enter">
                <div>
                  <h1 className="text-xl sm:text-2xl text-[#0F172A] tracking-tight">
                    Generate Sale Deed
                  </h1>
                  <p className="text-xs sm:text-[13px] text-slate-500 mt-0.5">
                    Upload a PDF/DOCX to auto-fill or enter details manually.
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
                        <span>{extractionStatus}</span>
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
                        <span>{extractionStatus}</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* ================= SECTION 1: EXECUTION ================= */}
              <section
                className="animate-enter"
                style={{ animationDelay: "0.04s" }}
              >
                <SectionHeader
                  id="sec-execution"
                  number="1"
                  title="Execution Details"
                />
                <div className="bg-slate-50/70 border border-slate-200/80 rounded-xl p-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <InputField
                    isLegalDate={true}
                    label="Execution Date"
                    name="date"
                    onChange={(e) =>
                      setExecution({ ...execution, date: e.target.value })
                    }
                    type="date"
                    value={execution.date}
                  />
                  <SelectField
                    label="Place of Execution"
                    name="place"
                    onChange={(e) =>
                      setExecution({ ...execution, place: e.target.value })
                    }
                    value={execution.place}
                    options={executionPlaceOptions}
                  />
                </div>
              </section>

              {/* ================= SECTION 2: SELLERS ================= */}
              <section
                className="animate-enter"
                style={{ animationDelay: "0.08s" }}
              >
                <SectionHeader
                  id="sec-sellers"
                  number="2"
                  title="Transferor (Seller) Details"
                />
                <div className="bg-slate-50/70 border border-slate-200/80 rounded-xl p-4 space-y-3">
                  <InputField
                    label="Common Address for All Transferors"
                    name="sellerAddress"
                    onChange={(e) => setSellerAddress(e.target.value)}
                    value={sellerAddress}
                    placeholder="e.g. Room No. 101, XYZ Building..."
                  />

                  {sellers.map((seller, index) => (
                    <div
                      key={`seller-${index}`}
                      className="bg-white border border-slate-200/80 rounded-lg p-3.5 animate-enter"
                    >
                      <div className="flex justify-between items-center mb-2.5">
                        <span className="text-[11px] text-[#0B1221] bg-slate-100 border border-slate-200/70 px-2.5 py-0.5 rounded-md">
                          Transferor #{index + 1}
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
                          onChange={(e) =>
                            handleArrayChange(index, e, sellers, setSellers)
                          }
                          value={seller.title}
                          options={["Shri", "Smt.", "Mr.", "Mrs.", "Ms."]}
                          className="sm:col-span-2"
                        />
                        <InputField
                          label="Full Legal Name"
                          name="fullName"
                          onChange={(e) =>
                            handleArrayChange(index, e, sellers, setSellers)
                          }
                          value={seller.fullName}
                          placeholder="e.g. Rajesh Sharma"
                          className="sm:col-span-5"
                        />
                        <InputField
                          label="Age"
                          name="age"
                          onChange={(e) =>
                            handleArrayChange(index, e, sellers, setSellers)
                          }
                          type="number"
                          value={seller.age}
                          placeholder="Years"
                          className="sm:col-span-2"
                        />
                        <InputField
                          label="PAN Card No."
                          name="panCard"
                          onChange={(e) =>
                            handleArrayChange(index, e, sellers, setSellers)
                          }
                          value={seller.panCard}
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
                    <span>Add Transferor</span>
                  </button>
                </div>
              </section>

              {/* ================= SECTION 3: PURCHASERS ================= */}
              <section
                className="animate-enter"
                style={{ animationDelay: "0.12s" }}
              >
                <SectionHeader
                  id="sec-purchasers"
                  number="3"
                  title="Transferee (Purchaser) Details"
                />
                <div className="bg-slate-50/70 border border-slate-200/80 rounded-xl p-4 space-y-3">
                  <InputField
                    label="Common Address for All Transferees"
                    name="transfereeAddress"
                    onChange={(e) => setTransfereeAddress(e.target.value)}
                    value={transfereeAddress}
                    placeholder="e.g. Flat No. 5, ABC Apartments..."
                  />

                  {purchasers.map((purchaser, index) => (
                    <div
                      key={`purchaser-${index}`}
                      className="bg-white border border-slate-200/80 rounded-lg p-3.5 animate-enter"
                    >
                      <div className="flex justify-between items-center mb-2.5">
                        <span className="text-[11px] text-[#0B1221] bg-slate-100 border border-slate-200/70 px-2.5 py-0.5 rounded-md">
                          Transferee #{index + 1}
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
                          onChange={(e) =>
                            handleArrayChange(
                              index,
                              e,
                              purchasers,
                              setPurchasers,
                            )
                          }
                          value={purchaser.title}
                          options={["Shri", "Smt.", "Mr.", "Mrs.", "Ms."]}
                          className="sm:col-span-2"
                        />
                        <InputField
                          label="Full Legal Name"
                          name="fullName"
                          onChange={(e) =>
                            handleArrayChange(
                              index,
                              e,
                              purchasers,
                              setPurchasers,
                            )
                          }
                          value={purchaser.fullName}
                          placeholder="e.g. Amit Patil"
                          className="sm:col-span-5"
                        />
                        <InputField
                          label="Age"
                          name="age"
                          onChange={(e) =>
                            handleArrayChange(
                              index,
                              e,
                              purchasers,
                              setPurchasers,
                            )
                          }
                          type="number"
                          value={purchaser.age}
                          placeholder="Years"
                          className="sm:col-span-2"
                        />
                        <InputField
                          label="PAN Card No."
                          name="panCard"
                          onChange={(e) =>
                            handleArrayChange(
                              index,
                              e,
                              purchasers,
                              setPurchasers,
                            )
                          }
                          value={purchaser.panCard}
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
                    <span>Add Transferee</span>
                  </button>
                </div>
              </section>

              {/* ================= SECTION 4: PROPERTY & SOCIETY ================= */}
              <section
                className="animate-enter"
                style={{ animationDelay: "0.16s" }}
              >
                <SectionHeader
                  id="sec-property"
                  number="4"
                  title="Property & Society Details"
                />
                <div className="bg-slate-50/70 border border-slate-200/80 rounded-xl p-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <InputField
                    className="sm:col-span-2"
                    label="Full Property Address (Schedule-I)"
                    name="fullPropertyAddress"
                    onChange={(e) =>
                      handleObjectChange(e, property, setProperty)
                    }
                    value={property.fullPropertyAddress}
                    placeholder="FLAT No. 103, on the 1ST FLOOR..."
                  />
                  <InputField
                    className="sm:col-span-2"
                    label="Society Name"
                    name="societyName"
                    onChange={(e) =>
                      handleObjectChange(e, property, setProperty)
                    }
                    value={property.societyName}
                    placeholder="KOPARKHAIRANE, NISARG Co-op. Housing Society Ltd."
                  />
                  <InputField
                    label="Society Reg. No."
                    name="societyRegNo"
                    onChange={(e) =>
                      handleObjectChange(e, property, setProperty)
                    }
                    value={property.societyRegNo}
                    placeholder="N.B.O.M/CIDCO/..."
                  />
                  <InputField
                    isLegalDate={true}
                    label="Society Reg. Date"
                    name="societyRegDate"
                    onChange={(e) =>
                      handleObjectChange(e, property, setProperty)
                    }
                    type="date"
                    value={property.societyRegDate}
                  />
                  <InputField
                    label="Share Certificate Number"
                    name="shareCertificateNo"
                    onChange={(e) =>
                      handleObjectChange(e, property, setProperty)
                    }
                    value={property.shareCertificateNo}
                  />
                  <div className="grid grid-cols-2 gap-2.5">
                    <InputField
                      label="Distinctive From"
                      name="distinctiveFrom"
                      onChange={(e) =>
                        handleObjectChange(e, property, setProperty)
                      }
                      value={property.distinctiveFrom}
                    />
                    <InputField
                      label="Distinctive To"
                      name="distinctiveTo"
                      onChange={(e) =>
                        handleObjectChange(e, property, setProperty)
                      }
                      value={property.distinctiveTo}
                    />
                  </div>
                </div>
              </section>

              {/* ================= SECTION 5: FINANCIAL OVERVIEW ================= */}
              <section
                className="animate-enter"
                style={{ animationDelay: "0.2s" }}
              >
                <SectionHeader
                  id="sec-financials"
                  number="5"
                  title="Financial Overview & Payment Tranches"
                />
                <div className="bg-slate-50/70 border border-slate-200/80 rounded-xl p-4 space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <InputField
                      label="Total Consideration Amount (Rs.)"
                      name="totalConsideration"
                      value={financials.totalConsideration}
                      onChange={handleFinancialsChange}
                      placeholder="e.g. 55,00,000"
                    />
                    <InputField
                      label="Total Consideration (In Words)"
                      name="totalConsiderationWords"
                      value={financials.totalConsiderationWords}
                      readOnly
                    />
                  </div>

                  {/* AUTOMATIC 1% TDS SECTION */}
                  {isTdsApplicable && (
                    <div className="p-3.5 bg-amber-50/90 border border-amber-200 rounded-lg space-y-3 animate-enter">
                      <p className="text-[11px] text-amber-800 uppercase tracking-wider">
                        1% TDS Deduction (Applicable on Rs. 50 Lakhs &amp;
                        Above)
                      </p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <InputField
                          label="1% TDS Amount (Rs.)"
                          name="tdsAmount"
                          value={financials.tdsAmount}
                          onChange={handleFinancialsChange}
                        />
                        <InputField
                          label="TDS Amount in Words"
                          name="tdsAmountWords"
                          value={financials.tdsAmountWords}
                          readOnly
                        />
                        <InputField
                          label="Form 26QB / Challan / Ref No. (Optional)"
                          name="tdsRefNo"
                          value={financials.tdsRefNo}
                          onChange={handleFinancialsChange}
                          placeholder="e.g. Challan No. 12345"
                        />
                        <InputField
                          label="TDS Payment / Deduction Date (Optional)"
                          type="date"
                          name="tdsDate"
                          value={financials.tdsDate}
                          onChange={handleFinancialsChange}
                          isPaymentDate={true}
                        />
                      </div>
                    </div>
                  )}

                  {/* Add Payment Tranche Buttons */}
                  <div className="pt-3 border-t border-slate-200/70">
                    <p className="text-[11px] text-slate-600 uppercase tracking-wider mb-2">
                      Add Payment Tranches
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {!showToken && (
                        <button
                          type="button"
                          onClick={() => setShowToken(true)}
                          className="px-3 py-1.5 bg-white border border-slate-200 hover:border-[#0B1221] text-[#0B1221] text-xs rounded-lg transition-colors cursor-pointer"
                        >
                          + Token
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={addPartPayment}
                        className="px-3 py-1.5 bg-white border border-slate-200 hover:border-[#0B1221] text-[#0B1221] text-xs rounded-lg transition-colors cursor-pointer"
                      >
                        + Part or Full Payment
                      </button>
                      {!showLoan && (
                        <button
                          type="button"
                          onClick={() => setShowLoan(true)}
                          className="px-3 py-1.5 bg-white border border-slate-200 hover:border-[#0B1221] text-[#0B1221] text-xs rounded-lg transition-colors cursor-pointer"
                        >
                          + Bank Loan Tranche
                        </button>
                      )}
                    </div>
                  </div>

                  {/* TOKEN */}
                  {showToken && (
                    <div className="bg-white border border-slate-200/80 rounded-lg p-3.5 space-y-3 animate-enter">
                      <div className="flex justify-between items-center">
                        <span className="text-[11px] text-[#0B1221] bg-slate-100 border border-slate-200/70 px-2.5 py-0.5 rounded-md">
                          Token Amount
                        </span>
                        <button
                          type="button"
                          onClick={() => setShowToken(false)}
                          className="text-xs text-slate-400 hover:text-red-500 transition-colors cursor-pointer"
                        >
                          Remove
                        </button>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <InputField
                          label="Amount (Rs.)"
                          name="tokenAmount"
                          value={financials.tokenAmount}
                          onChange={handleFinancialsChange}
                        />
                        <InputField
                          label="Amount in Words"
                          name="tokenAmountWords"
                          value={financials.tokenAmountWords}
                          readOnly
                        />
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-2 border-t border-slate-100">
                        <SelectField
                          label="Payment Mode"
                          name="tokenMode"
                          value={financials.tokenMode}
                          onChange={handleFinancialsChange}
                          options={paymentModeOptions}
                        />
                        <InputField
                          label="Date"
                          type="date"
                          name="chequeDate"
                          value={financials.chequeDate}
                          onChange={handleFinancialsChange}
                          isPaymentDate={true}
                        />
                        <InputField
                          label="Ref / Cheque No."
                          name="chequeNo"
                          value={financials.chequeNo}
                          onChange={handleFinancialsChange}
                        />
                        <InputField
                          label="Bank Name"
                          name="bankName"
                          value={financials.bankName}
                          onChange={handleFinancialsChange}
                        />
                      </div>
                    </div>
                  )}

                  {/* PART / FULL PAYMENTS */}
                  {partPayments.map((payment, index) => (
                    <div
                      key={index}
                      className="bg-white border border-slate-200/80 rounded-lg p-3.5 space-y-3 animate-enter"
                    >
                      <div className="flex justify-between items-center">
                        <span className="text-[11px] text-[#0B1221] bg-slate-100 border border-slate-200/70 px-2.5 py-0.5 rounded-md">
                          Payment Tranche #{index + 1}
                        </span>
                        <button
                          type="button"
                          onClick={() => removePartPayment(index)}
                          className="text-xs text-slate-400 hover:text-red-500 transition-colors cursor-pointer"
                        >
                          Remove
                        </button>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <SelectField
                          label="Payment Type"
                          name="paymentType"
                          value={payment.paymentType}
                          onChange={(e) => handlePartPaymentChange(index, e)}
                          options={["Part Payment", "Full & Final Payment"]}
                        />
                        <InputField
                          label="Amount (Rs.)"
                          name="amount"
                          value={payment.amount}
                          onChange={(e) => handlePartPaymentChange(index, e)}
                        />
                        <InputField
                          label="Amount in Words"
                          name="amountWords"
                          value={payment.amountWords}
                          readOnly
                        />
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-2 border-t border-slate-100">
                        <SelectField
                          label="Payment Mode"
                          name="mode"
                          value={payment.mode}
                          onChange={(e) => handlePartPaymentChange(index, e)}
                          options={paymentModeOptions}
                        />
                        <InputField
                          label="Date"
                          type="date"
                          name="date"
                          value={payment.date}
                          onChange={(e) => handlePartPaymentChange(index, e)}
                          isPaymentDate={true}
                        />
                        <InputField
                          label="Ref / UTR No."
                          name="refNo"
                          value={payment.refNo}
                          onChange={(e) => handlePartPaymentChange(index, e)}
                        />
                        <InputField
                          label="Bank Name & Branch"
                          name="bank"
                          value={payment.bank}
                          onChange={(e) => handlePartPaymentChange(index, e)}
                          placeholder="e.g. GP PARSIK BANK, BHANDUP"
                        />
                      </div>
                    </div>
                  ))}

                  {/* BANK LOAN TRANCHE */}
                  {showLoan && (
                    <div className="bg-white border border-slate-200/80 rounded-lg p-3.5 space-y-3 animate-enter">
                      <div className="flex justify-between items-center">
                        <span className="text-[11px] text-[#0B1221] bg-slate-100 border border-slate-200/70 px-2.5 py-0.5 rounded-md">
                          Bank Loan Tranche
                        </span>
                        <button
                          type="button"
                          onClick={() => setShowLoan(false)}
                          className="text-xs text-slate-400 hover:text-red-500 transition-colors cursor-pointer"
                        >
                          Remove
                        </button>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <InputField
                          label="Loan Amount (Rs.)"
                          name="loanBalanceAmount"
                          value={financials.loanBalanceAmount}
                          onChange={handleFinancialsChange}
                        />
                        <InputField
                          label="Loan Amount in Words"
                          name="loanBalanceAmountWords"
                          value={financials.loanBalanceAmountWords}
                          readOnly
                        />
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 border-t border-slate-100">
                        <SelectField
                          label="Bank / Institution (Optional)"
                          name="loanBankName"
                          value={financials.loanBankName}
                          onChange={handleFinancialsChange}
                          options={loanBankOptions}
                        />
                        <InputField
                          label="Branch & City"
                          name="loanBranch"
                          value={financials.loanBranch}
                          onChange={handleFinancialsChange}
                          placeholder="Br. BHANDUP (WEST), MUMBAI"
                        />
                        <InputField
                          label="Timeframe (Days)"
                          name="loanTimeframeDays"
                          value={financials.loanTimeframeDays}
                          onChange={handleFinancialsChange}
                          placeholder="e.g. 30"
                        />
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <InputField
                          label="Ref / UTR No."
                          name="loanRefNo"
                          value={financials.loanRefNo}
                          onChange={handleFinancialsChange}
                          placeholder="PJSBR32026082"
                        />
                        <InputField
                          label="Date"
                          type="date"
                          name="loanDate"
                          value={financials.loanDate}
                          onChange={handleFinancialsChange}
                          isPaymentDate={true}
                        />
                      </div>
                    </div>
                  )}
                </div>
              </section>

              {/* ================= SECTION 6: PREVIOUS AGREEMENT & STAMPS ================= */}
              <section
                className="animate-enter"
                style={{ animationDelay: "0.24s" }}
              >
                <SectionHeader
                  id="sec-stamps"
                  number="6"
                  title="Previous Agreement, Stamp Duty & Registration"
                />
                <div className="bg-slate-50/70 border border-slate-200/80 rounded-xl p-4 space-y-3.5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <InputField
                      isLegalDate={true}
                      label="Date of Agreement for Sale"
                      name="previousAgreementDate"
                      onChange={(e) =>
                        handleObjectChange(e, property, setProperty)
                      }
                      type="date"
                      value={property.previousAgreementDate}
                    />
                    <InputField
                      label="Sub-Registrar Office"
                      name="subRegistrarOffice"
                      onChange={(e) =>
                        handleObjectChange(e, property, setProperty)
                      }
                      value={property.subRegistrarOffice}
                      placeholder="THANE-8"
                    />
                    <InputField
                      className="sm:col-span-2"
                      label="Document Registration No."
                      name="previousRegistrationNo"
                      onChange={(e) =>
                        handleObjectChange(e, property, setProperty)
                      }
                      value={property.previousRegistrationNo}
                      placeholder="TNN8-14562-2026"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-3 border-t border-slate-200/70">
                    <InputField
                      label="Stamp Duty Amount (Rs.) (Auto 6%)"
                      name="stampDuty"
                      value={financials.stampDuty}
                      onChange={handleFinancialsChange}
                      placeholder="Auto-calculated"
                    />
                    <InputField
                      label="Registration Fee (Rs.)"
                      name="registrationFee"
                      value={property.registrationFee}
                      onChange={handlePropertyChange}
                      placeholder="30,000"
                    />
                  </div>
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
                <span className="relative z-10">Generate Sale Deed</span>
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

export default RishiVohraSaleDeed;
