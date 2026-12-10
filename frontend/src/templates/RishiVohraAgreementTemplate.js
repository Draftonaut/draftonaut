const parseSafeNumber = (val) => {
  if (!val) return 0;
  const cleanVal = String(val).replace(/,/g, "");
  const num = Number(cleanVal);
  return isNaN(num) ? 0 : num;
};

const formatNumericOnly = (amountNum) => {
  if (!amountNum || isNaN(amountNum)) return "Rs. ____________/-";
  return "Rs. " + new Intl.NumberFormat("en-IN").format(amountNum) + "/-";
};

const formatIndianCurrency = (amount) => {
  if (!amount || amount === "_________________") {
    return "Rs. _________________/- (Rupees ____________ Only)";
  }

  const num = parseInt(amount, 10);
  if (isNaN(num)) {
    return "Rs. _________________/- (Rupees ____________ Only)";
  }

  const formatString = new Intl.NumberFormat("en-IN").format(num);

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
    if ((n = n.toString()).length > 9) return "Overflow";
    const nArray = ("000000000" + n)
      .substr(-9)
      .match(/^(\d{2})(\d{2})(\d{2})(\d{1})(\d{2})$/);
    if (!nArray) return "";
    let str = "";
    str +=
      nArray[1] != 0
        ? (a[Number(nArray[1])] || b[nArray[1][0]] + " " + a[nArray[1][1]]) +
          "Crore "
        : "";
    str +=
      nArray[2] != 0
        ? (a[Number(nArray[2])] || b[nArray[2][0]] + " " + a[nArray[2][1]]) +
          "Lakh "
        : "";
    str +=
      nArray[3] != 0
        ? (a[Number(nArray[3])] || b[nArray[3][0]] + " " + a[nArray[3][1]]) +
          "Thousand "
        : "";
    str +=
      nArray[4] != 0
        ? (a[Number(nArray[4])] || b[nArray[4][0]] + " " + a[nArray[4][1]]) +
          "Hundred "
        : "";
    str +=
      nArray[5] != 0
        ? (str !== "" ? "and " : "") +
          (a[Number(nArray[5])] || b[nArray[5][0]] + " " + a[nArray[5][1]])
        : "";
    return str.trim();
  };

  return `Rs. ${formatString}/- (Rupees ${inWords(num)} Only)`;
};

const formatPartyBlock = (parties) => {
  if (!parties || parties.length === 0) {
    return {
      fullDetailsBlock: "<strong>N/A</strong>",
      numberedNamesBlock: "<strong>N/A</strong>",
      namesArray: ["<strong>N/A</strong>"],
    };
  }

  const formatName = (p) =>
    `${p.title ? p.title.toUpperCase() + " " : ""}${p.fullName.toUpperCase()}`.trim();

  const formatDetails = (p, index) => {
    const prefix = parties.length > 1 ? `${index + 1}. ` : "";
    return `<strong>${prefix}${formatName(p)}</strong>, aged <strong>${
      p.age || "___"
    }</strong> years, PAN. <strong>${p.panCard || "__________"}</strong>`;
  };

  const formatNumberedName = (p, index) => {
    const prefix = parties.length > 1 ? `${index + 1}. ` : "";
    return `<strong>${prefix}${formatName(p)}</strong>`;
  };

  const joinWith = (arr, conj) => {
    if (arr.length === 1) return arr[0];
    return `${arr.slice(0, -1).join(", ")} ${conj} ${arr[arr.length - 1]}`;
  };

  return {
    fullDetailsBlock: joinWith(
      parties.map((p, i) => formatDetails(p, i)),
      "<strong>AND</strong>",
    ),
    numberedNamesBlock: joinWith(
      parties.map((p, i) => formatNumberedName(p, i)),
      "&amp;",
    ),
    namesArray: parties.map((p, i) => formatNumberedName(p, i)),
  };
};

const normalizeHistoryText = (rawHistory) => {
  if (!rawHistory) return "";
  let text = rawHistory;
  if (typeof text === "string" && text.trim().startsWith("[")) {
    try {
      const parsed = JSON.parse(text);
      if (Array.isArray(parsed)) text = parsed.join("\n");
    } catch {
      // keep raw string
    }
  } else if (Array.isArray(text)) {
    text = text.join("\n");
  }
  return String(text)
    .replace(/(?<!^)(\d+\.\s*(?:AND\s+)?WHEREAS)/gi, "\n$1")
    .replace(/^\d+\.\s*(AND WHEREAS|WHEREAS)\s*[-–:]?\s*/gim, "$1-");
};

const formatHistoryParagraph = (line) => {
  return line
    .trim()
    .replace(
      /\b(AND WHEREAS|WHEREAS)\b-?/g,
      (match) => `<strong>${match}</strong>`,
    )
    .replace(/\b(CIDCO)\b/g, "<strong>$1</strong>");
};

const FONT_STACK = "'Cambria Math', Cambria, Georgia, serif";

