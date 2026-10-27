import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";

import bgImage from "../assets/pcbg.png";
import logo from "../assets/logo.png";

// Utility: Date Formatter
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
  const [isFocused, setIsFocused] = useState(false);
  const actualType = type === "date" ? (isFocused ? "date" : "text") : type;

  let displayValue = value || "";
  if (type === "date" && !isFocused && value) {
    if (isPaymentDate) displayValue = formatPaymentDate(value);
    else if (isLegalDate) displayValue = formatLegalDate(value);
  }

  return (
    <div className={className}>
      <label className="block mb-1.5 text-[10px] font-poppins font-medium text-slate-500 uppercase tracking-wider">
        {label}
      </label>
      <input
        type={actualType}
        name={name}
        value={displayValue}
        onChange={onChange}
        onFocus={() => setIsFocused(true)}
        onBlur={() => setIsFocused(false)}
        onClick={(e) => {
          if (
            actualType === "date" &&
            typeof e.target.showPicker === "function"
          ) {
            try {
              e.target.showPicker();
            } catch (err) {}
          }
        }}
        placeholder={type === "date" ? "Select a day" : placeholder}
        readOnly={readOnly}
        className={`font-poppins w-full h-11 px-4 text-sm border-[0.5px] text-slate-800 outline-none rounded-none transition-all duration-200 shadow-sm ${
          readOnly
            ? "bg-slate-50 border-slate-200 text-slate-400 cursor-not-allowed font-medium"
            : "bg-white border-slate-200 focus:border-[#8D81F2] hover:border-slate-300"
        } ${type === "date" ? "cursor-pointer" : ""}`}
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
      className="font-poppins w-full h-11 px-4 text-sm border-[0.5px] border-slate-200 bg-white text-slate-800 outline-none rounded-none transition-all duration-200 focus:border-[#8D81F2] hover:border-slate-300 cursor-pointer shadow-sm"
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

function RishiVohraSaleDeed() {
  const navigate = useNavigate();
  const scrollRef = useRef(null);
  const fileInputRef = useRef(null);
  const [isExtracting, setIsExtracting] = useState(false);
  const [extractionStatus, setExtractionStatus] = useState(
    "UPLOAD DOCUMENT TO AUTO-FILL",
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

  const gradientStyle = {
    backgroundColor: "#8D81F2",
    backgroundImage:
      "linear-gradient(311deg, rgba(141, 129, 242, 1) 0%, rgba(255, 255, 255, 1) 100%)",
  };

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
    partPayments.length,
    showToken,
    showLoan,
    isTdsApplicable,
  ]);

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

    // Determine file type to route to the correct backend endpoint
    const fileExtension = file.name.split(".").pop().toLowerCase();
    const isPDF = fileExtension === "pdf";
    const isWord = fileExtension === "doc" || fileExtension === "docx";

    if (isPDF) {
      setExtractionStatus("Extracting via Azure Document Intelligence...");
    } else if (isWord) {
      setExtractionStatus("Extracting via GPT...");
    } else {
      setExtractionStatus("Extracting Document Data...");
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

      // 1. Execution Details (Nested)
      if (data.execution) {
        setExecution((prev) => ({
          place: data.execution.place || prev.place,
          date: data.execution.date || prev.date,
        }));
      }

      // 2. Transferors & Transferees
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

      // 3. Property Details (Nested)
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

      // 4. Financials (Nested)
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

      // 5. Part Payments Array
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
      setExtractionStatus("UPLOAD DOCUMENT TO AUTO-FILL");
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
      <style>{`@import url('https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@300;400;500;600;700&family=Poppins:wght@300;400;500;600&display=swap'); .font-futura { font-family: "Futura PT", system-ui, sans-serif; } .font-poppins { font-family: 'Poppins', sans-serif; } .font-pp-agrandir { font-family: 'PP Agrandir', "Futura PT", system-ui, sans-serif; } .custom-slim-scroll::-webkit-scrollbar { width: 6px; } .custom-slim-scroll::-webkit-scrollbar-track { background: transparent; } .custom-slim-scroll::-webkit-scrollbar-thumb { background-color: rgba(203, 213, 225, 0.8); border-radius: 0px; } .animate-on-scroll { opacity: 0; transform: translateY(40px); transition: opacity 0.8s cubic-bezier(0.2, 0.8, 0.2, 1), transform 0.8s cubic-bezier(0.2, 0.8, 0.2, 1); } .animate-on-scroll.is-visible { opacity: 1; transform: translateY(0); } `}</style>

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
            <span className="block">DRAFT</span>
            <span className="block">IN</span>
            <span className="block">SECONDS</span>
          </div>
          <p className="font-poppins text-[0.75rem] md:text-[1.1rem] lg:text-[1.1rem] leading-snug font-light mt-4 md:mt-5 text-[#0169fe] opacity-90 tracking-wide max-w-sm md:max-w-md lg:max-w-lg whitespace-normal drop-shadow-sm">
            Say goodbye to manual paperwork. Generate flawless & Accurate,
            customized Sale Deeds instantly.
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
            <div className="pt-6 lg:pt-0 animate-on-scroll">
              <h1 className="font-pp-agrandir text-2xl lg:text-3xl font-medium text-slate-900 mb-2 tracking-tight">
                Generate Sale Deed
              </h1>
              <hr className="border-slate-100 mb-6 mt-4" />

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
                className={`w-full flex items-center justify-center gap-3 bg-[#f8f9fb] border border-slate-200 text-slate-600 font-poppins text-xs font-semibold tracking-widest uppercase py-5 rounded-none transition-colors shadow-sm ${
                  isExtracting
                    ? "opacity-70 cursor-not-allowed"
                    : "hover:bg-slate-100"
                }`}
              >
                {extractionStatus}
              </button>
            </div>

            {/* SECTION 1 */}
            <section className="animate-on-scroll">
              <SectionHeader number="1" title="Execution Details" />
              <div className="grid md:grid-cols-2 gap-4 md:gap-5 p-5 bg-white border-[0.5px] border-slate-200 shadow-sm rounded-none">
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
            <hr className="border-slate-100 animate-on-scroll" />

            {/* SECTION 2: SELLERS */}
            <section className="animate-on-scroll">
              <SectionHeader number="2" title="Transferor (Seller) Details" />
              <div className="p-5 mb-5 bg-[#fcfdff] border-[0.5px] border-slate-200 shadow-sm rounded-none">
                <InputField
                  label="Common Address for All Transferors"
                  name="sellerAddress"
                  onChange={(e) => setSellerAddress(e.target.value)}
                  value={sellerAddress}
                  placeholder="e.g. Room No. 101, XYZ Building..."
                />
              </div>
              <div className="space-y-4">
                {sellers.map((seller, index) => (
                  <div
                    key={`seller-${index}`}
                    className="relative p-5 bg-white border-[0.5px] border-slate-200 shadow-sm transition rounded-none animate-on-scroll"
                  >
                    <div className="flex justify-between items-center mb-4">
                      <h3 className="font-poppins text-[#8D81F2] font-medium text-[10px] tracking-widest uppercase border-[0.5px] border-[#8D81F2] px-2 py-1 bg-[#f8f7ff]">
                        Transferor #{index + 1}
                      </h3>
                      {sellers.length > 1 && (
                        <button
                          onClick={() =>
                            removeField(index, sellers, setSellers)
                          }
                          className="font-poppins text-red-400 text-[10px] font-medium uppercase tracking-widest"
                        >
                          Remove
                        </button>
                      )}
                    </div>
                    <div className="grid md:grid-cols-2 gap-4">
                      <div className="flex gap-3">
                        <SelectField
                          label="Title"
                          name="title"
                          onChange={(e) =>
                            handleArrayChange(index, e, sellers, setSellers)
                          }
                          value={seller.title}
                          options={["Shri", "Smt.", "Mr.", "Mrs.", "Ms."]}
                          className="w-[35%]"
                        />
                        <InputField
                          label="Full Legal Name"
                          name="fullName"
                          onChange={(e) =>
                            handleArrayChange(index, e, sellers, setSellers)
                          }
                          value={seller.fullName}
                          className="w-[65%]"
                        />
                      </div>
                      <div className="flex gap-3">
                        <InputField
                          label="Age"
                          name="age"
                          onChange={(e) =>
                            handleArrayChange(index, e, sellers, setSellers)
                          }
                          type="number"
                          value={seller.age}
                          className="w-[35%]"
                        />
                        <InputField
                          label="PAN Card No."
                          name="panCard"
                          onChange={(e) =>
                            handleArrayChange(index, e, sellers, setSellers)
                          }
                          value={seller.panCard}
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
                + ADD ANOTHER TRANSFEROR
              </button>
            </section>
            <hr className="border-slate-100 animate-on-scroll" />

            {/* SECTION 3: PURCHASERS */}
            <section className="animate-on-scroll">
              <SectionHeader
                number="3"
                title="Transferee (Purchaser) Details"
              />
              <div className="p-5 mb-5 bg-[#fcfdff] border-[0.5px] border-slate-200 shadow-sm rounded-none">
                <InputField
                  label="Common Address for All Transferees"
                  name="transfereeAddress"
                  onChange={(e) => setTransfereeAddress(e.target.value)}
                  value={transfereeAddress}
                  placeholder="e.g. Flat No. 5, ABC Apartments..."
                />
              </div>
              <div className="space-y-4">
                {purchasers.map((purchaser, index) => (
                  <div
                    key={`purchaser-${index}`}
                    className="relative p-5 bg-white border-[0.5px] border-slate-200 shadow-sm transition rounded-none animate-on-scroll"
                  >
                    <div className="flex justify-between items-center mb-4">
                      <h3 className="font-poppins text-[#8D81F2] font-medium text-[10px] tracking-widest uppercase border-[0.5px] border-[#8D81F2] px-2 py-1 bg-[#f8f7ff]">
                        Transferee #{index + 1}
                      </h3>
                      {purchasers.length > 1 && (
                        <button
                          onClick={() =>
                            removeField(index, purchasers, setPurchasers)
                          }
                          className="font-poppins text-red-400 text-[10px] font-medium uppercase tracking-widest"
                        >
                          Remove
                        </button>
                      )}
                    </div>
                    <div className="grid md:grid-cols-2 gap-4">
                      <div className="flex gap-3">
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
                          className="w-[35%]"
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
                          className="w-[65%]"
                        />
                      </div>
                      <div className="flex gap-3">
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
                          className="w-[35%]"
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
                + ADD ANOTHER TRANSFEREE
              </button>
            </section>
            <hr className="border-slate-100 animate-on-scroll" />

            {/* SECTION 4: PROPERTY DETAILS */}
            <section className="animate-on-scroll">
              <SectionHeader number="4" title="Property & Society Details" />
              <div className="grid md:grid-cols-2 gap-4 p-5 bg-white border-[0.5px] border-slate-200 shadow-sm rounded-none">
                <InputField
                  className="md:col-span-2"
                  label="Full Property Address (Schedule-I)"
                  name="fullPropertyAddress"
                  onChange={(e) => handleObjectChange(e, property, setProperty)}
                  value={property.fullPropertyAddress}
                  placeholder="FLAT No. 103, on the 1ST FLOOR..."
                />
                <InputField
                  className="md:col-span-2"
                  label="Society Name"
                  name="societyName"
                  onChange={(e) => handleObjectChange(e, property, setProperty)}
                  value={property.societyName}
                  placeholder="KOPARKHAIRANE, NISARG Co-op. Housing Society Ltd."
                />
                <InputField
                  label="Society Reg. No."
                  name="societyRegNo"
                  onChange={(e) => handleObjectChange(e, property, setProperty)}
                  value={property.societyRegNo}
                  placeholder="N.B.O.M/CIDCO/..."
                />
                <InputField
                  isLegalDate={true}
                  label="Society Reg. Date"
                  name="societyRegDate"
                  onChange={(e) => handleObjectChange(e, property, setProperty)}
                  type="date"
                  value={property.societyRegDate}
                />
                <InputField
                  label="Share Certificate Number"
                  name="shareCertificateNo"
                  onChange={(e) => handleObjectChange(e, property, setProperty)}
                  value={property.shareCertificateNo}
                />
                <div className="flex gap-4 w-full">
                  <InputField
                    className="w-1/2"
                    label="Distinctive From"
                    name="distinctiveFrom"
                    onChange={(e) =>
                      handleObjectChange(e, property, setProperty)
                    }
                    value={property.distinctiveFrom}
                  />
                  <InputField
                    className="w-1/2"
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
            <hr className="border-slate-100 animate-on-scroll" />

            {/* SECTION 5: FINANCIAL OVERVIEW */}
            <section className="animate-on-scroll">
              <SectionHeader
                number="5"
                title="Financial Overview & Payment Tranches"
              />
              <div className="space-y-4">
                <div className="grid md:grid-cols-2 gap-4 p-5 bg-[#fcfdff] border-[0.5px] border-slate-200 shadow-sm rounded-none">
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

                {/* AUTOMATIC 1% TDS SECTION (Shows when Total Consideration >= 50,00,000) */}
                {isTdsApplicable && (
                  <div className="p-5 bg-[#f8f7ff] border-[0.5px] border-[#8D81F2] shadow-sm rounded-none animate-on-scroll">
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="font-poppins text-[#8D81F2] font-semibold text-[10px] uppercase tracking-widest border-[0.5px] border-[#8D81F2] px-2.5 py-1 bg-white">
                        1% TDS Deduction (Applicable on Rs. 50 Lakhs & Above)
                      </h3>
                    </div>
                    <div className="grid md:grid-cols-2 gap-4 mb-4">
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
                    </div>
                    <div className="grid md:grid-cols-2 gap-4">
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

                <div className="pt-2">
                  <p className="font-poppins text-[10px] font-medium text-slate-500 uppercase tracking-widest mb-4">
                    Add Payment Tranches
                  </p>
                  <div className="flex flex-wrap gap-3">
                    {!showToken && (
                      <button
                        type="button"
                        onClick={() => setShowToken(true)}
                        className="font-poppins px-4 py-2 bg-white border-[0.5px] border-[#8D81F2] text-[#8D81F2] text-[10px] font-medium uppercase tracking-widest"
                      >
                        + Token
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={addPartPayment}
                      className="font-poppins px-4 py-2 bg-white border-[0.5px] border-[#8D81F2] text-[#8D81F2] text-[10px] font-medium uppercase tracking-widest"
                    >
                      + Part or Full Payment
                    </button>
                    {!showLoan && (
                      <button
                        type="button"
                        onClick={() => setShowLoan(true)}
                        className="font-poppins px-4 py-2 bg-white border-[0.5px] border-[#8D81F2] text-[#8D81F2] text-[10px] font-medium uppercase tracking-widest"
                      >
                        + Bank Loan Tranche
                      </button>
                    )}
                  </div>
                </div>

                {/* TOKEN */}
                {showToken && (
                  <div className="p-5 bg-white border-[0.5px] border-slate-200 shadow-sm rounded-none relative mt-6">
                    <button
                      type="button"
                      onClick={() => setShowToken(false)}
                      className="font-poppins absolute -top-3 right-0 text-red-500 text-[10px] uppercase bg-red-50 px-3 py-1.5 border-[0.5px] border-red-100"
                    >
                      Remove
                    </button>
                    <h3 className="font-poppins text-[#8D81F2] font-medium text-[10px] uppercase border-[0.5px] border-[#8D81F2] px-2 py-1 bg-[#f8f7ff] inline-block mb-4">
                      Token Amount
                    </h3>
                    <div className="grid md:grid-cols-2 gap-4 mb-4">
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
                    <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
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
                    className="relative bg-white p-5 border-[0.5px] border-slate-200 shadow-sm mb-4 rounded-none"
                  >
                    <button
                      type="button"
                      onClick={() => removePartPayment(index)}
                      className="font-poppins absolute -top-3 right-0 text-red-500 text-[10px] uppercase bg-red-50 px-3 py-1.5 border-[0.5px] border-red-100"
                    >
                      Remove
                    </button>
                    <div className="grid md:grid-cols-3 gap-4 mb-4">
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
                    <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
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
                  <div className="p-5 bg-white border-[0.5px] border-slate-200 shadow-sm rounded-none relative mt-6">
                    <button
                      type="button"
                      onClick={() => setShowLoan(false)}
                      className="font-poppins absolute -top-3 right-0 text-red-500 text-[10px] uppercase bg-red-50 px-3 py-1.5 border-[0.5px] border-red-100"
                    >
                      Remove
                    </button>
                    <h3 className="font-poppins text-[#8D81F2] font-medium text-[10px] uppercase border-[0.5px] border-[#8D81F2] px-2 py-1 bg-[#f8f7ff] inline-block mb-4">
                      Bank Loan Tranche
                    </h3>
                    <div className="grid md:grid-cols-2 gap-4 mb-4">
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
                    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4 mb-4">
                      <SelectField
                        label="Bank / Institution Name (Optional)"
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
                    <div className="grid md:grid-cols-2 gap-4">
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
            <hr className="border-slate-100 animate-on-scroll" />

            {/* SECTION 6: PREVIOUS AGREEMENT & STAMPS */}
            <section className="animate-on-scroll">
              <SectionHeader
                number="6"
                title="Previous Agreement, Stamp Duty & Registration"
              />
              <div className="grid md:grid-cols-2 gap-4 p-5 bg-white border-[0.5px] border-slate-200 shadow-sm rounded-none mb-4">
                <InputField
                  isLegalDate={true}
                  label="Date of Agreement for Sale"
                  name="previousAgreementDate"
                  onChange={(e) => handleObjectChange(e, property, setProperty)}
                  type="date"
                  value={property.previousAgreementDate}
                />
                <InputField
                  label="Sub-Registrar Office"
                  name="subRegistrarOffice"
                  onChange={(e) => handleObjectChange(e, property, setProperty)}
                  value={property.subRegistrarOffice}
                  placeholder="THANE-8"
                />
                <InputField
                  className="md:col-span-2"
                  label="Document Registration No."
                  name="previousRegistrationNo"
                  onChange={(e) => handleObjectChange(e, property, setProperty)}
                  value={property.previousRegistrationNo}
                  placeholder="TNN8-14562-2026"
                />
              </div>
              <div className="grid md:grid-cols-2 gap-4 p-5 bg-[#fcfdff] border-[0.5px] border-slate-200 shadow-sm rounded-none">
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
            </section>

            {/* FOOTER */}
            <div className="flex justify-between mt-10 pt-6 border-t border-slate-100">
              <button
                onClick={handleContinue}
                style={gradientStyle}
                className="font-pp-agrandir w-full text-white px-8 py-4 text-sm font-medium shadow-lg hover:opacity-95 transition-all rounded-none uppercase tracking-wide flex justify-center items-center gap-2"
              >
                GENERATE SALE DEED{" "}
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

export default RishiVohraSaleDeed;
