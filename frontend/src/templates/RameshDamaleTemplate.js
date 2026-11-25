// src/templates/RameshDamaleTemplate.js

const buildRameshDamaleParts = (data = {}) => {
  // =========================================================
  // 1. TYPOGRAPHY & SPACING (Calibri 13pt | Headings 20pt | 1.5 Line Spacing)
  // =========================================================
  const FONT = "'Calibri', sans-serif";
  const LINE_HEIGHT = "150%";

  // Works reliably in Browser Print, TinyMCE, and MS Word (.docx) without creating a box
  const PAGE_BREAK = `<p style="page-break-before: always; break-before: page; mso-break-type: page-break; margin: 0; padding: 0; font-size: 1pt; line-height: 1pt;">&nbsp;</p>`;

  const styles = {
    heading: `font-family: ${FONT}; font-size: 20pt; font-weight: bold; line-height: ${LINE_HEIGHT}; text-align: center; margin: 0 0 6pt 0; color: #000; page-break-after: avoid; break-after: avoid;`,
    headingUnderlined: `font-family: ${FONT}; font-size: 20pt; font-weight: bold; line-height: ${LINE_HEIGHT}; text-align: center; text-decoration: underline; margin: 0 0 16pt 0; color: #000; page-break-after: avoid; break-after: avoid;`,
    subHeading: `font-family: ${FONT}; font-size: 13pt; font-weight: bold; line-height: ${LINE_HEIGHT}; text-align: center; margin: 0 0 12pt 0; color: #000; page-break-after: avoid; break-after: avoid;`,
    p: `font-family: ${FONT}; font-size: 13pt; line-height: ${LINE_HEIGHT}; text-align: justify; margin: 0 0 10pt 0; color: #000;`,
    pIndent: `font-family: ${FONT}; font-size: 13pt; line-height: ${LINE_HEIGHT}; text-align: justify; text-indent: 36pt; margin: 0 0 10pt 0; color: #000;`,
    pLeft: `font-family: ${FONT}; font-size: 13pt; line-height: ${LINE_HEIGHT}; text-align: left; margin: 0 0 10pt 0; color: #000;`,
    pRight: `font-family: ${FONT}; font-size: 13pt; line-height: ${LINE_HEIGHT}; text-align: right; margin: 0 0 6pt 0; color: #000;`,
    sigTable: `border: none; border-collapse: collapse; width: 100%; page-break-inside: avoid; break-inside: avoid;`,
    tableCell: `font-family: ${FONT}; font-size: 13pt; line-height: ${LINE_HEIGHT}; border: none; color: #000;`,
  };

  // =========================================================
  // 2. HELPERS: CLEAN AGE & BUILD MULTI-PARTY LISTS
  // =========================================================
  const cleanAge = (rawAge) => {
    if (rawAge === undefined || rawAge === null || rawAge === "") return "____";
    const cleaned = rawAge
      .toString()
      .replace(/\s*(years?|yrs?\.?)\s*/gi, "")
      .trim();
    return cleaned || "____";
  };

  const splitNamesString = (str) => {
    if (!str || typeof str !== "string") return [];
    return str
      .split(/\n|,|\band\b|&/i)
      .map((n) => n.trim())
      .filter(Boolean);
  };

  const buildPartyList = (partyArray, namesString, roleLabel) => {
    const splitNames = splitNamesString(namesString);

    if (Array.isArray(partyArray) && partyArray.length > 0) {
      return partyArray.map((p, idx) => {
        if (typeof p === "string") {
          return {
            name: p.trim() || `(${roleLabel} ${idx + 1} FULL NAME)`,
            pan: "",
            age: "____",
          };
        }
        const rawName = (
          p?.name ||
          p?.fullName ||
          p?.sellerName ||
          p?.purchaserName ||
          splitNames[idx] ||
          ""
        ).trim();
        const titlePrefix = p?.title ? `${p.title.trim()} ` : "";
        const finalName =
          `${titlePrefix}${rawName}`.trim() ||
          `(${roleLabel} ${idx + 1} FULL NAME)`;

        return {
          name: finalName,
          pan: (p?.pan || p?.panNo || p?.panCard || "").trim().toUpperCase(),
          age: cleanAge(p?.age),
        };
      });
    }

    if (splitNames.length > 0) {
      return splitNames.map((name) => ({
        name,
        pan: "",
        age: "____",
      }));
    }

    return [{ name: `(${roleLabel} FULL NAME)`, pan: "", age: "____" }];
  };

  const sellerList = buildPartyList(
    data.sellers,
    data.sellerNames ||
      [data.seller1Name, data.seller2Name].filter(Boolean).join(" & "),
    "SELLER",
  );

  const purchaserList = buildPartyList(
    data.purchasers,
    data.purchaserNames ||
      [data.purchaserName, data.purchaser2Name].filter(Boolean).join(" & "),
    "PURCHASER",
  );

  // =========================================================
  // 3. DYNAMIC PROPERTY TYPE & SOCIETY NAME
  // =========================================================
  const pTypeTitle = data.propertyTypeTitle || "Flat";
  const pTypeLower = data.propertyType || "flat";
  const pTypeUpper = pTypeTitle.toUpperCase();

  const safeSocietyName = (
    data.societyName || "__________________________"
  ).toUpperCase();

  // =========================================================
  // 4. SINGULAR / PLURAL GRAMMAR ENGINE
  // =========================================================
  const isMultiSeller = sellerList.length > 1;
  const sLabel = isMultiSeller ? "Sellers" : "Seller";
  const sTransferor = isMultiSeller ? "Transferors" : "Transferor";
  const sMember = isMultiSeller ? "members" : "member";
  const sOwner = isMultiSeller ? "owners" : "owner";
  const sProSubj = isMultiSeller ? "We" : "I";
  const sProSubjMid = isMultiSeller ? "we" : "I";
  const sProObj = isMultiSeller ? "us" : "me";
  const sProPoss = isMultiSeller ? "our" : "my";
  const sAmAre = isMultiSeller ? "are" : "am";
  const sAdult = isMultiSeller
    ? sellerList.length === 2
      ? "both are adults"
      : "all are adults"
    : "an adult";
  const sInhabitant = isMultiSeller
    ? "Indian Inhabitants"
    : "Indian Inhabitant";
  const sHisTheir = isMultiSeller ? "their" : "his/her";
  const sPropose = isMultiSeller ? "propose" : "proposes";
  const sBeingIndividual = isMultiSeller
    ? "being individuals"
    : "being an individual";

  const isMultiPurchaser = purchaserList.length > 1;
  const pLabel = isMultiPurchaser ? "Purchasers" : "Purchaser";
  const pTransferee = isMultiPurchaser ? "Transferees" : "Transferee";
  const pMember = isMultiPurchaser ? "members" : "member";
  const pMemberLabel = isMultiPurchaser ? "members" : "a member";
  const pProSubj = isMultiPurchaser ? "We" : "I";
  const pProSubjMid = isMultiPurchaser ? "we" : "I";
  const pProObj = isMultiPurchaser ? "us" : "me";
  const pProPoss = isMultiPurchaser ? "our" : "my";
  const pAmAre = isMultiPurchaser ? "are" : "am";
  const pAdult = isMultiPurchaser
    ? purchaserList.length === 2
      ? "both are adults"
      : "all are adults"
    : "an adult";
  const pInhabitant = isMultiPurchaser
    ? "Indian Inhabitants"
    : "Indian Inhabitant";
  const pBeingIndividual = isMultiPurchaser
    ? "being individuals"
    : "being an individual";
  const pNameIsAre = isMultiPurchaser
    ? "names and address are"
    : "name and address is";

  const capitalize = (str) => str.charAt(0).toUpperCase() + str.slice(1);

  // =========================================================
  // 5. PARTY FORMATTING & FREELY EDITABLE STACKED SIGNATURES
  // =========================================================
  const formatPartyDetails = (list) => {
    return list
      .map(
        (p) =>
          `<strong>${p.name.toUpperCase()}</strong> (PAN NO. ${p.pan || "____________"}), aged ${p.age} years`,
      )
      .join(" &amp; ");
  };

  const formatInlineNames = (list) => {
    if (list.length === 1) {
      return `<strong>${list[0].name.toUpperCase()}</strong>`;
    }
    return list
      .map((p, i) => `${i + 1}. <strong>${p.name.toUpperCase()}</strong>`)
      .join(" &amp; ");
  };

  const sellerDetailsInline = formatPartyDetails(sellerList);
  const purchaserDetailsInline = formatPartyDetails(purchaserList);
  const sellerNamesInline = formatInlineNames(sellerList);
  const purchaserNamesInline = formatInlineNames(purchaserList);

  const renderStackedSignatures = (list, role = "") => {
    return list
      .map(
        (p) =>
          `<br/><br/><br/><strong>${p.name.toUpperCase()}</strong>${role ? `<br/>${role}` : ""}`,
      )
      .join("");
  };

  // =========================================================
  // 6. INDIAN CURRENCY FORMATTER
  // =========================================================
  const formatIndianCurrency = (amount) => {
    if (!amount || isNaN(amount)) return "Rs. _____________________/-";

    const num = parseInt(amount, 10);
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
      let nArray = ("000000000" + n)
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
          ? (str != "" ? "and " : "") +
            (a[Number(nArray[5])] || b[nArray[5][0]] + " " + a[nArray[5][1]])
          : "";
      return str.trim();
    };

    return `Rs. ${formatString}/- (Rupees ${inWords(num)} Only)`;
  };

  const considerationText = formatIndianCurrency(
    data.totalConsideration || data.considerationRs,
  );

  // =========================================================
  // 7. AUTO-FILL DATES, PLACE & PROPERTY DETAILS
  // =========================================================
  const execDate = data.executionDateFormatted || "_________________";
  const place = data.placeOfExecution || "_________________";

  const fullPropertyAddress =
    data.propertyAddress ||
    (data.flatNo
      ? `${pTypeTitle} No. ${data.flatNo}, on ${data.floor || data.floorNo || "____"} Floor, in "${data.wing || "____"}" Wing, in the Society known as ${(data.societyName || "__________________").toUpperCase()}, standing on Plot No. ${data.plotNo || "____"}, situated at Sector - ${data.sector || "____"}, ${data.node || "________"}, ${data.city || "________"} - ${data.pinCode || "______"}, Taluka and Dist. ${data.district || "________"}, admeasuring about ${data.areaSqFt || "____"} Sq. Fts. Carpet area`
      : "_____________________________");

  const buildingAddress =
    data.buildingAddress ||
    (data.plotNo
      ? `Plot No. ${data.plotNo}, Sector - ${data.sector || "____"}, ${data.node || "________"}, ${data.city || "________"} - ${data.pinCode || "______"}`
      : data.propertyAddress || "_____________________");

  const sellerAddress = data.sellerAddress || "______________________________";
  const purchaserAddress =
    data.purchaserAddress || "______________________________";
  const shareCertNo =
    data.shareCertificateNumber || data.shareCertNo || "________";
  const shareFrom =
    data.shareDistinctiveFrom || data.distinctiveFrom || "________";
  const shareTo = data.shareDistinctiveTo || data.distinctiveTo || "________";
  const memberRegNo = data.memberRegNo || "____________";

  // Flat, box-free, A4 ready-to-print wrapper
  const wrapDocument = (innerHTML) => `
    <style>
      @page {
        size: A4 portrait;
        margin: 20mm 22mm;
      }
      p, td, th {
        font-family: 'Calibri', sans-serif;
        font-size: 13pt;
        line-height: 150%;
        color: #000;
      }
      p {
        orphans: 3;
        widows: 3;
      }
      @media print {
        body {
          margin: 0;
          padding: 0;
          background: #fff;
        }
      }
    </style>
    ${innerHTML}
  `;

  // =========================================================
  // 8. INDIVIDUAL FORMS (100% FLAT <p> STRUCTURE - NO BOXES)
  // =========================================================
  const form4 = `
    <p style="${styles.heading}">FORM NO. 4<br/>COMMON</p>
    <p style="${styles.subHeading}">
      (UNDER BYE LAW NO. 17 (b) and 19 (A) (iv))<br/>
      The Form of Undertaking to be furnished by the Prospective ${capitalize(pMember)} to use the ${pTypeLower} for the purpose for which it is allotted<br/>
      -2-
    </p>

    <p style="${styles.p} margin-top: 20pt;">
      ${pProSubj}, ${purchaserDetailsInline}, ${pAdult}, ${pInhabitant}, residing at ${purchaserAddress}, intending ${pMember} of <strong>${safeSocietyName}</strong>, at <strong>${fullPropertyAddress}</strong> hereby give the undertaking that ${pProSubjMid} will use the ${pTypeLower} proposed to be acquired by ${pProObj} on cessation of membership of the earlier ${sMember} under the bye-law of the society for the purpose mentioned in the letter, which will be issued under bye-law No. 76 (a) of the bye-law of the society registered.
    </p>
    <p style="${styles.p} margin-bottom: 36pt;">
      ${pProSubj} further give the undertaking that no change of user will be made by ${pProObj} without the previous permission, in writing of the committee of the society.
    </p>

    <table width="100%" border="0" cellpadding="0" cellspacing="0" style="${styles.sigTable}">
      <tr>
        <td width="50%" align="left" valign="bottom" style="${styles.tableCell} text-align: left;">
          Place : <strong>${place}</strong><br/><br/>
          Date : <strong>${execDate}</strong>
        </td>
        <td width="50%" align="center" valign="bottom" style="${styles.tableCell} text-align: center;">
          Signature:
          ${renderStackedSignatures(purchaserList)}
        </td>
      </tr>
    </table>
  `;

  const form25 = `
    <p style="${styles.heading}">COMMON<br/>FORM NO. 25</p>
    <p style="${styles.subHeading}">
      [Under the Bye-law No. 38 (e) (xi)]<br/>
      A Form of Declaration for not holding immoveable Property in any Urban Agglomeration, specified under the Urban Land (Ceiling and Regulation) Act, 1976, exceeding 500 Sq. Mtrs.,<br/>
      -2-
    </p>

    <p style="${styles.p} margin-top: 20pt; margin-bottom: 36pt;">
      ${sProSubj}, ${sellerDetailsInline}, ${sAdult}, ${sInhabitant}, having address at ${sellerAddress}, ${sOwner} of <strong>${fullPropertyAddress}</strong>, intending to transfer it to ${purchaserDetailsInline}, ${pAdult}, ${pInhabitant}, residing at ${purchaserAddress}, hereby declare that ${sProSubjMid} do not hold any vacant land or land with a building thereon, anywhere, in any urban agglomeration, mentioned in the Urban Land (Ceiling and Regulation) Act, 1976, the area of which exceeds 500 Sq. Mtrs.
    </p>

    <table width="100%" border="0" cellpadding="0" cellspacing="0" style="${styles.sigTable}">
      <tr>
        <td width="50%" align="left" valign="bottom" style="${styles.tableCell} text-align: left;">
          Place : <strong>${place}</strong><br/><br/>
          Date : <strong>${execDate}</strong>
        </td>
        <td width="50%" align="center" valign="bottom" style="${styles.tableCell} text-align: center;">
          Signature:
          ${renderStackedSignatures(sellerList)}
        </td>
      </tr>
    </table>
  `;

  const form21 = `
    <p style="${styles.pRight} font-weight: bold;">FORM NO. 21</p>
    <p style="${styles.heading}">COMMON</p>
    <p style="${styles.subHeading}">
      [Under Bye–Law No.38 (e) (i)]<br/>
      Form of Application for transfer of shares and interest in the<br/>
      Capital / Property of the society by the ${sTransferor}<br/>
      (${sBeingIndividual})
    </p>

    <p style="${styles.pLeft} margin-top: 16pt;">
      To,<br/>
      The Chairman/Secretary<br/>
      <strong>${safeSocietyName}</strong>,<br/>
      ${buildingAddress}
    </p>

    <p style="${styles.pLeft}">Dear Sir,</p>

    <p style="${styles.p}">
      ${sProSubj}, ${sellerDetailsInline}, ${sAdult}, ${sInhabitant}, having address at ${sellerAddress}, ${sMember} of <strong>${safeSocietyName}</strong>, and holding the Share Certificate No. <strong>${shareCertNo}</strong>, Member’s Regn. No. <strong>${memberRegNo}</strong>, bearing distinctive numbers from <strong>${shareFrom}</strong> to <strong>${shareTo}</strong> (both inclusive) and the <strong>${fullPropertyAddress}</strong>. In the building of the society, numbered/known as <strong>${safeSocietyName}</strong>.
    </p>

    <p style="${styles.p}">
      ${sProSubj} have given you notice of ${sProPoss} intention to transfer the said shares and ${sProPoss} interest on the capital / property of the society on <strong>${execDate}</strong> as required under Rules (24) (1) (b) of the Maharashtra Co-operative Housing Societies Rules, 1961, along with the consent of the proposed ${pTransferee.toLowerCase()}, ${purchaserNamesInline}.
    </p>

    <p style="${styles.p}">
      ${sProSubj} enclose herewith the application in the prescribed form for membership of the said society by the said proposed ${pTransferee.toLowerCase()}.
    </p>

    <p style="${styles.p}">
      ${sProSubj} remit herewith the transfer fee of Rs.500/- (Rs. Five Hundred Only). ${sProSubj} also remit herewith the amount of the premium of Rs. ________________/- (RUPEES ____________________ Only) as provided under bye-laws No.38 (e) (ix) of the bye-laws of the society.
    </p>

    <p style="${styles.p}">
      ${sProSubj} state that the said shares and the interest in the capital / property of the said society have been held by ${sProObj} for the period of not less than a year.
    </p>

    <p style="${styles.p}">
      ${sProSubj} further state that the liabilities due to the said society by ${sProObj}, as on the date of this application, have been fully paid by ${sProObj}. ${sProSubj} also undertake to pay the liabilities which may become due till the transfer application is approved by the society.
    </p>

    <p style="${styles.p}">
      ${sProSubj} hereby undertake to discharge any liabilities to the said society, which related to the period of ${sProPoss} membership with the said society and have become payable by ${sProObj} after cessation of ${sProPoss} membership of the said society due to any demand made by the local authority, Government or by any account, after cessation of ${sProPoss} membership.
    </p>

    <p style="${styles.p}">
      ${sProSubj} propose to transfer the said shares and ${sProPoss} interest in the capital / property of the said society on the following grounds.<br/>
      ________________________________________________________________<br/>
      ________________________________________________________________<br/>
      ________________________________________________________________<br/>
      ________________________________________________________________
    </p>

    <p style="${styles.p}">
      ${sProSubj}, furnish herewith the declaration in the prescribed form, on One Hundred rupees stamp paper, about non-holding of any vacant land or land with a building, in any urban agglomeration, specified under the Urban Land (Ceiling and Regulation) Act, 1976, the area of which exceeds 500 sq. mtrs.
    </p>

    <p style="${styles.p}">
      ${sProSubj}, also furnish herewith, the undertaking in the prescribed form, on One Hundred rupees stamp paper, about the registration of the transfer, as required under section 269 AB of the Income Tax Act.
    </p>

    <p style="${styles.p} margin-bottom: 24pt;">${sProSubj}, request you to approve the proposed transfer and inform ${sProObj} accordingly.</p>

    <table width="100%" border="0" cellpadding="0" cellspacing="0" style="${styles.sigTable}">
      <tr>
        <td width="50%" align="left" valign="bottom" style="${styles.tableCell} text-align: left;">
          Place : <strong>${place}</strong><br/><br/>
          Date : <strong>${execDate}</strong>
        </td>
        <td width="50%" align="center" valign="bottom" style="${styles.tableCell} text-align: center;">
          Yours Faithfully
          ${renderStackedSignatures(sellerList, `Signature of the ${sTransferor}`)}
        </td>
      </tr>
    </table>
  `;

  const form23 = `
    <p style="${styles.pRight} font-weight: bold;">FORM NO. 23</p>
    <p style="${styles.heading}">COMMON</p>
    <p style="${styles.subHeading}">
      [Under the Bye-law No.38 (e) (ii)]<br/>
      Form of application for membership of the society by the Proposed ${pTransferee}<br/>
      (${pBeingIndividual})
    </p>

    <p style="${styles.pLeft} margin-top: 16pt;">
      To,<br/>
      The Chairman/Secretary,<br/>
      <strong>${safeSocietyName}</strong>,<br/>
      ${buildingAddress}
    </p>

    <p style="${styles.pLeft}">Dear Sir,</p>

    <p style="${styles.p}">
      ${pProSubj}, ${purchaserDetailsInline}, ${pAdult}, ${pInhabitant}, residing at ${purchaserAddress}, intending ${pMember} of <strong>${safeSocietyName}</strong>, by transfer of the Share Certificate No. <strong>${shareCertNo}</strong>, Member’s Regn. No. <strong>${memberRegNo}</strong>, bearing distinctive numbers from <strong>${shareFrom}</strong> to <strong>${shareTo}</strong> (both inclusive) held by ${sellerNamesInline} the ${sMember} of the said society and ${sHisTheir} interest in the <strong>${fullPropertyAddress}</strong>, in the building of the said society, numbered / known as <strong>${safeSocietyName}</strong>, held by the said ${sellerNamesInline} to ${pProPoss} name.
    </p>

    <p style="${styles.p}">
      ${pProSubj} have given ${pProPoss} consent to the proposed transfer of the said shares and the interest of the said ${sTransferor.toLowerCase()} in the capital / property of the said society to ${pProObj} on <strong>${execDate}</strong>.
    </p>

    <p style="${styles.p}">
      ${pProSubj} now make this application for membership of the said society and for transfer of the said shares and interest of the said ${sTransferor.toLowerCase()} in the capital / property of the said society to ${pProPoss} name.
    </p>

    <p style="${styles.p}">The particulars for the purpose of consideration of ${pProPoss} application for membership of the <strong>${safeSocietyName}</strong> are given below.</p>

    <p style="${styles.pLeft} margin-left: 30pt;">
      Age : ${purchaserList.map((p) => p.age).join(", ")}<br/>
      Occupation : __________________________________________________<br/>
      Monthly Income : ____________________________________________________<br/>
      Office Address : ____________________________________________________<br/>
      Residential Address : ${purchaserAddress}
    </p>

    <p style="${styles.p}">${pProSubj}, remit herewith the entrance fee of Rs.100/- (Rupees One Hundred Only).</p>
    <p style="${styles.p}">${pProSubj} declare that there is no plot / ${pTypeLower} / house owned by ${pProObj} / any of the members of ${pProPoss} family / the person dependent on ${pProObj}, in the area of operation of the society.</p>

    <p style="${styles.subHeading}">OR</p>

    <p style="${styles.p}">${pProSubj} give the below particulars of the plot / ${pTypeLower} / house owned by ${pProObj} / any of the members of ${pProPoss} family / the person dependent on ${pProObj}, in the area of operation of the society.</p>

    <table width="100%" border="1" cellpadding="6" cellspacing="0" style="border-collapse: collapse; margin: 12pt 0; font-family: ${FONT}; font-size: 13pt; line-height: ${LINE_HEIGHT}; page-break-inside: avoid; break-inside: avoid;">
      <tr>
        <th align="center">Sr. No.</th>
        <th align="center">Name of the Person</th>
        <th align="center">Particulars of the plot / ${pTypeLower} / house owned by ${pProObj} / the person dependent on ${pProObj}, in the area of operation of the society</th>
        <th align="center">Location of the plot/${pTypeLower}/house</th>
        <th align="center">Reason as to why it is necessary to have ${pTypeLower} in this society</th>
      </tr>
      <tr><td align="center">1</td><td align="center">2</td><td align="center">3</td><td align="center">4</td><td align="center">5</td></tr>
      <tr><td style="padding: 15px;"></td><td></td><td></td><td></td><td></td></tr>
    </table>

    <p style="${styles.p}">
      ${pProSubj} furnish herewith the declaration in the prescribed form, on Hundred rupees stamp paper, about non-holding of any vacant land or land with a building, in any urban agglomeration, specified under the Urban Land (Ceiling and Regulation) Act, 1976, the area of which exceeds 500 sq. mtrs.
    </p>

    <p style="${styles.p}">
      ${pProSubj} also furnish herewith the undertaking in the prescribed form, on Hundred rupees stamp paper, about registration of the transfer under section 269 AB of the Income–tax Act and the rules made thereunder.
    </p>

    <p style="${styles.p}">
      ${pProSubj} undertake to use the ${pTypeLower}, proposed to be transferred to ${pProObj}, for the purpose mentioned in the letter that will be issued to ${pProObj} by the said society, under bye-law No. 76(a) of the bye-laws of the said society and that no change of the user of the said ${pTypeLower} will be made by ${pProObj} without the prior approval of the society in writing. The undertaking to that effect in the prescribed form on Hundred rupees stamp paper is enclosed herewith.
    </p>

    <p style="${styles.p}">
      ${pProSubj} undertake to discharge all the liabilities to the society, which may become due from the date of ${pProPoss} admission to the membership of the society. / As ${pProSubjMid} have no independent source of income, ${pProSubjMid} enclose herewith the undertaking in the prescribed form the person, on whom ${pProSubjMid} ${pAmAre} dependent, to the effect that he will discharge all the liabilities of the society, (on hundred rupees stamp paper).
    </p>

    <p style="${styles.p}">
      ${pProSubj} enclose herewith the undertaking in the prescribed form that the plot / ${pTypeLower} / house owned by ${pProObj} / any of the members of ${pProPoss} family / the person dependent on ${pProObj}, the details which are given in this application about the disposal of the said plot / ${pTypeLower} / house. (one hundred rupees stamp paper).
    </p>

    <p style="${styles.p}">
      ${pProSubj} have gone through the bye-laws of the society and undertake to abide by the same and any modifications that the registering authority may make in them.
    </p>

    <p style="${styles.p} margin-bottom: 24pt;">
      ${pProSubj} request you to please admit ${pProObj} as ${pMemberLabel} of the said society and transfer the shares and the interest of the ${sTransferor.toLowerCase()} in the capital / property of the said society to ${pProPoss} name.
    </p>

    <table width="100%" border="0" cellpadding="0" cellspacing="0" style="${styles.sigTable}">
      <tr>
        <td width="50%" align="left" valign="bottom" style="${styles.tableCell} text-align: left;">
          Place : <strong>${place}</strong><br/><br/>
          Date : <strong>${execDate}</strong>
        </td>
        <td width="50%" align="center" valign="bottom" style="${styles.tableCell} text-align: center;">
          Signature of the Applicant
          ${renderStackedSignatures(purchaserList)}
        </td>
      </tr>
    </table>
  `;

  const possessionLetter = `
    <p style="${styles.headingUnderlined}">POSSESSION LETTER</p>

    <p style="${styles.pRight}">Date - __/__/2026</p>

    <p style="${styles.pLeft}">
      From,<br/>
      The ${sLabel}<br/>
      ${sellerNamesInline}
    </p>

    <p style="${styles.pLeft} margin-bottom: 18pt;">
      To,<br/>
      The ${pLabel}<br/>
      ${purchaserNamesInline}
    </p>

    <p style="${styles.p} font-weight: bold;">
      Subject : POSSESSION OF (Property) ${fullPropertyAddress}.
    </p>

    <p style="${styles.p}">
      ${sProSubj}, the undersigned have entered into TRANSFER INSTRUMENT i.e. Sale Deed with ${pLabel} ${purchaserNamesInline} and ${sProSubjMid} have received full and final payment.
    </p>
    <p style="${styles.p} margin-bottom: 36pt;">
      ${sProSubj} hereby certify and confirm that ${sProSubjMid} have delivered possession of the said ${pTypeUpper} to the ${pLabel.toLowerCase()} ${purchaserNamesInline} on <strong>${execDate}</strong> AND hereafter ${sProSubjMid} will not have any rights, interest in respect of possession of the said ${pTypeUpper}.
    </p>

    <table width="100%" border="0" cellpadding="0" cellspacing="0" style="${styles.sigTable}">
      <tr>
        <td width="50%" align="left" valign="top" style="${styles.tableCell} text-align: left;">
          <br/><br/>
          ${pProSubj.toUpperCase()} HAVE TAKEN POSSESSION
          ${renderStackedSignatures(purchaserList)}
        </td>
        <td width="50%" align="center" valign="top" style="${styles.tableCell} text-align: center;">
          Thanking you,<br/>
          Yours faithfully,
          ${renderStackedSignatures(sellerList)}
        </td>
      </tr>
    </table>
  `;

  const form20_1 = `
    <p style="${styles.heading}">COMMON<br/>(Form No. 20(1))</p>
    <p style="${styles.subHeading}">(Under the bye-law No.38(a))</p>

    <p style="${styles.pLeft} margin-top: 14pt;">
      To,<br/>
      The Chairman/Secretary,<br/>
      <strong>${safeSocietyName}</strong>,<br/>
      ${buildingAddress}
    </p>

    <p style="${styles.pLeft}">Sir,</p>

    <p style="${styles.pIndent}">
      ${sProSubj}, ${sellerDetailsInline}, ${sAdult}, ${sInhabitant}, having address at ${sellerAddress} and holding <strong>${data.sharesCount || "10"}</strong> fully paid up shares of Rupees fifty each, Share Certificate No. <strong>${shareCertNo}</strong>, Member’s Regn. No. <strong>${memberRegNo}</strong>, bearing distinctive numbers from <strong>${shareFrom}</strong> to <strong>${shareTo}</strong> (both inclusive) and the <strong>${fullPropertyAddress}</strong>. In the building of the society, numbered/known as <strong>${safeSocietyName}</strong>, hereby give you notice as required under Rule 24 of the Maharashtra Co-operative Society Rules, 1961, as under:
    </p>

    <p style="${styles.pIndent}">
      ${sProSubj}, ${sellerDetailsInline}, ${sAdult}, ${sInhabitant}, having address at ${sellerAddress} intend to transfer ${sProPoss} share and ${sProPoss} interest in the ${pTypeLower} in the building of the society and ${sProPoss} interest in the capital of the society to ${purchaserDetailsInline}, ${pAdult}, ${pInhabitant}, residing at ${purchaserAddress} for consideration of <strong>${considerationText}</strong>.
    </p>

    <p style="${styles.pIndent} margin-bottom: 24pt;">The consent of the ${pTransferee.toLowerCase()} is enclosed.</p>

    <table width="100%" border="0" cellpadding="0" cellspacing="0" style="${styles.sigTable}">
      <tr>
        <td width="50%" align="left" valign="bottom" style="${styles.tableCell} text-align: left;">
          Place : <strong>${place}</strong><br/><br/>
          Date : <strong>${execDate}</strong>
        </td>
        <td width="50%" align="center" valign="bottom" style="${styles.tableCell} text-align: center;">
          Yours faithfully,
          ${renderStackedSignatures(sellerList)}
        </td>
      </tr>
    </table>
  `;

  const form20_2 = `
    <p style="${styles.heading}">COMMON<br/>(FORM NO. 20(2))</p>
    <p style="${styles.subHeading}">(Under the Bye-law No.38(a))</p>

    <p style="${styles.pLeft} margin-top: 14pt;">
      To,<br/>
      The Chairman/Secretary,<br/>
      <strong>${safeSocietyName}</strong>,<br/>
      ${buildingAddress}
    </p>

    <p style="${styles.pLeft}">Sir,</p>

    <p style="${styles.pIndent}">
      ${sellerNamesInline} in <strong>${safeSocietyName}</strong>, ${sPropose} to transfer ${sHisTheir} share and interest in the capital/property of the society to ${pProObj}. ${pProSubj} hereby give ${pProPoss} consent for the proposed transfer of shares and interest of ${sellerNamesInline} in the capital/property of the society to ${pProObj} as required under Rule 24(1) (b) of the Maharashtra Co-operative Societies Rules, 1961.
    </p>

    <p style="${styles.pLeft} margin-bottom: 4pt;">${capitalize(pProPoss)} ${pNameIsAre} as under:</p>
    <p style="${styles.pLeft} margin-left: 16pt; margin-bottom: 24pt;">
      ${purchaserNamesInline}<br/>
      ${purchaserAddress}
    </p>

    <table width="100%" border="0" cellpadding="0" cellspacing="0" style="${styles.sigTable}">
      <tr>
        <td width="50%" align="left" valign="bottom" style="${styles.tableCell} text-align: left;">
          Place : <strong>${place}</strong><br/><br/>
          Date : <strong>${execDate}</strong>
        </td>
        <td width="50%" align="center" valign="bottom" style="${styles.tableCell} text-align: center;">
          Yours faithfully,
          ${renderStackedSignatures(purchaserList)}
        </td>
      </tr>
    </table>
  `;

  const resignationLetter = `
    <p style="${styles.headingUnderlined}">RESIGNATION LETTER</p>

    <p style="${styles.pRight}">Date : <strong>${execDate}</strong></p>

    <p style="${styles.pLeft}">
      To,<br/>
      The Chairman / Secretary<br/>
      <strong>${safeSocietyName}</strong>,<br/>
      ${buildingAddress}
    </p>

    <p style="${styles.p} font-weight: bold; margin: 18pt 0;">
      SUB : RESIGNATION OF MEMBERSHIP IN RESPECT OF ${fullPropertyAddress}.
    </p>

    <p style="${styles.pLeft}">Dear Sir,</p>

    <p style="${styles.p}">
      ${sProSubj}, the undersigned ${sellerNamesInline}, do hereby state as under:
    </p>
    <p style="${styles.p}">
      That ${sProSubjMid} ${sAmAre} the ${sOwner} of the above subject ${pTypeUpper} and ${sMember} of the society.
    </p>
    <p style="${styles.p}">
      That ${sProSubjMid} have sold the said ${pTypeUpper} to ${purchaserNamesInline} therefore ${sProSubjMid} ${sAmAre} hereby giving ${sProPoss} resignation of membership in respect of the said ${pTypeUpper}.
    </p>
    <p style="${styles.p}">
      ${sProSubj} hereby request you that please record ${sProObj} as outgoing ${sMember} and incoming ${pMember} as ${purchaserNamesInline}.
    </p>
    <p style="${styles.p} margin-bottom: 24pt;">
      Please do the needful as early as possible.
    </p>

    <table width="100%" border="0" cellpadding="0" cellspacing="0" style="${styles.sigTable}">
      <tr>
        <td width="50%" style="border: none;"></td>
        <td width="50%" align="center" valign="bottom" style="${styles.tableCell} text-align: center;">
          Thanking You,<br/>
          Yours Faithfully,
          ${renderStackedSignatures(sellerList)}
        </td>
      </tr>
    </table>
  `;

  const form26 = `
    <p style="${styles.heading}">COMMON<br/>Form No. 26</p>
    <p style="${styles.subHeading}">
      A Form of Declaration for not holding immoveable Property in any Urban<br/>
      Agglomeration, specified under the Urban Land (Ceiling and Regulation) Act, 1976, exceeding 500 Sq. Mtrs.
    </p>

    <p style="${styles.p} margin-top: 20pt; margin-bottom: 36pt;">
      ${pProSubj}, ${purchaserDetailsInline}, ${pAdult}, ${pInhabitant}, residing at ${purchaserAddress}, proposed to hold <strong>${fullPropertyAddress}</strong>, in the building of the society, hereby declare that ${pProSubjMid} do not hold any vacant land or land with a building thereon, anywhere, in any urban agglomeration, mentioned in the Urban Land (Ceiling and Regulation) Act, 1976, the area of which exceeds 500 Sq. Mtrs.
    </p>

    <table width="100%" border="0" cellpadding="0" cellspacing="0" style="${styles.sigTable}">
      <tr>
        <td width="50%" align="left" valign="bottom" style="${styles.tableCell} text-align: left;">
          Place : <strong>${place}</strong><br/><br/>
          Date : <strong>${execDate}</strong>
        </td>
        <td width="50%" align="center" valign="bottom" style="${styles.tableCell} text-align: center;">
          Signature :-
          ${renderStackedSignatures(purchaserList)}
        </td>
      </tr>
    </table>
  `;

  return {
    PAGE_BREAK,
    wrapDocument,
    parts: [
      { title: "Form No. 4 - Undertaking", html: form4 },
      { title: "Form No. 25 - Seller Declaration", html: form25 },
      { title: "Form No. 21 - Transfer Application", html: form21 },
      { title: "Form No. 23 - Membership Application", html: form23 },
      { title: "Possession Letter", html: possessionLetter },
      { title: "Form No. 20(1) - Transfer Notice", html: form20_1 },
      { title: "Form No. 20(2) - Transferee Consent", html: form20_2 },
      { title: "Resignation Letter", html: resignationLetter },
      { title: "Form No. 26 - Purchaser Declaration", html: form26 },
    ],
  };
};

// Returns all forms combined in one ready-to-print HTML string (each starting on a fresh page)
export const generateRameshDamaleHTML = (data = {}) => {
  const { PAGE_BREAK, wrapDocument, parts } = buildRameshDamaleParts(data);
  return wrapDocument(parts.map((p) => p.html).join(PAGE_BREAK));
};

// Returns "Common Form (Ramesh Damale) - All" + each form separately for the left sidebar
export const generateRameshDamaleDocuments = (data = {}) => {
  const { wrapDocument, parts } = buildRameshDamaleParts(data);
  return [
    {
      title: "Common Form (Ramesh Damale) - All",
      html: generateRameshDamaleHTML(data),
    },
    ...parts.map((part) => ({
      title: `${part.title} (Ramesh Damale)`,
      html: wrapDocument(part.html),
    })),
  ];
};

export const rameshDamaleTemplate = generateRameshDamaleHTML;
export default generateRameshDamaleHTML;
