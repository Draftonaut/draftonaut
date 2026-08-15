// Helper to convert numbers to Indian Currency Words
export const numberToWords = (num) => {
  if (!num || isNaN(num)) return "";
  const a = [
    "",
    "ONE ",
    "TWO ",
    "THREE ",
    "FOUR ",
    "FIVE ",
    "SIX ",
    "SEVEN ",
    "EIGHT ",
    "NINE ",
    "TEN ",
    "ELEVEN ",
    "TWELVE ",
    "THIRTEEN ",
    "FOURTEEN ",
    "FIFTEEN ",
    "SIXTEEN ",
    "SEVENTEEN ",
    "EIGHTEEN ",
    "NINETEEN ",
  ];
  const b = [
    "",
    "",
    "TWENTY",
    "THIRTY",
    "FORTY",
    "FIFTY",
    "SIXTY",
    "SEVENTY",
    "EIGHTY",
    "NINETY",
  ];

  let n = ("000000000" + parseInt(num, 10).toString())
    .substr(-9)
    .match(/^(\d{2})(\d{2})(\d{2})(\d{1})(\d{2})$/);
  if (!n) return "";
  let str = "";
  str +=
    n[1] != 0
      ? (a[Number(n[1])] || b[n[1][0]] + " " + a[n[1][1]]) + "CRORE "
      : "";
  str +=
    n[2] != 0
      ? (a[Number(n[2])] || b[n[2][0]] + " " + a[n[2][1]]) + "LAKH "
      : "";
  str +=
    n[3] != 0
      ? (a[Number(n[3])] || b[n[3][0]] + " " + a[n[3][1]]) + "THOUSAND "
      : "";
  str +=
    n[4] != 0
      ? (a[Number(n[4])] || b[n[4][0]] + " " + a[n[4][1]]) + "HUNDRED "
      : "";
  str +=
    n[5] != 0
      ? (str != "" ? "AND " : "") +
        (a[Number(n[5])] || b[n[5][0]] + " " + a[n[5][1]])
      : "";
  return str.trim() + " ONLY";
};

// Date Formatter
export const formatLegalDate = (dateString) => {
  if (!dateString)
    return {
      day: "___",
      monthName: "_____",
      yearNum: "____",
      formatted: "________",
    };
  const [year, month, day] = dateString.split("-");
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
  return {
    day: `${dayNum}${getOrdinalSuffix(dayNum)}`,
    monthName,
    yearNum,
    formatted: `${day.padStart(2, "0")}.${month.padStart(2, "0")}.${yearNum}`,
  };
};

