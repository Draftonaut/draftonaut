import { useMemo, useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";

import bgImage from "../assets/formbg.webp";
import logo from "../assets/logoblue.png";

import { declarationTemplate } from "../templates/DeclarationTemplate";
import { indemnityBondTemplate } from "../templates/IndemnityBondTemplate";
import { commonFormTemplate } from "../templates/CommonFormTemplate";
import { affidavitTemplate } from "../templates/Affidavittemplate";

import { annexureATemplate } from "../templates/annexureATemplate";
import { consentLetterTemplate } from "../templates/consentLetterTemplate";
import { affidavitLoanTemplate } from "../templates/affidavitLoanTemplate";
import { nocTemplate } from "../templates/nocTemplate";

const SectionHeader = ({ number, title }) => (
  <div className="flex items-center mt-8 mb-4">
    <div className="w-7 h-7 bg-[#8D81F2] text-white flex items-center justify-center font-bold rounded-sm mr-3 text-base">
      {number}
    </div>
    <h2 className="text-xl font-extrabold text-slate-900">{title}</h2>
  </div>
);

const Label = ({ children }) => (
  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wide mb-1.5">
    {children}
  </label>
);

const Input = ({ className = "", ...props }) => (
  <input
    className={`w-full bg-white border border-slate-200 p-2.5 outline-none focus:border-[#8D81F2] transition-colors text-slate-700 rounded-sm text-sm placeholder:text-slate-400 ${className}`}
    {...props}
  />
);

function DocumentGenerator() {
  const navigate = useNavigate();
  const scrollRef = useRef(null);

  const selectedDocs = useMemo(() => {
    return JSON.parse(localStorage.getItem("selectedDocuments") || "[]");
  }, []);

  const [isExtracting, setIsExtracting] = useState(false);

  // Property Type State (Defaults to Flat)
  const [propertyType, setPropertyType] = useState("Flat");

  const [formData, setFormData] = useState({
    placeOfExecution: "",
    societyName: "",
    flatNo: "",
    buildingAddress: "",
    propertyAddress: "",
    shareCertificateNumber: "",
    shareDistinctiveFrom: "",
    shareDistinctiveTo: "",
    totalConsideration: "",
    bankName: "",
    sellerAddress: "",
    purchaserAddress: "",
  });

  const [sellers, setSellers] = useState([
    { title: "Mr.", name: "", age: "", pan: "" },
  ]);

  const [purchasers, setPurchasers] = useState([
    { title: "Mr.", name: "", age: "", pan: "" },
  ]);

  const gradientStyle = {
    backgroundColor: "#8D81F2",
    backgroundImage:
      "linear-gradient(311deg, rgba(141, 129, 242, 1) 0%, rgba(255, 255, 255, 1) 100%)",
  };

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
  }, [sellers.length, purchasers.length]);

  const handleFileUpload = async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    setIsExtracting(true);
    const data = new FormData();
    data.append("document", file);

    try {
      const response = await fetch(
        "https://draftonaut.onrender.com/api/extract",
        {
          method: "POST",
          body: data,
        },
      );

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "Server returned an error");
      }

      const extracted = await response.json();

      setFormData((prev) => ({
        ...prev,
        placeOfExecution: extracted.placeOfExecution || prev.placeOfExecution,
        societyName: extracted.societyName || prev.societyName,
        flatNo: extracted.flatNo || prev.flatNo,
        buildingAddress: extracted.buildingAddress || prev.buildingAddress,
        propertyAddress: extracted.propertyAddress || prev.propertyAddress,
        shareCertificateNumber:
          extracted.shareCertificateNumber || prev.shareCertificateNumber,
        shareDistinctiveFrom:
          extracted.shareDistinctiveFrom || prev.shareDistinctiveFrom,
        shareDistinctiveTo:
          extracted.shareDistinctiveTo || prev.shareDistinctiveTo,
        totalConsideration:
          extracted.totalConsideration || prev.totalConsideration,
        bankName: extracted.bankName || prev.bankName,
        sellerAddress: extracted.sellerAddress || prev.sellerAddress,
        purchaserAddress: extracted.purchaserAddress || prev.purchaserAddress,
      }));

      if (extracted.sellers && extracted.sellers.length > 0) {
        setSellers(extracted.sellers);
      }

      if (extracted.purchasers && extracted.purchasers.length > 0) {
        setPurchasers(extracted.purchasers);
      }
    } catch (error) {
      console.error("Error auto-filling document:", error.message);
      alert(`Failed to extract data: ${error.message}`);
    } finally {
      setIsExtracting(false);
      event.target.value = "";
    }
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const updateSeller = (index, field, value) => {
    const updated = [...sellers];
    updated[index][field] = value;
    setSellers(updated);
  };

  const updatePurchaser = (index, field, value) => {
    const updated = [...purchasers];
    updated[index][field] = value;
    setPurchasers(updated);
  };

  const addSeller = () =>
    setSellers([...sellers, { title: "Mr.", name: "", age: "", pan: "" }]);

  const removeSeller = (index) =>
    sellers.length > 1 && setSellers(sellers.filter((_, i) => i !== index));

  const addPurchaser = () =>
    setPurchasers([
      ...purchasers,
      { title: "Mr.", name: "", age: "", pan: "" },
    ]);

  const removePurchaser = (index) =>
    purchasers.length > 1 &&
    setPurchasers(purchasers.filter((_, i) => i !== index));

  const formatNamesAdvanced = (
    people,
    includePan = false,
    useInlineAnd = false,
  ) => {
    const validPeople = people.filter((p) => p.name.trim());
    if (validPeople.length === 0) return "";

    const mappedNames = validPeople.map((p) => {
      let text = `${p.title} ${p.name.trim()}`.trim();
      if (includePan && p.pan.trim()) {
        text += ` (PAN: ${p.pan.trim()})`;
      }
      return text;
    });

    const separator = useInlineAnd ? " and " : " & ";
    if (mappedNames.length === 1) return mappedNames[0];
    if (mappedNames.length === 2)
      return `${mappedNames[0]}${separator}${mappedNames[1]}`;
    return (
      mappedNames.slice(0, -1).join(", ") +
      separator +
      mappedNames[mappedNames.length - 1]
    );
  };

  const handleGenerate = () => {
    if (selectedDocs.length === 0) {
      alert("No document selected.");
      navigate("/all-documents");
      return;
    }

    const finalData = {
      ...formData,
      // Pass the property type to the templates
      propertyType: propertyType.toLowerCase(), // Outputs: "flat", "shop", "apartment", "row house", "unit"
      propertyTypeTitle: propertyType, // Outputs: "Flat", "Shop", "Apartment", "Row House", "Unit"

      sellers,
      purchasers,
      sellerNames: formatNamesAdvanced(sellers, false, false),
      purchaserNames: formatNamesAdvanced(purchasers, false, false),
      sellerNamesNumbered: formatNamesAdvanced(sellers, false, false),
      purchaserNamesNumbered: formatNamesAdvanced(purchasers, false, false),
      sellerNamesInline: formatNamesAdvanced(sellers, false, true),
      purchaserNamesInline: formatNamesAdvanced(purchasers, false, true),
      sellerNamesWithPan: formatNamesAdvanced(sellers, true, false),
      purchaserNamesWithPan: formatNamesAdvanced(purchasers, true, false),
      sellerNamesInlineWithPan: formatNamesAdvanced(sellers, true, true),
      purchaserNamesInlineWithPan: formatNamesAdvanced(purchasers, true, true),
    };

    const documents = [];

    if (selectedDocs.includes("Declaration"))
      documents.push({
        title: "Declaration",
        html: declarationTemplate(finalData),
      });
    if (selectedDocs.includes("Indemnity Bond"))
      documents.push({
        title: "Indemnity Bond",
        html: indemnityBondTemplate(finalData),
      });
    if (selectedDocs.includes("Common Form"))
      documents.push({
        title: "Common Form",
        html: commonFormTemplate(finalData),
      });
    if (selectedDocs.includes("Affidavit"))
      documents.push({
        title: "Affidavit",
        html: affidavitTemplate(finalData),
      });

    if (selectedDocs.includes("Annexure A"))
      documents.push({
        title: "Annexure A",
        html: annexureATemplate(finalData),
      });

    if (selectedDocs.includes("Consent Letter CIDCO")) {
      documents.push({
        title: "Consent Letter (CIDCO Transfer)",
        html: consentLetterTemplate(finalData),
      });
    }

    if (selectedDocs.includes("Affidavit Cum Undertaking Loan")) {
      documents.push({
        title: "Affidavit Cum Undertaking (Loan)",
        html: affidavitLoanTemplate(finalData),
      });
    }

    if (selectedDocs.includes("NOC")) {
      documents.push({
        title: "No Objection Certificate (NOC)",
        html: nocTemplate(finalData),
      });
    }

    localStorage.setItem("generatedDocuments", JSON.stringify(documents));
    localStorage.setItem("documentForm", JSON.stringify(finalData));
    navigate("/document-preview");
  };

  return (
    <div className="fixed inset-0 w-full h-full overflow-hidden bg-slate-50 font-futura">
      <style>
        {`
          .font-futura {
            font-family: "Futura PT", system-ui, -apple-system, sans-serif;
          }
          .custom-scrollbar::-webkit-scrollbar {
            width: 6px;
          }
          .custom-scrollbar::-webkit-scrollbar-track {
            background: #f1f5f9;
          }
          .custom-scrollbar::-webkit-scrollbar-thumb {
            background: #cbd5e1;
            border-radius: 3px;
          }
          .custom-scrollbar::-webkit-scrollbar-thumb:hover {
            background: #94a3b8;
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
        `}
      </style>

      <div
        className="absolute inset-0 z-0 hidden lg:block"
        style={{
          backgroundImage: `url(${bgImage})`,
          backgroundSize: "cover",
          backgroundPosition: "center",
          backgroundRepeat: "no-repeat",
        }}
      />
      <img
        src={logo}
        alt="Logo"
        className="fixed top-6 left-12 h-15 object-contain z-50 hidden lg:block"
      />

      <div
        ref={scrollRef}
        className="absolute right-0 top-0 h-full w-full lg:w-[55%] xl:w-[50%] z-10 flex flex-col bg-white shadow-[-20px_0_40px_rgba(0,0,0,0.05)] overflow-y-auto custom-scrollbar"
      >
        <div
          className="w-full flex justify-center lg:hidden py-2 shadow-sm shrink-0"
          style={gradientStyle}
        >
          <img
            src={logo}
            alt="Logo"
            className="h-14 object-contain brightness-0 invert"
          />
        </div>

        <div className="w-full max-w-3xl mx-auto p-6 lg:p-10 flex flex-col">
          <div
            className="mb-6 animate-on-scroll"
            style={{ transitionDelay: "0.1s" }}
          >
            <div className="inline-block bg-[#f8f7ff] text-[#8D81F2] font-bold text-[10px] px-2.5 py-1 mb-3 rounded-sm tracking-widest uppercase border border-[#efedff]">
              AI Powered Agreement
            </div>
            <h1 className="text-2xl lg:text-3xl font-extrabold text-slate-900 mb-2 tracking-tight">
              Generate New Agreement
            </h1>
            <p className="text-slate-500 text-sm">
              Fill in the details below to draft your legal document instantly.
            </p>
          </div>

          <hr
            className="border-slate-100 mb-6 animate-on-scroll"
            style={{ transitionDelay: "0.1s" }}
          />

          <div
            className="mb-6 relative animate-on-scroll"
            style={{ transitionDelay: "0.2s" }}
          >
            <input
              type="file"
              accept=".pdf, .png, .jpg, .jpeg, .doc, .docx"
              onChange={handleFileUpload}
              className="hidden"
              id="ai-autofill-upload"
              disabled={isExtracting}
            />
            <label
              htmlFor="ai-autofill-upload"
              className={`flex items-center justify-center w-full py-4 bg-[#f8fafc] border border-slate-300 hover:border-[#8D81F2] transition-all rounded-md cursor-pointer group ${
                isExtracting ? "opacity-60 cursor-not-allowed" : ""
              }`}
            >
              <svg
                className="w-5 h-5 mr-3 text-slate-400 group-hover:text-[#8D81F2] transition-colors"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"
                />
              </svg>
              <span className="text-sm font-bold text-slate-600 group-hover:text-[#8D81F2] transition-colors tracking-wide">
                UPLOAD DOCUMENT TO AUTO-FILL
              </span>
            </label>

            {isExtracting && (
              <div className="absolute inset-0 bg-white/90 z-20 flex flex-col items-center justify-center backdrop-blur-sm rounded-md">
                <div className="w-6 h-6 border-3 border-[#8D81F2] border-t-transparent rounded-full animate-spin mb-2"></div>
                <span className="text-xs font-bold text-[#8D81F2] tracking-wide">
                  Extracting Data...
                </span>
              </div>
            )}
          </div>

          {selectedDocs.length > 0 && (
            <div
              className="mb-6 bg-[#f8fafc] border border-slate-200 p-4 rounded-md animate-on-scroll"
              style={{ transitionDelay: "0.2s" }}
            >
              <Label>Selected Documents for Generation</Label>
              <div className="flex flex-wrap gap-2 mt-2">
                {selectedDocs.map((doc) => (
                  <span
                    key={doc}
                    className="bg-white border border-slate-300 text-slate-700 px-2.5 py-1 text-xs rounded-full font-medium"
                  >
                    {doc}
                  </span>
                ))}
              </div>
            </div>
          )}

          <div
            className="animate-on-scroll"
            style={{ transitionDelay: "0.3s" }}
          >
            <SectionHeader number="1" title="Property & Document Details" />
            <div className="bg-[#fcfdff] border border-slate-200 p-4 rounded-md mb-4">
              {/* Property Type Radio Buttons with "Unit" added */}
              <div className="mb-6">
                <Label>Select Property Type</Label>
                <div className="flex flex-wrap gap-3 mt-2">
                  {["Flat", "Shop", "Apartment", "Row House", "Unit"].map(
                    (type) => (
                      <label
                        key={type}
                        className={`flex items-center gap-2 px-4 py-2 border rounded-md cursor-pointer transition-all ${
                          propertyType === type
                            ? "border-[#8D81F2] bg-[#f8f7ff] text-[#8D81F2]"
                            : "border-slate-200 hover:border-slate-300"
                        }`}
                      >
                        <input
                          type="radio"
                          name="propertyType"
                          value={type}
                          checked={propertyType === type}
                          onChange={(e) => setPropertyType(e.target.value)}
                          className="w-4 h-4 accent-[#8D81F2]"
                        />
                        <span className="font-medium text-sm">{type}</span>
                      </label>
                    ),
                  )}
                </div>
              </div>

              <hr className="border-slate-100 mb-5" />

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label>Place of Execution</Label>
                  <Input
                    name="placeOfExecution"
                    placeholder="e.g. Mumbai"
                    value={formData.placeOfExecution}
                    onChange={handleChange}
                  />
                </div>
                <div>
                  <Label>Society Name</Label>
                  <Input
                    name="societyName"
                    placeholder="e.g. Sunrise CHS"
                    value={formData.societyName}
                    onChange={handleChange}
                  />
                </div>
                <div>
                  <Label>{propertyType} No.</Label>
                  <Input
                    name="flatNo"
                    placeholder={`e.g. ${propertyType === "Shop" ? "10" : "402"}`}
                    value={formData.flatNo}
                    onChange={handleChange}
                  />
                </div>
                <div>
                  <Label>Building Address</Label>
                  <Input
                    name="buildingAddress"
                    placeholder="e.g. Wing A"
                    value={formData.buildingAddress}
                    onChange={handleChange}
                  />
                </div>
                <div className="md:col-span-2">
                  <Label>Property Full Address</Label>
                  <textarea
                    name="propertyAddress"
                    placeholder="Enter the complete address here..."
                    value={formData.propertyAddress}
                    onChange={handleChange}
                    className="w-full bg-white border border-slate-200 p-2.5 outline-none focus:border-[#8D81F2] transition-colors text-slate-700 text-sm rounded-sm placeholder:text-slate-400 h-16 resize-none"
                  />
                </div>
                <div>
                  <Label>Share Certificate Number</Label>
                  <Input
                    name="shareCertificateNumber"
                    placeholder="e.g. 1502"
                    value={formData.shareCertificateNumber}
                    onChange={handleChange}
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <Label>Distinctive From</Label>
                    <Input
                      type="number"
                      name="shareDistinctiveFrom"
                      placeholder="From"
                      value={formData.shareDistinctiveFrom}
                      onChange={handleChange}
                    />
                  </div>
                  <div>
                    <Label>Distinctive To</Label>
                    <Input
                      type="number"
                      name="shareDistinctiveTo"
                      placeholder="To"
                      value={formData.shareDistinctiveTo}
                      onChange={handleChange}
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div
            className="animate-on-scroll"
            style={{ transitionDelay: "0.4s" }}
          >
            <SectionHeader number="2" title="Transaction Details" />
            <div className="bg-[#fcfdff] border border-slate-200 p-4 rounded-md mb-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label>Total Consideration Amount</Label>
                  <Input
                    type="number"
                    name="totalConsideration"
                    placeholder="Amount in Rs."
                    value={formData.totalConsideration}
                    onChange={handleChange}
                  />
                </div>
                <div>
                  <Label>Bank Name</Label>
                  <Input
                    name="bankName"
                    placeholder="e.g. HDFC Bank"
                    value={formData.bankName}
                    onChange={handleChange}
                  />
                </div>
              </div>
            </div>
          </div>

          <hr className="border-slate-100 my-6 animate-on-scroll" />

          <div className="animate-on-scroll">
            <SectionHeader number="3" title="Seller Details" />
            <div className="bg-[#fcfdff] border border-slate-200 p-4 rounded-md mb-4 shadow-sm">
              <Label>Common Address For All Sellers</Label>
              <Input
                name="sellerAddress"
                placeholder="Enter the shared residential address here..."
                value={formData.sellerAddress}
                onChange={handleChange}
              />
            </div>
          </div>

          {sellers.map((seller, index) => (
            <div
              key={`seller-${index}`}
              className="bg-white border border-slate-200 p-4 rounded-md mb-4 shadow-sm relative animate-on-scroll"
              style={{ transitionDelay: `${index * 0.1}s` }}
            >
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-[#8D81F2] font-bold text-xs tracking-widest uppercase">
                  Seller #{index + 1}
                </h3>
                {sellers.length > 1 && (
                  <button
                    onClick={() => removeSeller(index)}
                    className="text-red-500 hover:text-red-700 text-xs font-bold uppercase tracking-wider transition-colors"
                  >
                    Remove
                  </button>
                )}
              </div>
              <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
                <div className="md:col-span-2">
                  <Label>Title</Label>
                  <select
                    value={seller.title}
                    onChange={(e) =>
                      updateSeller(index, "title", e.target.value)
                    }
                    className="w-full bg-white border border-slate-200 p-2.5 outline-none focus:border-[#8D81F2] text-slate-700 text-sm rounded-sm appearance-none cursor-pointer"
                  >
                    <option value="Shri">Shri</option>
                    <option value="Smt.">Smt.</option>
                    <option value="Mr.">Mr.</option>
                    <option value="Mrs.">Mrs.</option>
                    <option value="Ms.">Ms.</option>
                  </select>
                </div>
                <div className="md:col-span-5">
                  <Label>Full Legal Name</Label>
                  <Input
                    placeholder="e.g. John Doe"
                    value={seller.name}
                    onChange={(e) =>
                      updateSeller(index, "name", e.target.value)
                    }
                  />
                </div>
                <div className="md:col-span-2">
                  <Label>Age</Label>
                  <Input
                    type="number"
                    placeholder="Years"
                    value={seller.age}
                    onChange={(e) => updateSeller(index, "age", e.target.value)}
                  />
                </div>
                <div className="md:col-span-3">
                  <Label>PAN Card No.</Label>
                  <Input
                    placeholder="ABCDE1234F"
                    value={seller.pan}
                    onChange={(e) => updateSeller(index, "pan", e.target.value)}
                    className="uppercase"
                  />
                </div>
              </div>
            </div>
          ))}

          <button
            onClick={addSeller}
            className="flex items-center gap-2 bg-[#f8f7ff] text-[#8D81F2] text-xs font-bold px-4 py-2 rounded-sm hover:bg-[#efedff] transition-colors mb-6 animate-on-scroll"
          >
            <span className="text-lg leading-none font-normal">+</span> ADD
            ANOTHER SELLER
          </button>

          <hr className="border-slate-100 my-6 animate-on-scroll" />

          <div className="animate-on-scroll">
            <SectionHeader number="4" title="Purchaser Details" />
            <div className="bg-[#fcfdff] border border-slate-200 p-4 rounded-md mb-4 shadow-sm">
              <Label>Common Address For All Purchasers</Label>
              <Input
                name="purchaserAddress"
                placeholder="Enter the shared residential address here..."
                value={formData.purchaserAddress}
                onChange={handleChange}
              />
            </div>
          </div>

          {purchasers.map((purchaser, index) => (
            <div
              key={`purchaser-${index}`}
              className="bg-white border border-slate-200 p-4 rounded-md mb-4 shadow-sm relative animate-on-scroll"
              style={{ transitionDelay: `${index * 0.1}s` }}
            >
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-[#8D81F2] font-bold text-xs tracking-widest uppercase">
                  Purchaser #{index + 1}
                </h3>
                {purchasers.length > 1 && (
                  <button
                    onClick={() => removePurchaser(index)}
                    className="text-red-500 hover:text-red-700 text-xs font-bold uppercase tracking-wider transition-colors"
                  >
                    Remove
                  </button>
                )}
              </div>
              <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
                <div className="md:col-span-2">
                  <Label>Title</Label>
                  <select
                    value={purchaser.title}
                    onChange={(e) =>
                      updatePurchaser(index, "title", e.target.value)
                    }
                    className="w-full bg-white border border-slate-200 p-2.5 outline-none focus:border-[#8D81F2] text-slate-700 text-sm rounded-sm appearance-none cursor-pointer"
                  >
                    <option value="Shri">Shri</option>
                    <option value="Smt.">Smt.</option>
                    <option value="Mr.">Mr.</option>
                    <option value="Mrs.">Mrs.</option>
                    <option value="Ms.">Ms.</option>
                  </select>
                </div>
                <div className="md:col-span-5">
                  <Label>Full Legal Name</Label>
                  <Input
                    placeholder="e.g. John Doe"
                    value={purchaser.name}
                    onChange={(e) =>
                      updatePurchaser(index, "name", e.target.value)
                    }
                  />
                </div>
                <div className="md:col-span-2">
                  <Label>Age</Label>
                  <Input
                    type="number"
                    placeholder="Years"
                    value={purchaser.age}
                    onChange={(e) =>
                      updatePurchaser(index, "age", e.target.value)
                    }
                  />
                </div>
                <div className="md:col-span-3">
                  <Label>PAN Card No.</Label>
                  <Input
                    placeholder="ABCDE1234F"
                    value={purchaser.pan}
                    onChange={(e) =>
                      updatePurchaser(index, "pan", e.target.value)
                    }
                    className="uppercase"
                  />
                </div>
              </div>
            </div>
          ))}

          <button
            onClick={addPurchaser}
            className="flex items-center gap-2 bg-[#f8f7ff] text-[#8D81F2] text-xs font-bold px-4 py-2 rounded-sm hover:bg-[#efedff] transition-colors mb-8 animate-on-scroll"
          >
            <span className="text-lg leading-none font-normal">+</span> ADD
            ANOTHER PURCHASER
          </button>

          <div className="flex flex-col sm:flex-row justify-end gap-3 mt-6 pt-5 border-t border-slate-200 animate-on-scroll">
            <button
              onClick={() => navigate("/all-documents")}
              className="bg-white border border-slate-300 text-slate-700 px-6 py-2.5 text-sm font-bold hover:bg-slate-50 transition-colors"
            >
              Back
            </button>
            <button
              onClick={handleGenerate}
              style={gradientStyle}
              className="text-white px-8 py-2.5 text-sm font-bold shadow-md hover:opacity-90 transition-colors rounded-sm"
            >
              Generate Documents
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default DocumentGenerator;