export function buildRishiVohraAgreementHtml(data = {}, rawHistory = "") {
  const propertyLabel = data.property?.propertyType || "Flat";
  const propertyUpper = propertyLabel.toUpperCase();

  const fullPropertyAddress =
    data.property?.fullAddress?.trim() || "[FULL PROPERTY ADDRESS]";

  const validSellers = (data.sellers || []).filter(
    (p) => p.fullName && p.fullName.trim() !== "",
  );
  const validPurchasers = (data.purchasers || []).filter(
    (p) => p.fullName && p.fullName.trim() !== "",
  );

  const sellerFmt = formatPartyBlock(validSellers);
  const purchaserFmt = formatPartyBlock(validPurchasers);

  const isSellerPlural = validSellers.length > 1;
  const isPurchaserPlural = validPurchasers.length > 1;

  // Singular / Plural Grammar
  const transferorUpper = isSellerPlural ? "TRANSFERORS" : "TRANSFEROR";
  const transfereeUpper = isPurchaserPlural ? "TRANSFEREES" : "TRANSFEREE";

  const sellerIs = isSellerPlural ? "are" : "is";
  const sellerHave = isSellerPlural ? "have" : "has";
  const sellerDoth = isSellerPlural ? "do" : "doth";
  const sellerAgree = isSellerPlural ? "agree" : "agrees";
  const sellerAcknowledge = isSellerPlural ? "acknowledge" : "acknowledges";
  const sellerUndertake = isSellerPlural ? "undertake" : "undertakes";
  const sellerIndemnify = isSellerPlural ? "indemnify" : "indemnifies";
  const sellerPronoun = isSellerPlural ? "their" : "his/her";
  const sellerPronounSubj = isSellerPlural ? "they" : "he/she";
  const sellerPronounObj = isSellerPlural ? "them" : "him/her";
  const sellerReflexive = isSellerPlural ? "themselves" : "himself/herself";
  const sellerPredecessor = isSellerPlural
    ? "predecessors-in-title"
    : "predecessor-in-title";
  const sellerSayReceived = isSellerPlural
    ? "WE SAY RECEIVED"
    : "I SAY RECEIVED";

  const purchaserHave = isPurchaserPlural ? "have" : "has";
  const purchaserAgree = isPurchaserPlural ? "agree" : "agrees";
  const purchaserUndertake = isPurchaserPlural ? "undertake" : "undertakes";
  const purchaserPronoun = isPurchaserPlural ? "their" : "his/her";
  const purchaserMember = isPurchaserPlural ? "members" : "member";

  const getInhabitantText = (arr) => {
    const count = arr ? arr.length : 0;
    if (count <= 1) return "an Adult Indian Inhabitant";
    if (count === 2) return "both Adult Indian Inhabitants";
    return "all Adult Indian Inhabitants";
  };

  const rishiSellerInhabitants = getInhabitantText(validSellers);
  const rishiPurchaserInhabitants = getInhabitantText(validPurchasers);

  const cleanedHistory = normalizeHistoryText(rawHistory);
  const rishiHistoryHtml = cleanedHistory
    .split("\n")
    .filter((line) => line.trim() !== "")
    .map(
      (line) =>
        `<p style="font-family: ${FONT_STACK}; font-size: 12pt; font-weight: normal; text-align: justify; line-height: 1.5; margin: 0 0 12pt 0;">${formatHistoryParagraph(line)}</p>`,
    )
    .join("\n");

  const agreementDateClause = data.property?.agreementDate?.trim()
    ? `on <strong>${data.property.agreementDate.trim()}</strong>,`
    : `on this …….. Day of <strong>………………., 2026,</strong>`;

  const totalConsiderationNum = parseSafeNumber(
    data.property?.totalConsideration,
  );
  const considerationText = formatIndianCurrency(totalConsiderationNum);
  const loanAmountNum = parseSafeNumber(data.property?.loanAmount);
  const loanBankName =
    data.property?.loanBankName?.trim() || "any bank/financial institution";

  // Payments extraction
  const transactionList = [];
  (data.payments || []).forEach((p) => {
    const tokenNum = parseSafeNumber(p.tokenAmount);
    const amountNum = parseSafeNumber(p.amount);
    if (!amountNum && !tokenNum) return;

    if (p.paymentType === "Part Payment") {
      if (tokenNum > 0) {
        transactionList.push({
          amount: tokenNum,
          mode: p.tokenMode || "Bank Transfer",
          bank: null,
          branch: null,
          ref: null,
          date: p.date || null,
        });
      }
      if (amountNum > 0) {
        transactionList.push({
          amount: amountNum,
          mode: p.mode || "Bank Transfer",
          bank: p.bankName || null,
          branch: p.branch || null,
          ref: p.transactionDetails || null,
          date: p.date || null,
        });
      }
    } else if (amountNum > 0) {
      transactionList.push({
        amount: amountNum,
        mode: p.mode || "Bank Transfer",
        bank: p.bankName || null,
        branch: p.branch || null,
        ref: p.transactionDetails || null,
        date: p.date || null,
      });
    }
  });

  const totalPaymentsPaidNum = transactionList.reduce(
    (sum, t) => sum + t.amount,
    0,
  );

  // Payment Sub-Clauses (a, b, c...) with hanging indent and zero table box
  const subClauseStyle = `font-family: ${FONT_STACK}; font-size: 12pt; font-weight: normal; text-align: justify; line-height: 1.5; margin: 0 0 10pt 62pt; text-indent: -26pt;`;
  let rishiPaymentSubClauses = "";
  let rishiCharCode = 97;

  if (transactionList.length === 0) {
    rishiPaymentSubClauses += `<p style="${subClauseStyle}">(${String.fromCharCode(rishiCharCode++)})&nbsp;&nbsp;&nbsp;A sum of Rs. ………………../- (Rupees …………………………… Only) by CHEQUE bearing No. ……………… dated. ……………… drawn on …………………………………, on or before registration.</p>`;
  } else {
    transactionList.forEach((txn) => {
      const amtStr = formatIndianCurrency(txn.amount);
      const modeLabel = (txn.mode || "CHEQUE").toUpperCase();
      const refPart = txn.ref ? ` bearing No. <strong>${txn.ref}</strong>` : "";
      const datePart = txn.date ? ` dated <strong>${txn.date}</strong>` : "";
      const bankPart = txn.bank ? ` drawn on <strong>${txn.bank}</strong>` : "";

      rishiPaymentSubClauses += `<p style="${subClauseStyle}">(${String.fromCharCode(rishiCharCode++)})&nbsp;&nbsp;&nbsp;A sum of <strong>${amtStr}</strong> by <strong>${modeLabel}</strong>${refPart}${datePart}${bankPart}, on or before registration.</p>`;
    });
  }

  rishiPaymentSubClauses += `<p style="${subClauseStyle}">(${String.fromCharCode(rishiCharCode)})&nbsp;&nbsp;&nbsp;The balance sum of <strong>${loanAmountNum > 0 ? formatIndianCurrency(loanAmountNum) : "Rs. ………………../- (Rupees …………………………… Only)"}</strong> shall be paid by Bank Loan from <strong>${loanBankName}</strong> within ……… days from the date of this AGREEMENT.</p>`;

  const rishiPartPaidText =
    totalPaymentsPaidNum > 0
      ? formatIndianCurrency(totalPaymentsPaidNum)
      : "Rs. ………………../- (Rupees …………………………… Only)";

  const liStyle =
    "font-weight: bold; text-align: justify; margin: 0 0 12pt 0; padding-left: 14pt;";
  const liAlphaStyle =
    "font-weight: normal; text-align: justify; margin: 0 0 10pt 0; padding-left: 18pt;";
  const spanNormalOpen = '<span style="font-weight: normal;">';
  const spanClose = "</span>";

  const includeTdsClause =
    totalConsiderationNum > 5000000 || totalConsiderationNum === 0;
  let clauseNum = 8;
  let clauses8To15Html = "";

  if (includeTdsClause) {
    clauses8To15Html += `
  <li value="${clauseNum++}" style="${liStyle}">${spanNormalOpen}It is hereby agreed and understood between both the parties hereto that, in accordance with the provisions of SECTION 194-IA OF THE INCOME TAX ACT, 1961, and the rules framed thereunder, the ${transfereeUpper} shall be responsible for deducting TAX DEDUCTED AT SOURCE (TDS) at the applicable rate, presently 1% (ONE PERCENT), on the sale consideration payable towards the purchase of the said ${propertyUpper}. The ${transfereeUpper} shall deduct the applicable TDS from the consideration payable to the ${transferorUpper} and deposit the same with the Central Government within the prescribed statutory period, through the prescribed FORM No. 26QB, and shall furnish the corresponding TDS CERTIFICATE in FORM No. 16B to the ${transferorUpper}, within the stipulated period. It is expressly agreed that any amount deducted and duly deposited by the ${transfereeUpper} towards TDS on behalf of the ${transferorUpper} shall be deemed to have been paid to the ${transferorUpper} towards the agreed Sale Consideration, and the ${transferorUpper} shall give due credit for such amount in the payment schedule and statement of accounts. The ${transfereeUpper} shall be solely responsible for compliance with the applicable statutory provisions relating to deduction, deposit and reporting of TDS, and shall provide the ${transferorUpper} with the relevant challans and certificates as evidence of such compliance.${spanClose}</li>`;
  }

  clauses8To15Html += `
  <li value="${clauseNum++}" style="${liStyle}">${spanNormalOpen}The ${transfereeUpper} shall from the date of possession maintain the said portion of the building at ${purchaserPronoun} cost in a good, tenantable and repaired condition and shall not do or suffer to be done anything in or to the said building/s or to the said ${propertyUpper} or common areas and facilities which may be against the rules, regulations of <strong>CIDCO</strong>/SOCIETY/DEVELOPER.${spanClose}</li>
  <li value="${clauseNum++}" style="${liStyle}">${spanNormalOpen}The ${transfereeUpper} hereby ${purchaserAgree} to become the ${purchaserMember} of the society and abide by the rules, regulations and Bye-laws of the Society, as and when applicable, and also ${purchaserUndertake} to pay all contributions, costs, demands and dues which the said SOCIETY/DEVELOPER may make in respect of the said ${propertyUpper} from time to time.${spanClose}</li>
  <li value="${clauseNum++}" style="${liStyle}">${spanNormalOpen}BOTH the parties understand that the consideration amount hereinabove mentioned is for transfer of all the shares/ownership rights of the said ${propertyUpper} and also inclusive of all deposits and sinking fund etc. lying and being at the credit of the ${transferorUpper} in the books of the SOCIETY/DEVELOPER as on this date of execution of these presents.${spanClose}</li>
  <li value="${clauseNum++}" style="${liStyle}">${spanNormalOpen}The ${transferorUpper} ${sellerDoth} hereby covenant with the ${transfereeUpper} that notwithstanding any act, deed, matter or things whatsoever made, done, committed, omitted or willingly suffered to the contrary by, from, through, under or in trust for ${sellerPronounObj}, the ${transferorUpper} now ${sellerHave} in ${sellerReflexive} good rights, full powers, and absolute authority to sell, transfer and assign the benefits of the said AGREEMENT and the said ${propertyUpper} to the ${transfereeUpper} in the manner aforesaid.${spanClose}</li>
  <li value="${clauseNum++}" style="${liStyle}">${spanNormalOpen}The ${transferorUpper} ${sellerDoth} hereby covenant with the ${transfereeUpper} that the ${transferorUpper} shall from time to time and at all times, hereafter, at the request and cost of the ${transfereeUpper} do and execute or cause to be done or executed all acts, deeds, matter, things, conveyance and assurance and rights whatsoever for the better and further more perfecting and absolutely getting the said ${propertyUpper} and every part thereof vested in favour of the ${transfereeUpper}.${spanClose}</li>
  <li value="${clauseNum++}" style="${liStyle}">${spanNormalOpen}The ${transferorUpper} hereby ${sellerIndemnify} and ${sellerAgree} to keep indemnified the ${transfereeUpper} for any loss, harm or damage that may be caused to the ${transfereeUpper} by way of any claim/s raised by any Government/Concerned Authorities like <strong>CIDCO</strong> transfer or regarding any non-payment etc. past or present, or if the said ${propertyUpper} could not be transferred in the name of the ${transfereeUpper} due to any lack of title on the part of the ${transferorUpper}, the ${transferorUpper} shall make good all such loss, harm or damage caused to the ${transfereeUpper} in respect thereof.${spanClose}</li>
  <li value="${clauseNum++}" style="font-weight: bold; text-align: justify; margin: 0 0 16pt 0; padding-left: 14pt;">${spanNormalOpen}The ${transfereeUpper} shall pay the Stamp Duty, Registration and legal charges, as may be applicable, in respect of the said ${propertyUpper}.${spanClose}</li>`;

  const noBorderCell = "border: 0px solid transparent;";

  const buildRishiSigRows = (namesArr) =>
    namesArr
      .map(
        (name) => `
  <tr>
    <td style="${noBorderCell} width: 72%; padding: 3pt 0; vertical-align: top;">${name}</td>
    <td style="${noBorderCell} width: 28%; padding: 3pt 0; vertical-align: top;">)</td>
  </tr>
  <tr><td style="${noBorderCell} padding: 5pt 0;">&nbsp;</td><td style="${noBorderCell} padding: 5pt 0;">)</td></tr>
  <tr><td style="${noBorderCell} padding: 5pt 0;">&nbsp;</td><td style="${noBorderCell} padding: 5pt 0;">)</td></tr>
  <tr><td style="${noBorderCell} padding: 5pt 0;">&nbsp;</td><td style="${noBorderCell} padding: 5pt 0;">)</td></tr>`,
      )
      .join("");

  const totalTableRows = Math.max(5, transactionList.length);
  let rishiPaymentTableRows = "";
  for (let i = 0; i < totalTableRows; i++) {
    const txn = transactionList[i];
    const bankCash = txn ? txn.bank || txn.mode || "" : "";
    const branch = txn ? txn.branch || "" : "";
    const chqNo = txn ? txn.ref || "" : "";
    const dated = txn ? txn.date || "" : "";
    const amtCell = txn
      ? `<strong>${new Intl.NumberFormat("en-IN").format(txn.amount)}/-</strong>`
      : "<strong>/-</strong>";

    rishiPaymentTableRows += `
  <tr>
    <td style="border: 1px solid #000; padding: 2pt 5pt; text-align: left;"><strong>${i + 1}.</strong></td>
    <td style="border: 1px solid #000; padding: 2pt 5pt; text-align: left;">${bankCash ? `<strong>${bankCash}</strong>` : ""}</td>
    <td style="border: 1px solid #000; padding: 2pt 5pt; text-align: left;">${branch ? `<strong>${branch}</strong>` : ""}</td>
    <td style="border: 1px solid #000; padding: 2pt 5pt; text-align: left;">${chqNo ? `<strong>${chqNo}</strong>` : ""}</td>
    <td style="border: 1px solid #000; padding: 2pt 5pt; text-align: left;">${dated ? `<strong>${dated}</strong>` : ""}</td>
    <td style="border: 1px solid #000; padding: 2pt 5pt; text-align: right;">${amtCell}</td>
  </tr>`;
  }

  const rishiTableTotalCell =
    totalPaymentsPaidNum > 0
      ? `<strong>${new Intl.NumberFormat("en-IN").format(totalPaymentsPaidNum)}/-</strong>`
      : "<strong>/-</strong>";

  const rishiReceiptSellerSignatures = sellerFmt.namesArray
    .map(
      (name, idx) => `
<p style="font-family: ${FONT_STACK}; font-size: 12pt; font-weight: normal; text-align: right; line-height: 1.4; margin: 18pt 0 0 0;">
  ${name}${idx === sellerFmt.namesArray.length - 1 ? `<br/><strong>(THE ${transferorUpper})</strong>` : ""}
</p>`,
    )
    .join("");

  return `
<div style="font-family: ${FONT_STACK}; font-size: 12pt; font-weight: normal; line-height: 1.5; color: #000;">

<table style="width: 100%; border-collapse: collapse; margin: 0; font-family: ${FONT_STACK};">
  <tr>
    <td style="border: 1px solid #000; padding: 6pt 4pt; text-align: center; white-space: nowrap;">
      <span style="font-family: ${FONT_STACK}; font-size: 40pt; font-weight: bold; text-decoration: underline; line-height: 1.15; letter-spacing: 0; white-space: nowrap;">AGREEMENT FOR SALE</span>
    </td>
  </tr>
</table>

<p style="font-size: 4pt; line-height: 4pt; margin: 0; padding: 0;">&nbsp;</p>

<table style="width: 100%; border-collapse: collapse; margin: 0 0 14pt 0; font-family: ${FONT_STACK};">
  <tr>
    <td style="border: 1px solid #000; padding: 6pt 10pt; text-align: justify; font-family: ${FONT_STACK}; font-size: 12pt; line-height: 1.5;">
      <strong>${fullPropertyAddress}</strong>
    </td>
  </tr>
</table>

<p style="font-family: ${FONT_STACK}; font-size: 12pt; font-weight: normal; text-align: justify; line-height: 1.5; margin: 0 0 22pt 0;">
  <strong>THIS AGREEMENT</strong> is made and entered into at <strong>__________, NAVI MUMBAI</strong> ${agreementDateClause}
</p>

<p style="font-family: ${FONT_STACK}; font-size: 12pt; font-weight: bold; text-align: center; text-decoration: underline; line-height: 1.5; margin: 0 0 16pt 0;">BETWEEN</p>

<p style="font-family: ${FONT_STACK}; font-size: 12pt; font-weight: normal; text-align: justify; line-height: 1.5; margin: 0 0 16pt 0;">
  ${sellerFmt.fullDetailsBlock}, ${rishiSellerInhabitants}, residing at <strong>${data.sellerAddress || "[SELLER ADDRESS]"}</strong>, hereinafter referred to as ‘<strong>the ${transferorUpper}</strong>’, (which expression shall unless it be repugnant to the context or meaning thereof be deemed to mean and include ${sellerPronoun} heirs, executors, administrators and assigns) of the &nbsp;&nbsp; <strong>FIRST PART</strong> .
</p>

<p style="font-family: ${FONT_STACK}; font-size: 12pt; font-weight: bold; text-align: center; line-height: 1.5; margin: 0 0 16pt 0;">AND</p>

<p style="font-family: ${FONT_STACK}; font-size: 12pt; font-weight: normal; text-align: justify; line-height: 1.5; margin: 0 0 16pt 0;">
  ${purchaserFmt.fullDetailsBlock}, ${rishiPurchaserInhabitants}, residing at <strong>${data.purchaserAddress || "[PURCHASER ADDRESS]"}</strong>, hereinafter referred to as ‘<strong>the ${transfereeUpper}</strong>’, (which expression shall unless it be repugnant to the context or meaning thereof be deemed to mean and include ${purchaserPronoun} heirs, executors, administrators and assigns) of the &nbsp;&nbsp; <strong>SECOND PART</strong> .
</p>

<p style="font-family: ${FONT_STACK}; font-size: 12pt; font-weight: normal; text-align: justify; line-height: 1.5; margin: 0 0 12pt 0;">
  <strong>WHEREAS-THE CITY AND INDUSTRIAL DEVELOPMENT CORPORATION OF MAHARASHTRA LIMITED</strong>, a company incorporated under the Companies’ Act 1956, and having its registered office at <strong>NIRMAL, 2<sup>nd</sup> FLOOR, NARIMAN POINT, MUMBAI-400 021</strong>, (hereinafter referred to as <strong>“The CIDCO”</strong>) is the New Town Development Authority declared for the area designated as a site for the New Town of Navi Mumbai by the Government of Maharashtra in exercise of its powers under Sub-Section (1) and (3-A) of Section 113 of the Maharashtra Regional &amp; Town Planning Act, 1966 (Maharashtra XXXIII of 1966).
</p>

<p style="font-family: ${FONT_STACK}; font-size: 12pt; font-weight: normal; text-align: justify; line-height: 1.5; margin: 0 0 12pt 0;">
  <strong>AND WHEREAS-</strong>The State Government has acquired lands and vested such lands to <strong>CIDCO</strong> for development and disposal.
</p>

<p style="font-family: ${FONT_STACK}; font-size: 12pt; font-weight: normal; text-align: justify; line-height: 1.5; margin: 0 0 12pt 0;">
  <strong>WHEREAS-</strong>The <strong>CIDCO</strong> laid down plots in Navi Mumbai, on one of such piece of land so acquired by the State Government and subsequently vested by the State Government in <strong>CIDCO</strong> for being leased to its intending Lessees.
</p>

${rishiHistoryHtml}

<p style="font-family: ${FONT_STACK}; font-size: 12pt; font-weight: normal; text-align: justify; line-height: 1.5; margin: 0 0 12pt 0;">
  <strong>WHEREAS-</strong>${sellerFmt.numberedNamesBlock}, the ${transferorUpper}, ${sellerIs} the ${isSellerPlural ? "joint and absolute owners" : "absolute owner"} of <strong>${fullPropertyAddress}</strong>.
</p>

<p style="font-family: ${FONT_STACK}; font-size: 12pt; font-weight: normal; text-align: justify; line-height: 1.5; margin: 0 0 10pt 0;">
  <strong>AND WHEREAS-</strong>It is further declared by the ${transferorUpper} that:
</p>

<ol type="a" style="list-style-type: lower-alpha; list-style-position: outside; font-family: ${FONT_STACK}; font-size: 12pt; line-height: 1.5; margin: 0 0 14pt 18pt; padding: 0;">
  <li style="${liAlphaStyle}">There are no suits, litigations, civil or criminal or any other proceedings pending as against the ${transferorUpper} personally or otherwise affecting the said ${propertyUpper}.</li>
  <li style="${liAlphaStyle}">There are no attachments or prohibitory orders as against or affecting the said ${propertyUpper} and the said ${propertyUpper} is free from all encumbrances or charges and/or is not the subject matter of any lis pendens or easements or attachments either before or after judgment. The ${transferorUpper} ${sellerHave} not received any notice either from the Government, Semi-Government or Municipal Corporation in respect of the said ${propertyUpper}.</li>
  <li style="${liAlphaStyle}">The said ${propertyUpper} is free from all mortgages, charges, encumbrances, etc. of any nature whatsoever.</li>
  <li style="${liAlphaStyle}">The ${transferorUpper} shall pay all the necessary charges of all nature whatever in respect of the said ${propertyUpper} and the ${transferorUpper} ${sellerHave} not received any notice from any statutory body or authorities asking for the payment of any nature whatsoever in respect of the said ${propertyUpper}.</li>
  <li style="${liAlphaStyle}">The ${transferorUpper}, in the past, ${sellerHave} not entered into any agreement either in the form of sale, lease, exchange, assignment or in any other way whatsoever and ${sellerHave} not created any tenancy, leave and license or any other rights of the like nature in the said ${propertyUpper} and ${sellerHave} not dealt with or disposed of the said ${propertyUpper} in any manner whatsoever.</li>
  <li style="${liAlphaStyle}">Neither the ${transferorUpper} nor any of ${sellerPronoun} ${sellerPredecessor} ${sellerHave} received any notice either from the <strong>CIDCO</strong> and/or from any other statutory body or authorities regarding the acquisition and/or requisition of the said ${propertyUpper}.</li>
  <li style="${liAlphaStyle}">The ${transferorUpper} ${sellerIs} in exclusive use, occupation and possession of the said ${propertyUpper} and every part thereof and except the ${transferorUpper}, no other person is in use, occupation and enjoyment of the said ${propertyUpper} or any part thereof.</li>
  <li style="${liAlphaStyle}">The ${transferorUpper} ${sellerHave} good and clear title, free from encumbrances of any nature whatsoever of the said ${propertyUpper} and every part thereof and there are no outstanding estates by way of lease, lien, charges, inheritance, sale, gift, trust, mortgage or otherwise outstanding against the ${transferorUpper} and/or against the said ${propertyUpper} or any part thereof.</li>
  <li style="${liAlphaStyle}">The ${transferorUpper} ${sellerIs} not restricted either under the Income Tax Act, Gift Tax Act, Wealth Tax Act, or under any other statute from disposing of the said ${propertyUpper} under this Agreement.</li>
  <li style="font-weight: normal; text-align: justify; margin: 0; padding-left: 18pt;">The ${transferorUpper} ${sellerHave} not done any act, deed, matter or thing whereby ${sellerPronounSubj} ${sellerIs} prevented from entering into this Agreement on the various terms and conditions as stated herein in favour of the ${transfereeUpper} and the ${transferorUpper} ${sellerHave} all the rights, title, shares, and interest to enter into this Agreement with the ${transfereeUpper} on the various terms and conditions as stated herein.</li>
</ol>

<p style="font-family: ${FONT_STACK}; font-size: 12pt; font-weight: normal; text-align: justify; line-height: 1.5; margin: 0 0 16pt 0;">
  <strong>WHEREAS-</strong>The ${transferorUpper} ${sellerHave} agreed to sell and the ${transfereeUpper} ${purchaserHave} agreed to acquire all the rights, title, benefits, shares and interest in respect of the said ${propertyUpper} with all its assets and credits under the said Agreement. The ${transferorUpper} shall transfer and assign to the ${transfereeUpper} all the rights, title, shares, interest, claims, demands and benefits in respect of the said ${propertyUpper} for a total consideration of <strong>${considerationText}</strong>.
</p>

<p style="font-family: ${FONT_STACK}; font-size: 12pt; font-weight: bold; text-align: justify; text-decoration: underline; line-height: 1.5; margin: 0 0 16pt 0;">
  NOW THIS INDENTURE WITNESSETH that it is hereby agreed by and between the parties hereto as follows:
</p>

<ol style="list-style-position: outside; font-family: ${FONT_STACK}; font-size: 12pt; line-height: 1.5; margin: 0 0 10pt 22pt; padding: 0;">
  <li value="1" style="${liStyle}">${spanNormalOpen}The ${transferorUpper} shall sell and the ${transfereeUpper} shall purchase the said ${propertyUpper} bearing <strong>${fullPropertyAddress}</strong>, together with undivided interest appurtenant to the said ${propertyUpper} as tenant in common with owners of the other ${propertyUpper}S and to the common areas and facilities of the said PLOT and building of the said ${propertyUpper} hereinafter collectively referred to as the said ${propertyUpper} as heritable and transferable property for a price of <strong>${considerationText}</strong> to be paid by the ${transfereeUpper} to the ${transferorUpper} at the time and in the manner hereinafter mentioned.${spanClose}</li>
  <li value="2" style="font-weight: bold; text-align: justify; margin: 0 0 8pt 0; padding-left: 14pt;">${spanNormalOpen}The ${transfereeUpper} shall pay the consideration amount to the ${transferorUpper} as mentioned under:${spanClose}</li>
</ol>

${rishiPaymentSubClauses}

<p style="font-family: ${FONT_STACK}; font-size: 12pt; font-weight: normal; text-align: justify; line-height: 1.5; margin: 0 0 12pt 0;">
  The ${transferorUpper} hereby ${sellerAcknowledge} the receipt of <strong>${rishiPartPaidText}</strong> from the ${transfereeUpper} as part payment paid towards the total sale consideration.
</p>

<ol start="3" style="list-style-position: outside; font-family: ${FONT_STACK}; font-size: 12pt; line-height: 1.5; margin: 0 0 16pt 22pt; padding: 0;">
  <li value="3" style="${liStyle}">${spanNormalOpen}The possession of the said ${propertyUpper} shall be delivered to the ${transfereeUpper} on receiving the full and final payment by the ${transferorUpper}.${spanClose}</li>
  <li value="4" style="${liStyle}">${spanNormalOpen}The ${transfereeUpper}, on payment of the full &amp; final consideration, shall be entitled to the use and occupation of the said ${propertyUpper} and shall thereafter, have no claim against the ${transferorUpper} in respect of any item of work in the said ${propertyUpper} which may be alleged not to have been carried out or completed.${spanClose}</li>
  <li value="5" style="${liStyle}">${spanNormalOpen}The ${transferorUpper} shall execute all papers, forms, declarations and documents as required by the said SOCIETY/DEVELOPER and as per law in favour of the ${transfereeUpper} for the effectual transfer of the said ${propertyUpper} along with ownership rights and other interest in the said Society/Building in respect of the said ${propertyUpper}.${spanClose}</li>
  <li value="6" style="${liStyle}">${spanNormalOpen}The ${transferorUpper} shall obtain the No-Objection from the SOCIETY/DEVELOPER in favour of the ${transfereeUpper}. It is agreed between both the parties that the charges for obtaining the No-Objection from the SOCIETY/DEVELOPER shall be borne by both, the ${transferorUpper} and the ${transfereeUpper} equally. The ${transferorUpper} ${sellerUndertake} to intimate the SOCIETY/DEVELOPER of this transfer of the said ${propertyUpper} in favour of the ${transfereeUpper} and also of having given possession of the said ${propertyUpper} through the SOCIETY/DEVELOPER with ${sellerPronoun} consent.${spanClose}</li>
  <li value="7" style="${liStyle}">${spanNormalOpen}The ${transferorUpper} shall clear all the dues such as maintenance, taxes, electricity, <strong>CIDCO</strong> transfer charges, other outgoings, etc. till the possession of the said ${propertyUpper} is given to the ${transfereeUpper}. Thereafter, the ${transfereeUpper} shall be liable to pay all applicable charges in respect of the said ${propertyUpper}.${spanClose}</li>
  ${clauses8To15Html}
</ol>

<hr style="border: 0; border-top: 3px double #000; margin: 16pt 0 0 0;" />

<div style="page-break-before: always;"></div>

<p style="font-family: ${FONT_STACK}; text-align: center; font-size: 16pt; font-weight: bold; text-decoration: underline; line-height: 1.35; margin: 0 0 18pt 0;">
  SCHEDULE-I ABOVE REFERRED TO<br/>
  SCHEDULE OF ${propertyUpper}
</p>

<p style="font-family: ${FONT_STACK}; font-size: 12pt; font-weight: normal; text-align: justify; line-height: 1.5; margin: 0 0 18pt 0;">
  <strong>${fullPropertyAddress}.</strong>
</p>

<p style="font-family: ${FONT_STACK}; font-size: 12pt; font-weight: normal; text-align: justify; line-height: 1.5; margin: 0 0 22pt 0;">
  <strong>IN WITNESS WHEREOF</strong> the parties hereto have hereunto set and subscribed their respective hands the day and the year first hereinabove written.
</p>

<table style="width: 100%; border-collapse: collapse; border: 0px solid transparent; margin-bottom: 22pt; font-family: ${FONT_STACK}; font-size: 12pt; font-weight: normal; line-height: 1.5;">
  <tr>
    <td style="${noBorderCell} width: 72%; padding: 3pt 0;"><strong>SIGNED, SEALED &amp; DELIVERED BY</strong></td>
    <td style="${noBorderCell} width: 28%; padding: 3pt 0;">)</td>
  </tr>
  <tr>
    <td style="${noBorderCell} padding: 3pt 0;">The within named ‘<strong>the ${transferorUpper}</strong>’</td>
    <td style="${noBorderCell} padding: 3pt 0;">)</td>
  </tr>
  ${buildRishiSigRows(sellerFmt.namesArray)}
  <tr>
    <td style="${noBorderCell} padding: 3pt 0;">in the presence of</td>
    <td style="${noBorderCell} padding: 3pt 0;">)</td>
  </tr>
  <tr>
    <td style="${noBorderCell} padding: 3pt 0;"><strong>1. MR/MS. ………………………………………………</strong></td>
    <td style="${noBorderCell} padding: 3pt 0;">)</td>
  </tr>
  <tr>
    <td style="${noBorderCell} padding: 3pt 0;"><strong>2. MR/MS. ………………………………………………</strong></td>
    <td style="${noBorderCell} padding: 3pt 0;">)</td>
  </tr>
</table>

<table style="width: 100%; border-collapse: collapse; border: 0px solid transparent; margin-bottom: 26pt; font-family: ${FONT_STACK}; font-size: 12pt; font-weight: normal; line-height: 1.5;">
  <tr>
    <td style="${noBorderCell} width: 72%; padding: 3pt 0;"><strong>SIGNED, SEALED AND DELIVERED BY</strong></td>
    <td style="${noBorderCell} width: 28%; padding: 3pt 0;">)</td>
  </tr>
  <tr>
    <td style="${noBorderCell} padding: 3pt 0;">The within named ‘<strong>the ${transfereeUpper}</strong>’</td>
    <td style="${noBorderCell} padding: 3pt 0;">)</td>
  </tr>
  ${buildRishiSigRows(purchaserFmt.namesArray)}
  <tr>
    <td style="${noBorderCell} padding: 3pt 0;">in the presence of</td>
    <td style="${noBorderCell} padding: 3pt 0;">)</td>
  </tr>
  <tr>
    <td style="${noBorderCell} padding: 3pt 0;"><strong>1. MR/MS. ………………………………………………</strong></td>
    <td style="${noBorderCell} padding: 3pt 0;">)</td>
  </tr>
  <tr>
    <td style="${noBorderCell} padding: 3pt 0;"><strong>2. MR/MS. ………………………………………………</strong></td>
    <td style="${noBorderCell} padding: 3pt 0;">)</td>
  </tr>
</table>

<div style="page-break-before: always;"></div>

<p style="font-family: ${FONT_STACK}; text-align: center; font-size: 16pt; font-weight: bold; letter-spacing: 5px; text-decoration: underline; margin: 0 0 14pt 0;">
  R E C E I P T
</p>

<p style="font-family: ${FONT_STACK}; font-size: 12pt; font-weight: normal; text-align: justify; line-height: 1.5; margin: 0 0 10pt 0;">
  RECEIVED the sum of <strong>${rishiPartPaidText}</strong> as part payment from ${purchaserFmt.numberedNamesBlock}, the ${transfereeUpper}, towards the total consideration of <strong>${considerationText}</strong>, for <strong>${fullPropertyAddress}</strong>, to be paid to the ${transferorUpper} under this Agreement.
</p>

<p style="font-family: ${FONT_STACK}; font-size: 12pt; font-weight: bold; text-align: left; text-decoration: underline; line-height: 1.4; margin: 0 0 5pt 0;">
  DETAILS OF THE PAYMENT:
</p>

<table style="width: 100%; border-collapse: collapse; margin-bottom: 10pt; font-family: ${FONT_STACK}; font-size: 11.5pt; line-height: 1.25;">
  <thead>
    <tr>
      <th style="border: 1px solid #000; padding: 2pt 5pt; text-align: left; text-decoration: underline; font-weight: bold; width: 6%;">#.</th>
      <th style="border: 1px solid #000; padding: 2pt 5pt; text-align: left; text-decoration: underline; font-weight: bold; width: 25%;">Bank/Cash</th>
      <th style="border: 1px solid #000; padding: 2pt 5pt; text-align: left; text-decoration: underline; font-weight: bold; width: 16%;">Branch</th>
      <th style="border: 1px solid #000; padding: 2pt 5pt; text-align: left; text-decoration: underline; font-weight: bold; width: 16%;">Chq.No</th>
      <th style="border: 1px solid #000; padding: 2pt 5pt; text-align: left; text-decoration: underline; font-weight: bold; width: 14%;">Dated</th>
      <th style="border: 1px solid #000; padding: 2pt 5pt; text-align: right; text-decoration: underline; font-weight: bold; width: 23%;">Amount (in Rs.)</th>
    </tr>
  </thead>
  <tbody>
    ${rishiPaymentTableRows}
    <tr>
      <td colspan="5" style="border: 1px solid #000; padding: 2pt 5pt; text-align: center;"><strong>TOTAL</strong></td>
      <td style="border: 1px solid #000; padding: 2pt 5pt; text-align: right;">${rishiTableTotalCell}</td>
    </tr>
  </tbody>
</table>

<p style="font-family: ${FONT_STACK}; font-size: 12pt; font-weight: bold; text-align: right; line-height: 1.35; margin: 0 0 6pt 0;">
  ${sellerSayReceived}.<br/>
  ${totalPaymentsPaidNum > 0 ? formatNumericOnly(totalPaymentsPaidNum) : "Rs. ……………../-"}
</p>

${rishiReceiptSellerSignatures}

<div style="margin-top: 14pt;">
  <p style="font-family: ${FONT_STACK}; font-size: 12pt; font-weight: normal; text-align: left; line-height: 1.4; margin: 0 0 6pt 0;">WITNESSES:</p>
  <table style="width: 100%; border-collapse: collapse; border: 0px solid transparent; font-family: ${FONT_STACK}; font-size: 12pt; font-weight: normal; line-height: 1.4;">
    <tr>
      <td style="${noBorderCell} width: 65%; padding: 2pt 0;"><strong>1. MR./MS. …………………………………………</strong></td>
      <td style="${noBorderCell} width: 35%; padding: 2pt 0;"><strong>Sign.</strong></td>
    </tr>
    <tr>
      <td style="${noBorderCell} padding: 2pt 0 10pt 14pt;"><strong>………………………………………………</strong></td>
      <td style="${noBorderCell}"></td>
    </tr>
    <tr>
      <td style="${noBorderCell} padding: 2pt 0;"><strong>2. MR./MS. …………………………………………</strong></td>
      <td style="${noBorderCell} padding: 2pt 0;"><strong>Sign.</strong></td>
    </tr>
    <tr>
      <td style="${noBorderCell} padding: 2pt 0 0 14pt;"><strong>………………………………………………</strong></td>
      <td style="${noBorderCell}"></td>
    </tr>
  </table>
</div>

</div>
`;
}

export function buildRishiVohraPreviewDocument(data = {}, rawHistory = "") {
  const html = buildRishiVohraAgreementHtml(data, rawHistory);
  return {
    id: "rishi-vohra-agreement",
    title: "Agreement for Sale (Rishi Vohra)",
    html,
    content: html,
  };
}