export const reconveyanceTemplate = (data) => {
  const {
    execution,
    mortgagee,
    mortgagors,
    mortgagorsAddress,
    loan,
    property,
    originalDeed,
  } = data;

  // GRAMMAR & JOINING HELPER
  const joinWithAmpersand = (items) => {
    if (!items || items.length === 0) return "";
    if (items.length === 1) return items[0];
    if (items.length === 2) return items.join(" & ");
    return items.slice(0, -1).join(", ") + " & " + items[items.length - 1];
  };

  const getAdultText = (count) => {
    if (count === 1) return "an adult";
    if (count === 2) return "both adults";
    return "all adults";
  };

  const getInhabitantText = (count) => {
    return count > 1 ? "Indian inhabitants" : "Indian inhabitant";
  };

  // Mortgagors Logic
  const mCount = mortgagors ? mortgagors.length : 0;
  const isPluralMortgagor = mCount > 1;
  const adultText = getAdultText(mCount);
  const inhabitantText = getInhabitantText(mCount);
  const pronounPossessive = isPluralMortgagor ? "their" : "his/her";
  const pronounHasHave = isPluralMortgagor ? "have" : "has";

  let mortgagorsFormatted = "";
  let mortgagorsSignatures = "";
  let mortgagorsNamesOnly = "";

  if (mCount > 0) {
    const formattedList = mortgagors.map((m, idx) => {
      const prefix = isPluralMortgagor ? `${idx + 1}) ` : "";
      const panText =
        m.panCard && m.panCard.trim() !== ""
          ? `, having PAN No. <strong>${m.panCard.toUpperCase()}</strong>`
          : "";
      return `${prefix}<strong>${m.title} ${m.fullName}</strong>, aged about <strong>${m.age}</strong> years${panText}`;
    });
    mortgagorsFormatted = joinWithAmpersand(formattedList);

    mortgagorsNamesOnly = joinWithAmpersand(
      mortgagors.map((m, idx) => {
        const prefix = isPluralMortgagor ? `${idx + 1}) ` : "";
        return `${prefix}<strong>${m.title} ${m.fullName}</strong>`;
      }),
    );

    mortgagorsSignatures = mortgagors
      .map(
        (m) => `
        <p align="left" style="font-family: Cambria, serif; font-size: 12pt; text-align: left; line-height: 1.5; font-weight: bold; margin: 0; padding: 0; margin-bottom: 5pt;">${m.title} ${m.fullName}</p>
      `,
      )
      .join("");
  }

  // Formatting
  const execDate = formatLegalDate(execution.date);
  const repaymentDate = formatLegalDate(loan.repaymentDate);
  const deedDate = formatLegalDate(originalDeed.date);

  const loanFormatted = Number(loan.amount || 0).toLocaleString("en-IN");
  const loanInWords = numberToWords(loan.amount);

  // Common Styles
  const pStyle =
    "font-family: Cambria, serif; font-size: 12pt; text-align: justify; line-height: 1.5; margin-bottom: 12pt; color: #000000;";
  const pStyleLeft =
    "font-family: Cambria, serif; font-size: 12pt; text-align: left; line-height: 1.5; margin: 0; padding: 0; color: #000000;";
  const centerStyle =
    "font-family: Cambria, serif; font-size: 12pt; text-align: center; margin-bottom: 12pt; color: #000000;";
  const titleStyle =
    "font-family: Cambria, serif; font-size: 14pt; text-align: center; margin-bottom: 20pt; color: #000000;";
  const liStyle = "text-align: justify; margin-bottom: 12pt; line-height: 1.5;";

  return `
    <p align="center" style="${titleStyle}"><strong><u>RE-CONVEYANCE DEED</u></strong></p>
    
    <p align="justify" style="${pStyle}">
        This Re-Conveyance Deed is made at <strong>${execution.place}</strong>, on this <strong>${execDate.day}</strong> day of <strong>${execDate.monthName}, ${execDate.yearNum}</strong>.
    </p>

    <p align="center" style="${centerStyle}"><strong>BETWEEN</strong></p>

    <p align="justify" style="${pStyle}">
        <strong>${mortgagee.name}</strong>, Branch <strong>${mortgagee.branch}</strong>, ${mortgagee.entityDetails}, having its Administrative Office at <strong>${mortgagee.adminAddress}</strong>, (hereinafter referred to as "the Mortgagee" and <strong>"THE PARTY OF THE FIRST PART"</strong>, which expression shall, unless repugnant to the context or meaning thereof, mean and include its successors, administrators, assigns, representatives and office bearers for the time being).
    </p>

    <p align="center" style="${centerStyle}"><strong>AND</strong></p>

    <p align="justify" style="${pStyle}">
        ${mortgagorsFormatted}, ${adultText}, ${inhabitantText}, residing at <strong>${mortgagorsAddress}</strong>, (hereinafter referred to as the "Mortgagors"); The Mortgagors are hereinafter collectively referred to as <strong>"THE PARTY OF THE SECOND PART"</strong> (which expression shall, unless repugnant to the context or meaning thereof, mean and include ${pronounPossessive} heirs, executors, administrators and assigns).
    </p>

    <p align="justify" style="${pStyle}">
        <strong>WHEREAS</strong> The Party of the First Part is a ${mortgagee.entityDetails} engaged in providing financial assistance to its members.
    </p>

    <p align="justify" style="${pStyle}">
        The Mortgagors approached the Party of the First Part for grant of a Property Mortgage Loan of <strong>Rs. ${loanFormatted}/- (Rupees ${loanInWords})</strong> for personal purposes.
    </p>

    <p align="justify" style="${pStyle}">
        The Mortgagors offered as security ${pronounPossessive} property bearing: <strong>${property.address}</strong> (hereinafter called the "said Apartment").
    </p>

    <p align="justify" style="${pStyle}">
        Pursuant thereto, the Mortgagors executed a Registered Mortgage Deed in favour of the Party of the First Part, which was duly registered before the Sub-Registrar of Assurances under <strong>Document No. ${originalDeed.docNo}</strong> dated <strong>${deedDate.formatted}</strong>, thereby creating a valid mortgage over the said property as security for repayment of the said loan.
    </p>

    <p align="justify" style="${pStyle}">
        The Mortgagors ${pronounHasHave} now fully repaid the entire loan amount of <strong>Rs. ${loanFormatted}/- (Rupees ${loanInWords})</strong> along with all interest and dues on <strong>${repaymentDate.formatted}</strong>.
    </p>

    <p align="justify" style="${pStyle}">
        The Party of the First Part, being satisfied with full repayment, has agreed to release and re-convey its mortgage rights, title and interest in the said property in favour of the Party of the Second Part.
    </p>

    <p align="justify" style="${pStyle}">
        <strong><u>NOW THIS DEED WITNESSETH AS FOLLOWS:</u></strong>
    </p>

    <ol style="font-family: Cambria, serif; font-size: 12pt; color: #000000; padding-left: 24pt; margin-bottom: 12pt;">
        <li style="${liStyle}">
            <strong>Re-Conveyance:</strong> The Party of the First Part hereby grants, releases, re-conveys and relinquishes unto the Party of the Second Part all its mortgage rights, title, interest, claim and demand whatsoever in respect of the property more particularly described in the Schedule hereunder, which mortgage was created under the Registered Mortgage Deed bearing Document No. <strong>${originalDeed.docNo}</strong> dated <strong>${deedDate.formatted}</strong>, so that the said property shall henceforth vest absolutely in the Party of the Second Part free from the said mortgage.
        </li>
        <li style="${liStyle}">
            <strong>Release of Charge:</strong> The Party of the First Part hereby certifies and declares that the mortgage created under the aforesaid Registered Mortgage Deed stands fully satisfied and discharged and that no amount whatsoever remains due and payable by the Party of the Second Part.
        </li>
        <li style="${liStyle}">
            <strong>Absolute Ownership:</strong> The Party of the First Part confirms that the said property shall hereafter remain the sole and absolute property of the Party of the Second Part, free from the mortgage, charge and lien created in favour of the Party of the First Part, and the Party of the Second Part shall be fully entitled to use, occupy, transfer, sell or otherwise deal with the same.
        </li>
    </ol>

    <p align="center" style="${centerStyle}"><strong><u>SCHEDULE OF PROPERTY</u></strong></p>

    <p align="justify" style="${pStyle}">
        All that piece and parcel of property being: <strong>${property.address}</strong> (hereinafter called the said "Apartment") owned by ${mortgagorsNamesOnly}, together with all rights, easements and appurtenances attached thereto.
    </p>

    <p align="justify" style="${pStyle}">
        IN WITNESS WHEREOF The parties hereto have signed this Deed on the day and year first hereinabove written.
    </p>

    <br>

    <table width="100%" style="font-family: Cambria, serif; font-size: 12pt; color: #000000; border: none; border-collapse: collapse; margin-bottom: 40pt;">
        <tr>
            <td width="50%" align="left" valign="top">
                <p align="left" style="${pStyleLeft} margin-bottom: 5pt;">SIGNED AND DELIVERED BY</p>
                <p align="left" style="${pStyleLeft} margin-bottom: 5pt;">THE PARTY OF THE FIRST PART</p>
                <p align="left" style="${pStyleLeft} font-weight: bold; margin-bottom: 5pt;">${mortgagee.name}</p>
                <p align="left" style="${pStyleLeft} margin-bottom: 5pt;">Branch – ${mortgagee.branch}</p>
                <p align="left" style="${pStyleLeft} margin-bottom: 5pt;">Through its Authorized Signatory</p>
                <p align="left" style="${pStyleLeft} font-weight: bold; margin-bottom: 5pt;">${mortgagee.signatoryName}</p>
                <p align="left" style="${pStyleLeft} margin-bottom: 15pt;">(${mortgagee.signatoryDesignation})</p>
                <p align="left" style="${pStyleLeft} margin-bottom: 15pt;">In presence of:</p>
                <p align="left" style="${pStyleLeft} margin-bottom: 30pt;">1. _________________________</p>
                <p align="left" style="${pStyleLeft} margin-bottom: 30pt;">2. _________________________</p>
            </td>
            <td width="50%" align="left" valign="top">
                <p align="left" style="${pStyleLeft} margin-bottom: 10pt;">SIGNED AND DELIVERED BY</p>
                <p align="left" style="${pStyleLeft} margin-bottom: 10pt;">THE MORTGAGORS</p>
                ${mortgagorsSignatures}
                <br>
                <p align="left" style="${pStyleLeft} margin-bottom: 15pt;">In presence of:</p>
                <p align="left" style="${pStyleLeft} margin-bottom: 30pt;">1. _________________________</p>
                <p align="left" style="${pStyleLeft} margin-bottom: 30pt;">2. _________________________</p>
            </td>
        </tr>
    </table>
  `;
};
