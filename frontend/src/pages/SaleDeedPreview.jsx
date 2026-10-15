import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { Editor } from "@tinymce/tinymce-react";
import html2pdf from "html2pdf.js";
import axios from "axios";
import { auth } from "../firebase";
import logo from "../assets/logoblue.png";

// =========================================================================
// HELPER: AMOUNT TO WORDS
// =========================================================================
const amountToWords = (amount) => {
  if (!amount || isNaN(amount)) return "______________________";
  const num = parseInt(amount, 10);
  if (num === 0) return "Zero";

  const a = [
    "",
    "One ",
    "Two ",
    "Three ",
    "Four ",
    "Five ",
    "Six ",
    "Seven ",
    "Eight ",
    "Nine ",
    "Ten ",
    "Eleven ",
    "Twelve ",
    "Thirteen ",
    "Fourteen ",
    "Fifteen ",
    "Sixteen ",
    "Seventeen ",
    "Eighteen ",
    "Nineteen ",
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

  const inWords = (n) => {
    let str = "";
    if (n > 9) {
      str += b[Math.floor(n / 10)] + " ";
      n %= 10;
    }
    if (n > 0) {
      str += a[n] + " ";
    }
    return str.trim();
  };

  let wordStr = "";
  let tempAmount = num;
  if (Math.floor(tempAmount / 10000000) > 0) {
    wordStr += inWords(Math.floor(tempAmount / 10000000)) + " Crore ";
    tempAmount %= 10000000;
  }
  if (Math.floor(tempAmount / 100000) > 0) {
    wordStr += inWords(Math.floor(tempAmount / 100000)) + " Lakh ";
    tempAmount %= 100000;
  }
  if (Math.floor(tempAmount / 1000) > 0) {
    wordStr += inWords(Math.floor(tempAmount / 1000)) + " Thousand ";
    tempAmount %= 1000;
  }
  if (Math.floor(tempAmount / 100) > 0) {
    wordStr += inWords(Math.floor(tempAmount / 100)) + " Hundred ";
    tempAmount %= 100;
  }
  if (tempAmount > 0) {
    wordStr += (wordStr !== "" ? "and " : "") + inWords(tempAmount);
  }

  return wordStr.trim() + " Only";
};

// =========================================================================
// HELPER: HTML GENERATOR FOR SALE DEED
// =========================================================================
const generateSaleDeedHTML = (data, history) => {
  const sellers = data.sellersArray || [];
  const purchasers = data.purchasersArray || [];

  const sCount = sellers.length;
  const pCount = purchasers.length;

  const sSuffix = sCount > 1 ? "S" : "";
  const pSuffix = pCount > 1 ? "S" : "";

  const sPronoun =
    sCount > 1 ? "their" : sellers[0]?.title === "Mr." ? "his" : "her";
  const pPronoun =
    pCount > 1 ? "their" : purchasers[0]?.title === "Mr." ? "his" : "her";

  const sVerb = sCount > 1 ? "are" : "is";

  const totalShares = (from, to) => {
    const f = parseInt(from);
    const t = parseInt(to);
    if (!isNaN(f) && !isNaN(t) && t >= f) return t - f + 1;
    return "_____";
  };

  // HTML Party Renderer with Numbering and Ampersand (&)
  const renderPartiesHTML = (parties, commonAddress, role) => {
    if (!parties || parties.length === 0) return `[${role} Details Missing]`;
    let html = "";
    parties.forEach((p, i) => {
      const isLast = i === parties.length - 1;
      const isSecondToLast = i === parties.length - 2;

      if (parties.length > 1) html += `${i + 1}) `;
      html += `<strong>${p.title} ${p.fullName || `[${role} NAME]`}</strong>, aged ${p.age || "___"} years, having (Pan No. <strong>${p.panCard || "__________"}</strong>)`;

      if (parties.length === 2 && i === 0) {
        html += `, & <br/>`;
      } else if (parties.length > 2) {
        if (isSecondToLast) html += `, & <br/>`;
        else if (!isLast) html += `, <br/>`;
      }
    });

    let suffix =
      parties.length === 1
        ? ", an adult, Indian inhabitant, residing at "
        : parties.length === 2
          ? ", both are adults, Indian inhabitants, residing at "
          : ", all are adults, Indian inhabitants, residing at ";

    html += `${suffix}<strong>${commonAddress || "_________________________________"}</strong>`;
    return html;
  };

  // Generate Payment Table Rows
  let paymentRows = "";
  if (data.paymentsArray && data.paymentsArray.length > 0) {
    data.paymentsArray.forEach((payment, index) => {
      paymentRows += `
        <tr>
          <td style="border: 1px solid black; padding: 8px; text-align: center;">${index + 1}</td>
          <td style="border: 1px solid black; padding: 8px; text-align: justify;">${payment.transactionDetails || "_________________"}</td>
          <td style="border: 1px solid black; padding: 8px; text-align: center;">${payment.date || "____"}<br/>${payment.bankName || "_________________"}</td>
          <td style="border: 1px solid black; padding: 8px; text-align: right;">Rs. ${payment.amount || "____"}/-</td>
        </tr>
      `;
    });
  } else {
    paymentRows = `<tr><td colspan="4" style="border: 1px solid black; padding: 8px; height: 30px;"></td></tr>`;
  }

  // Generate Extracted History HTML with Justify Alignment
  let historyHTML = "";
  if (history && history.length > 0) {
    history.forEach((item) => {
      historyHTML += `<p><strong>AND WHEREAS:</strong></p><p style="text-align: justify;">${item}</p>`;
    });
  } else {
    historyHTML = `<p style="color: red; border: 1px dashed red; padding: 10px; text-align: justify;">[Document Upload History Will Appear Here - If you skipped the upload step, this section is blank. If you need the chain of agreements, go back and upload the previous document.]</p>`;
  }

  return `
    <h1 style="text-align: center; text-decoration: underline; margin-bottom: 2rem;">SALE DEED</h1>
    
    <p style="text-align: justify;">THIS SALE DEED is made and entered into at <strong>${data.placeOfExecution || "_______________"}</strong>, on this <strong>${data.dateOfExecutionFormatted || "……… day of ……………………… 202_"}</strong>.</p>
    
    <p style="text-align: center; font-weight: bold;">BETWEEN</p>
    
    <p style="text-align: justify;">${renderPartiesHTML(sellers, data.sellerAddress, "SELLER")}, hereinafter referred to as <strong>"THE TRANSFEROR${sSuffix}/SELLER${sSuffix}"</strong>, (which expression shall unless it be repugnant to the context or meaning thereof shall mean and include ${sPronoun} heirs, executors, administrators & assigns) of the One Part;</p>
    
    <p style="text-align: center; font-weight: bold;">AND</p>
    
    <p style="text-align: justify;">${renderPartiesHTML(purchasers, data.purchaserAddress, "PURCHASER")}, hereinafter referred to as <strong>"THE TRANSFEREE${pSuffix}/PURCHASER${pSuffix}"</strong> (which expression shall unless it be repugnant to the context or meaning thereof shall mean and include ${pPronoun} heirs, executors, administrators and assigns) of the Other Part.</p>

    <p><strong>AND WHEREAS:</strong></p>
    <p style="text-align: justify;">The City and Industrial Development Corporation of Maharashtra Ltd. is a Government Company within the meaning of the Companies Act, 1956, (hereinafter referred to as "The Corporation/CIDCO") having its registered office at "Nirmal", 2nd floor, Nariman Point, Mumbai - 400 021. The Corporation has been declared as a New Town Development Authority, under the provisions of sub sec. (3-A) of Section 113 of the Maharashtra Regional and Town Planning Act, 1966 (Maharashtra Act No. XXXVIII of 1966 hereinafter referred to as 'the said Act') for the New Town of Navi Mumbai by Government of Maharashtra in the exercise of its powers of the area designated as Site for New Town under sub-section (1) of Section 113 of the said Act.</p>

    <p><strong>AND WHEREAS:</strong></p>
    <p style="text-align: justify;">The State Government has acquired lands within the designated area of Navi Mumbai and vested the same in the Corporation by an order duly made on that behalf as per the provisions of Sec.113 of the said Act.</p>

    <p><strong>AND WHEREAS:</strong></p>
    <p style="text-align: justify;">By virtue of being the Development Authority the Corporation has been empowered under Section 118 of the said Act to dispose off any land acquired by it or vested into it in accordance with the proposal approved by the State Government under the said Act.</p>

    ${historyHTML}

    <p><strong>AND WHEREAS:</strong></p>
    <p style="text-align: justify;">The Transferor${sSuffix} ${sVerb} the Member of <strong>${data.societyName || "[SOCIETY NAME]"}</strong>, a Society registered under the Maharashtra Co-operative Societies Act, 1960 (hereinafter for brevity's sake referred to as the said Society) and ${sVerb} holding ${totalShares(data.shareCertFrom, data.shareCertTo)} Shares of Rs. 50/- each, bearing distinctive numbers from <strong>${data.shareCertFrom || "___"}</strong> to <strong>${data.shareCertTo || "___"}</strong>, under Share Certificate No. <strong>${data.shareCertificateNumber || "___"}</strong>, issued in ${sPronoun} favour by the said Society.</p>

    <p><strong>AND WHEREAS:</strong></p>
    <p style="text-align: justify;">Because of the membership of the said Society through the ownership of the aforesaid Share Certificate, the Transferor${sSuffix} ${sVerb} well and sufficiently entitled to a Residential Premises situated at <strong>${data.propertyAddress || "[FULL PROPERTY ADDRESS]"}</strong> (hereinafter referred to as the said Premises). AND WHEREAS the said premises is in occupation and possession of the Transferor${sSuffix}, subject to the bye-laws rules and regulations of the said Society.</p>

    <p><strong>AND WHEREAS:</strong></p>
    <p style="text-align: justify;">The Transferor${sSuffix} ${sVerb} desirous of transferring the shares of the said Society together with the occupancy and other rights, title and interest and incidental rights, benefits in the said premises in the said Society to the Transferee${pSuffix}, free from all encumbrances and liabilities, on the basis of AS IS WHERE IS along with the amounts standing to the credit of the Transferor${sSuffix}, on this day in the books of the said Society towards the deposits, stocks, bonds, sinking fund, dividends and any other amounts to which the Transferor${sSuffix} ${sVerb} legitimately entitled to in ${sPronoun} capacity as the member of the said Society.</p>

    <p><strong>AND WHEREAS:</strong></p>
    <p style="text-align: justify;">The Transferee${pSuffix} ${pCount > 1 ? "are" : "is"} desirous and agreeable to purchase the said shares and occupancy and other rights, title, interest and incidental rights and benefits in the said premises in the Society, free from all encumbrances and liabilities, on the basis of AS IS WHERE IS along with the amounts standing to the credit of the Transferor${sSuffix} in the said Society, on the terms and conditions agreed between the parties hereto. The Transferee${pSuffix} ${pCount > 1 ? "have" : "has"} seen the aforesaid documents and plans and satisfied themselves about the Title of the Transferor${sSuffix} to the said property and ${sPronoun} right to sell the same and have agreed to release, convey all the rights in respect of the aforesaid demised premises, at or for a price of <strong>Rs. ${data.considerationAmount || "______________"}/- (Rupees ${amountToWords(data.considerationAmount)})</strong> being the full & final sale/purchase price.</p>

    <h2 style="text-align: center; text-transform: uppercase; margin-top: 2rem; margin-bottom: 1.5rem;">NOW THIS INDENTURE WITNESSETH THAT:</h2>

    <p style="text-align: justify;"><strong>1)</strong> In consideration of the sum <strong>Rs. ${data.considerationAmount || "______________"}/- (Rupees ${amountToWords(data.considerationAmount)})</strong> paid by the Transferee${pSuffix} to the Transferor${sSuffix}, being the full & final amount of Consideration in respect of the Premises, [the receipt whereof the Transferor${sSuffix} doth hereby admit and acknowledge and forever discharge, acquit & release the Transferee${pSuffix} of the same and every part thereof], the Transferor${sSuffix} doth hereby assign and transfer all ${sPronoun} right, interest, title and benefits mentioned hereinabove, including the deposits standing to the credit of the Transferor${sSuffix} with the said Society, TO HAVE AND TO HOLD the same unto and to the Transferee${pSuffix} absolutely but subject to the conditions on which the Transferor${sSuffix} held the same. The Transferee${pSuffix} doth hereby agree to take the said Premises along with shares bearing distinctive numbers from <strong>${data.shareCertFrom || "___"}</strong> to <strong>${data.shareCertTo || "___"}</strong>, under Share Certificate No. <strong>${data.shareCertificateNumber || "___"}</strong>, issued in ${sPronoun} favour by the said Society, subject to such conditions contained therein. The Transferor${sSuffix} doth hereby agree to indemnify the Transferee${pSuffix} against all damages and losses, occasioned as a result of defect-in-title or want-of-title to the said Premises along with the shares, or for any reason the said Premises along with shares, is not transferred to the name of the Transferee${pSuffix}, or if the Transferee${pSuffix} ${pCount > 1 ? "are" : "is"} refused membership of the said Co-operative Housing Society known as <strong>${data.societyName || "[SOCIETY NAME]"}</strong>, or the Transferee${pSuffix} are dispossessed off the said Premises along with shares by the CIDCO Ltd and others, as a result thereof. AND the Transferor${sSuffix} further agrees and covenants with the Transferee${pSuffix} to execute all other documents and/or Deeds and to do all acts, things and deeds as may be necessary to complete and make perfect the title of the Transferee${pSuffix} to the said Premises along with the said shares.</p>

    <p style="text-align: justify;"><strong>2)</strong> The Transferor${sSuffix} ${sCount > 1 ? "have" : "has"} handed over the vacant and peaceful possession of the said Premises to the Transferee${pSuffix}, on receipt of full & final consideration of the sale price.</p>

    <p style="text-align: justify;"><strong>3)</strong> It has been agreed by and between the parties hereto that the Transferor${sSuffix} shall bear and pay all the outgoings to the said Society/ MSED/and/or any other authorities concerned, payable in respect of the said Premises for and up to the month in which the Transferor${sSuffix} shall hand over vacant and peaceful possession of the said Premises to the Transferee${pSuffix} and the Transferee${pSuffix} shall bear and pay all such outgoings to the said Society/ MSED/ and/or any other authorities concerned, from the month immediately following the month in which the Transferee${pSuffix} shall take over vacant and peaceful possession of the said Premises from the Transferor${sSuffix}. However, any obligation/obligations which accrue/s or arise/s after handing over of peaceful possession of the said Premises by the Transferor${sSuffix} to the Transferee${pSuffix}, the same shall be borne & paid by the Transferee${pSuffix} and the Transferor${sSuffix} shall not be liable for any such obligation/s.</p>

    <p style="text-align: justify;"><strong>4)</strong> The Transferee${pSuffix} doth covenant with the Transferor${sSuffix} and undertake that the Transferee${pSuffix} shall not without the previous permission in writing of the Society as the case may be, let, sub-let, sell, transfer, assign or part with ${pPronoun} interest or beneficiary of this Assignment by way of sale, gift, lease or in any other manner in favour of any person/persons or part with the possession of the said Premises along with the shares bearing distinctive numbers from <strong>${data.shareCertFrom || "___"}</strong> to <strong>${data.shareCertTo || "___"}</strong>, under Share Certificate No. <strong>${data.shareCertificateNumber || "___"}</strong>, issued in ${sPronoun} favour by the said Society.</p>

    <p style="text-align: justify;"><strong>5)</strong> The Transferee${pSuffix} doth hereby covenant with and undertake with the Transferor${sSuffix}, that they, the Transferee${pSuffix} shall observe and perform the terms and conditions and covenants contained in the hereinbefore recited Agreement, in so far as the same relates to the said premises and shall also observe and comply with the Bye-Laws of the Society, and shall indemnify and keep indemnified the Transferor${sSuffix} against non-observance or non-performance thereof.</p>

    <h3 style="text-align: center; text-transform: uppercase; text-decoration: underline; margin-top: 2rem; margin-bottom: 1rem;">SCHEDULE OF THE LAND</h3>
    <p style="text-align: justify;">ALL THAT PIECE OR PARCEL OF LAND lying and being at _________________, containing by admeasurement ____________ Sq.Mtrs or thereabouts, and bounded as follows that is to say:-<br/><br/>
    On Or Towards The North By : _______________________<br/>
    On Or Towards The East By : _______________________<br/>
    On Or Towards The South By : _______________________<br/>
    On Or Towards The West By : _______________________</p>

    <h3 style="text-align: center; text-transform: uppercase; text-decoration: underline; margin-top: 2rem; margin-bottom: 1rem;">SCHEDULE OF THE FLAT</h3>
    <p style="text-align: justify;">The Premises admeasuring about ________ Sq. Ft. Built Up Area, or thereabouts, in the Building Society known as <strong>${data.societyName || "[SOCIETY NAME]"}</strong>, situated at <strong>${data.propertyAddress || "[FULL PROPERTY ADDRESS]"}</strong>, hereinafter referred the "Said Flat", and bounded as follows, that is to say;</p>

    <div style="margin-top: 4rem; padding-top: 2rem; border-top: 1px solid #ccc; page-break-inside: avoid;">
      <p style="margin-bottom: 3rem; text-align: justify;">In Witness Whereof the Parties hereto have Set and Subscribed their Respective Hands and Seals the Day and the Year First Hereinabove Written:</p>
      
      <!-- STACKED SIGNATURE SECTION (Purchaser below Seller) -->
      <div style="width: 100%; margin-bottom: 4rem;">
        <p>Signed, Sealed and Delivered by the</p>
        <p>Within named, <strong>THE TRANSFEROR${sSuffix}/SELLER${sSuffix}</strong></p>
        <div style="font-weight: bold; margin-top: 3rem;">
          ${sellers.map((s) => `<p style="margin-bottom: 1rem;">${s.title}${s.fullName || "_________________________"}</p>`).join("")}
        </div>
        <p style="margin-top: 1.5rem;">in the presence of</p>
        <p style="margin-top: 0.5rem;">1.</p>
        <p style="margin-top: 0.5rem;">2.</p>
      </div>

      <div style="width: 100%;">
        <p>SIGNED AND DELIVERED BY THE</p>
        <p>Within named <strong>TRANSFEREE${pSuffix}/PURCHASER${pSuffix}</strong></p>
        <div style="font-weight: bold; margin-top: 3rem;">
          ${purchasers.map((p) => `<p style="margin-bottom: 1rem;">${p.title}${p.fullName || "_________________________"}</p>`).join("")}
        </div>
        <p style="margin-top: 1.5rem;">in the presence of</p>
        <p style="margin-top: 0.5rem;">1.</p>
        <p style="margin-top: 0.5rem;">2.</p>
      </div>
    </div>

    <div style="page-break-before: always; margin-top: 3rem;"></div>

    <h2 style="text-align: center; font-weight: bold; letter-spacing: 5px; text-decoration: underline; margin-bottom: 2rem;">R E C E I P T</h2>
    <p style="text-align: justify;">RECEIVED of and from the within named Transferee${pSuffix}, <strong>${purchasers.map((p) => p.fullName).join(", ") || "[PURCHASER NAMES]"}</strong>, the sum of <strong>Rs. ${data.considerationAmount || "______________"}/- (Rupees ${amountToWords(data.considerationAmount)})</strong> being the Full and Final payment amount of sale price of consideration of the said Premises situated at <strong>${data.propertyAddress || "[PROPERTY ADDRESS]"}</strong>, in the Building Society known as <strong>${data.societyName || "[SOCIETY NAME]"}</strong>, (hereinafter referred to as the said Premises) as within mentioned the day and the year first hereinabove written paid by the Transferee${pSuffix} to ${sPronoun === "his" || sPronoun === "her" ? "me" : "us"}.</p>

    <h3 style="text-align: center; font-weight: bold; text-decoration: underline; margin-top: 2rem; margin-bottom: 1rem;">PAYMENT SCHEDULE</h3>
    <table style="width: 100%; border-collapse: collapse; margin-bottom: 2rem;">
      <thead>
        <tr>
          <th style="border: 1px solid black; padding: 8px;">SR. NO.</th>
          <th style="border: 1px solid black; padding: 8px;">CHEQUE / RTGS REF NO.</th>
          <th style="border: 1px solid black; padding: 8px;">DATE & BANK</th>
          <th style="border: 1px solid black; padding: 8px;">AMOUNT</th>
        </tr>
      </thead>
      <tbody>
        ${paymentRows}
        <tr>
          <td colspan="3" style="border: 1px solid black; padding: 8px; font-weight: bold; text-align: right;">TOTAL :</td>
          <td style="border: 1px solid black; padding: 8px; font-weight: bold; text-align: right;">Rs. ${data.considerationAmount || "______________"}/-</td>
        </tr>
      </tbody>
    </table>

    <table style="width: 100%; border: none; margin-top: 4rem; page-break-inside: avoid;">
      <tr>
        <td style="width: 50%; border: none; vertical-align: top; text-align: left;">
          <p>WITNESSES:</p>
          <p style="margin-top: 1rem;">1.</p>
          <p style="margin-top: 1rem;">2.</p>
        </td>
        <td style="width: 50%; border: none; vertical-align: top; text-align: center;">
          <p>I / WE SAY RECEIVED</p>
          <p style="font-weight: bold; margin-top: 0.5rem;">Rs. ${data.considerationAmount || "______________"}/-</p>
          <div style="font-weight: bold; margin-top: 3rem;">
            ${sellers.map((s) => `<p style="margin-bottom: 1rem;">(${s.fullName || "_________________________"})</p>`).join("")}
          </div>
          <p>(The Transferor${sSuffix})</p>
        </td>
      </tr>
    </table>

    <div style="page-break-before: always; margin-top: 3rem;"></div>

    <h2 style="text-align: center; font-weight: bold; text-decoration: underline; margin-bottom: 2rem;">POSSESSION LETTER</h2>
    <p style="text-align: justify;">${sCount > 1 ? "We" : "I"}, <strong>${sellers.map((s) => s.fullName).join(", ") || "[SELLER NAMES]"}</strong>, do hereby certify that ${sCount > 1 ? "We" : "I"} have handed over the peaceful & vacant possession of the Premises situated at <strong>${data.propertyAddress || "[PROPERTY ADDRESS]"}</strong>, in the Building Society known as <strong>${data.societyName || "[SOCIETY NAME]"}</strong> (hereinafter referred to as the said Premises) to <strong>${purchasers.map((p) => p.fullName).join(", ") || "[PURCHASER NAMES]"}</strong>, the Transferee${pSuffix} upon receiving the agreed consideration vide Deed Of Assignment Cum Sale Deed in respect of the said Flat.</p>

    <div style="text-align: right; margin-top: 3rem;">
      <div style="font-weight: bold;">
        ${sellers.map((s) => `<p style="margin-bottom: 1rem;">(${s.fullName || "_________________________"})</p>`).join("")}
      </div>
      <p>(The Transferor${sSuffix})</p>
    </div>

    <div style="margin-top: 1rem; text-align: left;">
      <p>PLACE : <strong>${data.placeOfExecution || "____________________"}</strong></p>
      <p>DATE : <strong>${data.dateOfExecutionFormatted || "____/____/20___"}</strong></p>
    </div>

    <p style="margin-top: 3rem; text-align: justify;">${pCount > 1 ? "We" : "I"}, <strong>${purchasers.map((p) => p.fullName).join(", ") || "[PURCHASER NAMES]"}</strong>, do hereby certify that ${pCount > 1 ? "We" : "I"} have received over the peaceful & vacant possession of the Premises situated at <strong>${data.propertyAddress || "[PROPERTY ADDRESS]"}</strong>, in the Building Society known as <strong>${data.societyName || "[SOCIETY NAME]"}</strong> (hereinafter referred to as the said Premises) from <strong>${sellers.map((s) => s.fullName).join(", ") || "[SELLER NAMES]"}</strong>, The Transferor${sSuffix} on paying the agreed consideration vide Deed Of Assignment Cum Sale Deed in respect of the said Flat.</p>

    <div style="text-align: right; margin-top: 3rem;">
      <div style="font-weight: bold;">
        ${purchasers.map((p) => `<p style="margin-bottom: 1rem;">(${p.fullName || "_________________________"})</p>`).join("")}
      </div>
      <p>(The Transferee${pSuffix})</p>
    </div>
    
    <div style="margin-top: 1rem; text-align: left;">
      <p>PLACE : <strong>${data.placeOfExecution || "____________________"}</strong></p>
      <p>DATE : <strong>${data.dateOfExecutionFormatted || "____/____/20___"}</strong></p>
    </div>
  `;
};

// =========================================================================
// MAIN COMPONENT (TinyMCE UI)
// =========================================================================
function SaleDeedPreview() {
  const navigate = useNavigate();

  // Load documents and generate HTML on mount
  const [docs, setDocs] = useState(() => {
    let rawData = {};
    let historyData = [];

    const saved = localStorage.getItem("saleDeedData");
    if (saved) {
      try {
        rawData = JSON.parse(saved);
      } catch (e) {
        console.error(e);
      }
    }

    const hist = localStorage.getItem("extractedHistory");
    if (hist) {
      try {
        historyData = JSON.parse(hist);
      } catch (e) {
        console.error(e);
      }
    }

    const generatedHTML = generateSaleDeedHTML(rawData, historyData);

    return [{ title: "Sale Deed Draft", html: generatedHTML }];
  });

  const [selectedDoc, setSelectedDoc] = useState(docs[0] || null);
  const [editorContent, setEditorContent] = useState(docs[0]?.html || "");

  const [pageSize, setPageSize] = useState("a4");
  const [isDownloadMenuOpen, setIsDownloadMenuOpen] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const [isSaveModalOpen, setIsSaveModalOpen] = useState(false);
  const [bundleName, setBundleName] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [saveStatus, setSaveStatus] = useState(null);
  const [errorMessage, setErrorMessage] = useState("");
  const [hasSaved, setHasSaved] = useState(false);

  const downloadMenuRef = useRef(null);

  const isDocumentSaved = () => {
    if (hasSaved) return true;
    return docs.some(
      (doc) =>
        doc._id ||
        doc.id ||
        doc.uid ||
        doc.userId ||
        doc.date ||
        doc.status === "Saved Document",
    );
  };
  const documentAlreadySaved = isDocumentSaved();

  const gradientStyle = {
    backgroundColor: "#8D81F2",
    backgroundImage:
      "linear-gradient(311deg, rgba(141, 129, 242, 1) 0%, rgba(255, 255, 255, 1) 100%)",
  };

  useEffect(() => {
    if (selectedDoc) {
      setEditorContent(selectedDoc.html || "");
    }
  }, [selectedDoc]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        downloadMenuRef.current &&
        !downloadMenuRef.current.contains(event.target)
      ) {
        setIsDownloadMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleEditorChange = (newValue) => {
    setEditorContent(newValue);
    setDocs((prevDocs) =>
      prevDocs.map((doc) =>
        doc.title === selectedDoc.title ? { ...doc, html: newValue } : doc,
      ),
    );
  };

  const handleSaveBundle = async () => {
    const user = auth.currentUser;
    if (!user) {
      alert("Please login to save documents to My Work.");
      return;
    }
    if (!docs || docs.length === 0) return;

    setIsSaving(true);
    setSaveStatus(null);
    setErrorMessage("");

    try {
      const saveRequests = docs.map((doc) => {
        const payload = {
          uid: user.uid,
          userId: user.uid,
          title: bundleName ? `${bundleName} - ${doc.title}` : doc.title,
          status: "Saved Document",
          html: doc.html || "",
          date: new Date().toISOString(),
        };
        return axios.post(
          "https://draftonaut.onrender.com/api/drafts",
          payload,
        );
      });

      await Promise.all(saveRequests);
      setHasSaved(true);
      setIsSaveModalOpen(false);
      setBundleName("");
      alert("Documents successfully saved to My Work!");
    } catch (error) {
      console.error("Failed to save drafts:", error);
      setSaveStatus("error");
      setErrorMessage(
        error.response?.data?.message ||
          error.response?.data?.error ||
          "Network error: Failed to save to server.",
      );
    } finally {
      setIsSaving(false);
    }
  };

  const openSaveModal = () => {
    const today = new Date().toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
    setBundleName(`Sale Deed - ${today}`);
    setSaveStatus(null);
    setErrorMessage("");
    setIsSaveModalOpen(true);
  };

  const handleDownloadPDF = () => {
    setIsDownloadMenuOpen(false);
    if (!selectedDoc) return;

    const element = document.createElement("div");
    element.innerHTML = editorContent;
    element.style.fontFamily = "'Lucida Bright', Georgia, serif";
    element.style.fontSize = "12pt";
    element.style.lineHeight = "1.6";
    element.style.color = "#1e293b";
    element.style.background = "#fff";
    element.style.padding = "48px 64px";
    element.style.width = pageSize === "legal" ? "8.5in" : "8.27in";
    element.style.position = "absolute";
    element.style.left = "-9999px";
    element.style.top = "-9999px";
    document.body.appendChild(element);

    const options = {
      margin: 0.5,
      filename: `${selectedDoc.title || "Sale_Deed"}.pdf`,
      image: { type: "jpeg", quality: 0.98 },
      html2canvas: { scale: 2, useCORS: true, logging: false },
      jsPDF: { unit: "in", format: pageSize, orientation: "portrait" },
    };

    html2pdf()
      .set(options)
      .from(element)
      .save()
      .then(() => {
        setTimeout(() => {
          if (document.body.contains(element))
            document.body.removeChild(element);
        }, 100);
      })
      .catch((err) => {
        console.error("PDF generation failed:", err);
        if (document.body.contains(element)) document.body.removeChild(element);
      });
  };

  const handleDownloadDOCX = () => {
    setIsDownloadMenuOpen(false);
    if (!selectedDoc) return;
    const isA4 = pageSize === "a4";
    const sizeStr = isA4 ? "8.27in 11.69in" : "8.5in 14.0in";

    const header = `
      <html xmlns:o="urn:schemas-microsoft-com:office:office"
            xmlns:w="urn:schemas-microsoft-com:office:word"
            xmlns="http://www.w3.org/TR/REC-html40">
      <head>
        <meta charset="utf-8">
        <title>${selectedDoc.title || "Sale Deed Document"}</title>
        <style>
          @page WordSection1 { size: ${sizeStr}; margin: 1.0in; mso-header-margin: 0.5in; mso-footer-margin: 0.5in; mso-paper-source: 0; }
          div.WordSection1 { page: WordSection1; }
          body { font-family: 'Lucida Bright', Georgia, serif; font-size: 12pt; line-height: 1.5; color: #000000; text-align: justify; }
          p { margin-top: 0; margin-bottom: 10pt; text-align: justify; }
          table { width: 100%; border-collapse: collapse; }
          td, th { border: 1px solid black; padding: 5px; }
        </style>
      </head>
      <body>
        <div class="WordSection1">
    `;
    const footer = "</div></body></html>";
    const sourceHTML = header + editorContent + footer;

    const blob = new Blob(["\ufeff", sourceHTML], {
      type: "application/msword",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${selectedDoc.title || "Sale_Deed"}.doc`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const Icons = {
    doc: (
      <svg
        className="w-5 h-5"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="2"
          d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z"
        ></path>
      </svg>
    ),
    checkCircle: (
      <svg
        className="w-4 h-4 text-green-500 shrink-0"
        fill="currentColor"
        viewBox="0 0 20 20"
      >
        <path
          fillRule="evenodd"
          d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
          clipRule="evenodd"
        ></path>
      </svg>
    ),
    undo: (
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
          d="M3 10h10a8 8 0 018 8v2M3 10l6 6m-6-6l6-6"
        ></path>
      </svg>
    ),
    redo: (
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
          d="M21 10h-10a8 8 0 00-8 8v2M21 10l-6 6m6-6l-6-6"
        ></path>
      </svg>
    ),
    download: (
      <svg
        className="w-4 h-4 shrink-0"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="2"
          d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"
        ></path>
      </svg>
    ),
    save: (
      <svg
        className="w-4 h-4 shrink-0"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="2"
          d="M8 7H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-3m-1 4l-3 3m0 0l-3-3m3 3V4"
        ></path>
      </svg>
    ),
    chevronDown: (
      <svg
        className="w-4 h-4 shrink-0"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="2"
          d="M19 9l-7 7-7-7"
        ></path>
      </svg>
    ),
    menu: (
      <svg
        className="w-6 h-6 shrink-0"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="2"
          d="M4 6h16M4 12h16M4 18h16"
        ></path>
      </svg>
    ),
    close: (
      <svg
        className="w-6 h-6 shrink-0"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="2"
          d="M6 18L18 6M6 6l12 12"
        ></path>
      </svg>
    ),
  };

  return (
    <>
      <style>
        {`
          .font-futura { font-family: "Futura PT", system-ui, -apple-system, sans-serif; }
          .custom-scrollbar::-webkit-scrollbar { width: 6px; height: 6px; }
          .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
          .custom-scrollbar::-webkit-scrollbar-thumb { background: #cbd5e1; border-radius: 0px; }
          .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: #94a3b8; }
          .hide-scrollbar::-webkit-scrollbar { display: none; }
          .hide-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
        `}
      </style>

      <div className="h-screen w-screen flex bg-[#f4f5f7] font-futura text-slate-800 overflow-hidden relative">
        <div className="md:hidden absolute top-0 left-0 right-0 h-16 bg-white shadow-sm flex items-center justify-between px-4 border-b border-slate-200 z-30 rounded-none">
          <button
            className="text-slate-600 hover:text-slate-900 focus:outline-none rounded-none"
            onClick={() => setIsSidebarOpen(true)}
          >
            {Icons.menu}
          </button>
          <img
            src={logo}
            alt="Draftonaut"
            className="h-16 object-contain cursor-pointer"
            onClick={() => navigate("/")}
          />
          <div className="w-6"></div>
        </div>

        {isSidebarOpen && (
          <div
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-40 md:hidden rounded-none"
            onClick={() => setIsSidebarOpen(false)}
          />
        )}

        <div
          className={`fixed md:relative inset-y-0 left-0 w-70 md:w-65 bg-white border-r border-slate-200 flex flex-col shrink-0 z-50 transform transition-transform duration-300 ease-in-out rounded-none ${isSidebarOpen ? "translate-x-0" : "-translate-x-full"} md:translate-x-0`}
        >
          <div className="px-6 py-5 md:py-6 border-b border-slate-200 flex justify-between md:justify-center items-center rounded-none">
            <img
              src={logo}
              alt="Draftonaut"
              className="h-10 md:h-16 object-contain cursor-pointer"
              onClick={() => navigate("/")}
            />
            <button
              className="md:hidden text-slate-500 hover:text-slate-800 focus:outline-none rounded-none"
              onClick={() => setIsSidebarOpen(false)}
            >
              {Icons.close}
            </button>
          </div>

          <div className="flex-1 overflow-y-auto px-3 py-4 flex flex-col gap-1 custom-scrollbar rounded-none">
            <h3 className="px-3 text-xs font-bold text-slate-400 mb-2 mt-2 tracking-wider">
              DOCUMENTS
            </h3>
            {docs.map((doc) => {
              const isActive = selectedDoc?.title === doc.title;
              return (
                <button
                  key={doc.title}
                  onClick={() => {
                    setSelectedDoc(doc);
                    setIsSidebarOpen(false);
                  }}
                  style={isActive ? gradientStyle : {}}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-none text-sm transition-colors text-left font-medium ${isActive ? "text-white shadow-sm" : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"}`}
                >
                  {Icons.doc}
                  <span className="truncate">{doc.title}</span>
                </button>
              );
            })}
          </div>

          <div className="p-4 border-t border-slate-200 flex items-center gap-3 hover:bg-slate-50 cursor-pointer transition-colors rounded-none">
            <div
              className="w-9 h-9 rounded-full text-white flex items-center justify-center font-bold text-sm shrink-0"
              style={gradientStyle}
            >
              {auth.currentUser?.email
                ? auth.currentUser.email.substring(0, 2).toUpperCase()
                : "OP"}
            </div>
            <div className="flex flex-col flex-1 min-w-0">
              <span className="text-sm font-bold text-slate-800 truncate">
                {auth.currentUser?.email || "User"}
              </span>
              <span className="text-xs text-slate-500">Free Plan</span>
            </div>
            <svg
              className="w-4 h-4 text-slate-400 shrink-0"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M9 5l7 7-7 7"
              ></path>
            </svg>
          </div>
        </div>

        <div className="flex-1 flex flex-col min-w-0 bg-[#f9fafc] pt-16 md:pt-0 h-full rounded-none">
          <div className="bg-white border-b border-slate-200 px-4 md:px-6 py-3 md:py-0 md:h-18 flex flex-col xl:flex-row items-start xl:items-center justify-between shrink-0 z-10 gap-4 xl:gap-0 rounded-none">
            <div className="flex flex-col w-full xl:w-auto">
              <div className="flex items-start md:items-center gap-2">
                <div className="mt-1 md:mt-0">{Icons.checkCircle}</div>
                <h1 className="text-base md:text-lg font-bold text-slate-800 leading-tight pr-2">
                  {selectedDoc?.title || "Untitled Document"}
                </h1>
              </div>
              <span className="text-[11px] md:text-xs text-slate-400 ml-6">
                All changes saved
              </span>
            </div>

            <div className="flex items-center flex-wrap gap-2 md:gap-3 w-full xl:w-auto">
              <div className="flex items-center gap-1">
                <button className="p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-none transition-colors">
                  {Icons.undo}
                </button>
                <button className="p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-none transition-colors">
                  {Icons.redo}
                </button>
              </div>

              <div className="w-px h-6 bg-slate-200 mx-1 hidden sm:block"></div>

              <div className="relative shrink-0 grow sm:grow-0">
                <select
                  value={pageSize}
                  onChange={(e) => setPageSize(e.target.value)}
                  className="w-full sm:w-auto appearance-none pl-3 md:pl-4 pr-8 py-2 md:py-2.5 border border-slate-200 rounded-none text-[13px] md:text-sm font-medium text-slate-700 bg-white hover:bg-slate-50 focus:outline-none focus:border-[#8D81F2] cursor-pointer transition-colors"
                >
                  <option value="a4">A4 Size</option>
                  <option value="legal">Legal Size</option>
                </select>
                <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400">
                  {Icons.chevronDown}
                </div>
              </div>

              <div
                className="relative shrink-0 grow sm:grow-0"
                ref={downloadMenuRef}
              >
                <button
                  onClick={() => setIsDownloadMenuOpen(!isDownloadMenuOpen)}
                  className="w-full sm:w-auto flex items-center justify-center gap-2 px-3 md:px-4 py-2 md:py-2.5 border border-[#8D81F2] text-[#8D81F2] rounded-none text-[13px] md:text-sm font-bold bg-[#f8f7ff] hover:bg-[#efedff] transition-colors"
                >
                  {Icons.download} Download {Icons.chevronDown}
                </button>

                {isDownloadMenuOpen && (
                  <div className="absolute top-full right-0 left-0 sm:left-auto mt-2 w-full sm:w-48 bg-white border border-slate-200 shadow-xl rounded-none py-2 flex flex-col z-50">
                    <button
                      onClick={handleDownloadPDF}
                      className="text-left px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 hover:text-[#8D81F2] transition-colors rounded-none"
                    >
                      Download as PDF
                    </button>
                    <button
                      onClick={handleDownloadDOCX}
                      className="text-left px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 hover:text-[#8D81F2] transition-colors rounded-none"
                    >
                      Download as Word (.doc)
                    </button>
                  </div>
                )}
              </div>

              {!documentAlreadySaved && (
                <button
                  onClick={openSaveModal}
                  style={gradientStyle}
                  className="w-full sm:w-auto flex items-center justify-center gap-2 px-4 md:px-5 py-2 md:py-2.5 text-white hover:opacity-90 rounded-none text-[13px] md:text-sm font-bold shadow-sm transition-all active:scale-95 shrink-0"
                >
                  {Icons.save} Save Document
                </button>
              )}
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-4 md:p-8 flex justify-center relative bg-[#f3f4f6] custom-scrollbar rounded-none">
            {selectedDoc ? (
              <div
                className="bg-white shadow-lg ring-1 ring-slate-900/5 transition-all duration-300 w-full mb-10 rounded-none text-justify"
                style={{ maxWidth: pageSize === "legal" ? "816px" : "794px" }}
              >
                <Editor
                  key={selectedDoc?.title || "editor"}
                  apiKey="xxn6qkavv3x208h2dmjgvoqsu3jb31b114sqz4mk7uq49xag"
                  value={editorContent}
                  onEditorChange={handleEditorChange}
                  init={{
                    license_key: "gpl",
                    height: pageSize === "legal" ? 1200 : 1056,
                    menubar: false,
                    statusbar: false,
                    plugins: [
                      "advlist",
                      "autolink",
                      "lists",
                      "link",
                      "image",
                      "charmap",
                      "preview",
                      "anchor",
                      "searchreplace",
                      "visualblocks",
                      "code",
                      "fullscreen",
                      "insertdatetime",
                      "media",
                      "table",
                      "wordcount",
                    ],
                    toolbar:
                      "fontfamily fontsize | bold italic underline | alignleft aligncenter alignright alignjustify | bullist numlist | table | removeformat",
                    font_family_formats:
                      "Lucida Bright='Lucida Bright', Georgia, serif; Andale Mono=andale mono,times; Arial=arial,helvetica,sans-serif; Arial Black=arial black,avant garde; Book Antiqua=book antiqua,palatino; Comic Sans MS=comic sans ms,sans-serif; Courier New=courier new,courier; Georgia=georgia,palatino; Helvetica=helvetica; Impact=impact,chicago; Symbol=symbol; Tahoma=tahoma,arial,helvetica,sans-serif; Terminal=terminal,monaco; Times New Roman=times new roman,times; Trebuchet MS=trebuchet ms,geneva; Verdana=verdana,geneva; Webdings=webdings; Wingdings=webdings,zapf dingbats",
                    content_style: `
                      body { 
                        font-family: 'Lucida Bright', Georgia, serif; 
                        font-size: 12pt; 
                        line-height: 1.6;
                        padding: 48px 64px; 
                        color: #1e293b;
                        background: #fff;
                        text-align: justify;
                      }
                      p { text-align: justify; }
                      table { width: 100%; border-collapse: collapse; }
                      td, th { border: 1px solid black; padding: 5px; }
                      @media (max-width: 600px) { body { padding: 24px 16px; } }
                    `,
                  }}
                />
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center h-full text-slate-400 rounded-none">
                <p className="text-lg font-medium">
                  Select a document to preview
                </p>
              </div>
            )}
          </div>
        </div>

        {isSaveModalOpen && (
          <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4 rounded-none">
            <div className="bg-white w-full max-w-md shadow-2xl rounded-none overflow-hidden animate-in fade-in zoom-in-95 duration-200">
              <div className="p-5 md:p-6">
                <h2 className="text-lg md:text-xl font-bold text-slate-800 mb-2">
                  Save Document Bundle
                </h2>
                <p className="text-xs md:text-sm text-slate-500 mb-6">
                  This will save each document in this bundle as a separate file
                  in "My Work".
                </p>
                <div className="mb-6">
                  <label className="block text-sm font-semibold text-slate-700 mb-2">
                    Bundle / Prefix Name
                  </label>
                  <input
                    type="text"
                    value={bundleName}
                    onChange={(e) => setBundleName(e.target.value)}
                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-300 rounded-none focus:outline-none focus:ring-2 focus:ring-[#8D81F2] focus:border-[#8D81F2] transition-all font-medium text-slate-800 text-sm md:text-base"
                    placeholder="Enter a name prefix for these files..."
                  />
                </div>
                {saveStatus === "error" && (
                  <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 text-sm font-medium flex flex-col gap-1 rounded-none">
                    <span className="font-bold">Failed to save</span>
                    <span className="font-normal">{errorMessage}</span>
                  </div>
                )}
                <div className="flex flex-col-reverse sm:flex-row justify-end gap-3 mt-8">
                  <button
                    onClick={() => setIsSaveModalOpen(false)}
                    disabled={isSaving}
                    className="w-full sm:w-auto px-5 py-2.5 text-sm font-bold text-slate-600 hover:bg-slate-100 rounded-none transition-colors disabled:opacity-50"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleSaveBundle}
                    disabled={isSaving || !bundleName.trim()}
                    style={gradientStyle}
                    className="w-full sm:w-auto px-5 py-2.5 text-sm font-bold text-white hover:opacity-90 rounded-none transition-colors shadow-sm disabled:opacity-50 flex justify-center items-center gap-2"
                  >
                    {isSaving ? "Saving..." : "Save to My Work"}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  );
}

export default SaleDeedPreview;
