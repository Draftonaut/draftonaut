// src/templates/RameshDamaleTemplate.js

const buildRameshDamaleParts = (data = {}) => {
  // =========================================================
  // 1. TYPOGRAPHY & SPACING (Calibri 12pt | Headings 20pt | 1.5 Line Spacing)
  // =========================================================
  const FONT = "'Calibri', sans-serif";
  const LINE_HEIGHT = "150%";

  const styles = {
    container: `font-family: ${FONT}; font-size: 12pt; line-height: ${LINE_HEIGHT}; color: #000; padding: 40px; text-align: left;`,
    heading: `font-family: ${FONT}; font-size: 20pt; font-weight: bold; line-height: ${LINE_HEIGHT}; text-align: center; margin: 0 0 6px 0;`,
    headingUnderlined: `font-family: ${FONT}; font-size: 20pt; font-weight: bold; line-height: ${LINE_HEIGHT}; text-align: center; text-decoration: underline; margin: 0 0 20px 0;`,
    subHeading: `font-family: ${FONT}; font-size: 12pt; font-weight: bold; line-height: ${LINE_HEIGHT}; text-align: center; margin: 0 0 15px 0;`,
    p: `font-family: ${FONT}; font-size: 12pt; line-height: ${LINE_HEIGHT}; text-align: justify; margin: 0 0 12px 0;`,
    pIndent: `font-family: ${FONT}; font-size: 12pt; line-height: ${LINE_HEIGHT}; text-align: justify; text-indent: 40px; margin: 0 0 12px 0;`,
    block: `font-family: ${FONT}; font-size: 12pt; line-height: ${LINE_HEIGHT}; margin: 0 0 12px 0;`,
    tableCell: `font-family: ${FONT}; font-size: 12pt; line-height: ${LINE_HEIGHT}; border: none; white-space: nowrap;`,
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

  const safeSocietyName = `<span style="white-space: nowrap; font-family: inherit; font-size: inherit;">${(data.societyName || "SOCIETY FULL NAME").toUpperCase()}</span>`;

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
  // 5. PARTY FORMATTING & WORD-SAFE STACKED SIGNATURES
  // =========================================================
  const formatPartyDetails = (list) => {
    return list
      .map(
        (p) =>
          `<strong>${p.name.toUpperCase()}</strong> (PAN NO. <strong>${p.pan || "____________"}</strong>), aged <strong>${p.age}</strong> years`,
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
        (p) => `
        <br><br><br>
        <strong style="white-space: nowrap; font-family: inherit; font-size: inherit; line-height: ${LINE_HEIGHT};">${p.name.toUpperCase()}</strong>
        ${role ? `<br><span style="white-space: nowrap; font-family: inherit; font-size: inherit; line-height: ${LINE_HEIGHT};">${role}</span>` : ""}
        `,
      )
      .join("");
  };

  // =========================================================
  // 6. INDIAN CURRENCY FORMATTER
  // =========================================================
  const formatIndianCurrency = (amount) => {
    if (!amount || isNaN(amount)) return "Rs. (Total Consideration Amount)/-";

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
      : "(Full Property Address)");

  const buildingAddress =
    data.buildingAddress ||
    (data.plotNo
      ? `Plot No. ${data.plotNo}, Sector - ${data.sector || "____"}, ${data.node || "________"}, ${data.city || "________"} - ${data.pinCode || "______"}`
      : data.propertyAddress || "(Building Address)");

  const sellerAddress = data.sellerAddress || "(SELLER ADDRESS)";
  const purchaserAddress = data.purchaserAddress || "(PURCHASER ADDRESS)";
  const shareCertNo =
    data.shareCertificateNumber ||
    data.shareCertNo ||
    "(Share Certificate No.)";
  const shareFrom =
    data.shareDistinctiveFrom ||
    data.distinctiveFrom ||
    "(Share Certificate From)";
  const shareTo =
    data.shareDistinctiveTo || data.distinctiveTo || "(Share Certificate To)";
  const memberRegNo = data.memberRegNo || "____________";

  const wrapDocument = (innerHTML) => `
    <style>
      .document-container,
      .document-container p,
      .document-container div,
      .document-container td,
      .document-container th {
        font-family: 'Calibri', sans-serif;
        line-height: 150% !important;
      }
    </style>
    <div class="document-container" style="${styles.container}">
      ${innerHTML}
    </div>
  `;

  // =========================================================
  // 8. INDIVIDUAL FORMS
  // =========================================================
  const form4 = `
    <div>
      <div style="${styles.heading}">FORM NO. 4<br/>COMMON</div>
      <div style="${styles.subHeading}">
        (UNDER BYE LAW NO. 17 (b) and 19 (A) (iv))<br/>
        The Form of Undertaking to be furnished by the Prospective ${capitalize(pMember)} to use the ${pTypeLower} for the purpose for which it is allotted<br/>
        -2-
      </div>
      
      <p style="${styles.p} margin-top: 30px;">
        ${pProSubj}, ${purchaserDetailsInline}, ${pAdult}, ${pInhabitant}, residing at <strong>${purchaserAddress}</strong>, intending ${pMember} of <strong>${safeSocietyName}</strong>, at <strong>${fullPropertyAddress}</strong> hereby give the undertaking that ${pProSubjMid} will use the ${pTypeLower} proposed to be acquired by ${pProObj} on cessation of membership of the earlier ${sMember} under the bye-law of the society for the purpose mentioned in the letter, which will be issued under bye-law No. 76 (a) of the bye-law of the society registered.
      </p>
      <p style="${styles.p} margin-bottom: 50px;">
        ${pProSubj} further give the undertaking that no change of user will be made by ${pProObj} without the previous permission, in writing of the committee of the society.
      </p>
      
      <table width="100%" cellpadding="0" cellspacing="0" style="border: none; border-collapse: collapse;">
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
    </div>
  `;

  const form25 = `
    <div>
      <div style="${styles.heading}">COMMON<br/>FORM NO. 25</div>
      <div style="${styles.subHeading}">
        [Under the Bye-law No. 38 (e) (xi)]<br/>
        A Form of Declaration for not holding immoveable Property in any Urban Agglomeration, specified under the Urban Land (Ceiling and Regulation) Act, 1976, exceeding 500 Sq. Mtrs.,<br/>
        -2-
      </div>
      
      <p style="${styles.p} margin-top: 30px; margin-bottom: 50px;">
        ${sProSubj}, ${sellerDetailsInline}, ${sAdult}, ${sInhabitant}, having address at <strong>${sellerAddress}</strong>, ${sOwner} of <strong>${fullPropertyAddress}</strong>, intending to transfer it to ${purchaserDetailsInline}, ${pAdult}, ${pInhabitant}, residing at <strong>${purchaserAddress}</strong>, hereby declare that ${sProSubjMid} do not hold any vacant land or land with a building thereon, anywhere, in any urban agglomeration, mentioned in the Urban Land (Ceiling and Regulation) Act, 1976, the area of which exceeds 500 Sq. Mtrs.
      </p>
      
      <table width="100%" cellpadding="0" cellspacing="0" style="border: none; border-collapse: collapse;">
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
    </div>
  `;

  const form21 = `
    <div>
      <div style="${styles.block} text-align: right; font-weight: bold; margin-bottom: 0;">FORM NO. 21</div>
      <div style="${styles.heading}">COMMON</div>
      <div style="${styles.subHeading}">
        [Under Bye–Law No.38 (e) (i)]<br/>
        Form of Application for transfer of shares and interest in the<br/>
        Capital / Property of the society by the ${sTransferor}<br/>
        (${sBeingIndividual})
      </div>
      
      <div style="${styles.block} margin-top: 25px;">
        To,<br/>
        The Chairman/Secretary<br/>
        <strong>${safeSocietyName}</strong>,<br/>
        <span style="white-space: pre-wrap;">${buildingAddress}</span>
      </div>
      
      <div style="${styles.block}">Dear Sir,</div>
      
      <p style="${styles.p}">
        ${sProSubj}, ${sellerDetailsInline}, ${sAdult}, ${sInhabitant}, having address at <strong>${sellerAddress}</strong>, ${sMember} of <strong>${safeSocietyName}</strong>, and holding the Share Certificate No. <strong>${shareCertNo}</strong>, Member’s Regn. No. <strong>${memberRegNo}</strong>, bearing distinctive numbers from <strong>${shareFrom}</strong> to <strong>${shareTo}</strong> (both inclusive) and the <strong>${fullPropertyAddress}</strong>. In the building of the society, numbered/known as <strong>${safeSocietyName}</strong>.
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

      <p style="${styles.p} margin-bottom: 35px;">${sProSubj}, request you to approve the proposed transfer and inform ${sProObj} accordingly.</p>
      
      <table width="100%" cellpadding="0" cellspacing="0" style="border: none; border-collapse: collapse;">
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
    </div>
  `;

  const form23 = `
    <div>
      <div style="${styles.block} text-align: right; font-weight: bold; margin-bottom: 0;">FORM NO. 23</div>
      <div style="${styles.heading}">COMMON</div>
      <div style="${styles.subHeading}">
        [Under the Bye-law No.38 (e) (ii)]<br/>
        Form of application for membership of the society by the Proposed ${pTransferee}<br/>
        (${pBeingIndividual})
      </div>
      
      <div style="${styles.block} margin-top: 25px;">
        To,<br/>
        The Chairman/Secretary,<br/>
        <strong>${safeSocietyName}</strong>,<br/>
        <span style="white-space: pre-wrap;">${buildingAddress}</span>
      </div>
      
      <div style="${styles.block}">Dear Sir,</div>
      
      <p style="${styles.p}">
        ${pProSubj}, ${purchaserDetailsInline}, ${pAdult}, ${pInhabitant}, residing at <strong>${purchaserAddress}</strong>, intending ${pMember} of <strong>${safeSocietyName}</strong>, by transfer of the Share Certificate No. <strong>${shareCertNo}</strong>, Member’s Regn. No. <strong>${memberRegNo}</strong>, bearing distinctive numbers from <strong>${shareFrom}</strong> to <strong>${shareTo}</strong> (both inclusive) held by ${sellerNamesInline} the ${sMember} of the said society and ${sHisTheir} interest in the <strong>${fullPropertyAddress}</strong>, in the building of the said society, numbered / known as <strong>${safeSocietyName}</strong>, held by the said ${sellerNamesInline} to ${pProPoss} name.
      </p>
      
      <p style="${styles.p}">
        ${pProSubj} have given ${pProPoss} consent to the proposed transfer of the said shares and the interest of the said ${sTransferor.toLowerCase()} in the capital / property of the said society to ${pProObj} on <strong>${execDate}</strong>.
      </p>
      
      <p style="${styles.p}">
        ${pProSubj} now make this application for membership of the said society and for transfer of the said shares and interest of the said ${sTransferor.toLowerCase()} in the capital / property of the said society to ${pProPoss} name.
      </p>
      
      <p style="${styles.p}">The particulars for the purpose of consideration of ${pProPoss} application for membership of the <strong>${safeSocietyName}</strong> are given below.</p>
      
      <div style="${styles.block} margin-left: 40px;">
        <div>Age : <strong>${purchaserList.map((p) => p.age).join(", ")}</strong></div>
        <div>Occupation : __________________________________________________</div>
        <div>Monthly Income : ____________________________________________________</div>
        <div>Office Address : ____________________________________________________</div>
        <div>Residential Address : <strong>${purchaserAddress}</strong></div>
      </div>

      <p style="${styles.p}">${pProSubj}, remit herewith the entrance fee of Rs.100/- (Rupees One Hundred Only).</p>
      <p style="${styles.p}">${pProSubj} declare that there is no plot / ${pTypeLower} / house owned by ${pProObj} / any of the members of ${pProPoss} family / the person dependent on ${pProObj}, in the area of operation of the society.</p>
      
      <p style="${styles.subHeading}">OR</p>
      
      <p style="${styles.p}">${pProSubj} give the below particulars of the plot / ${pTypeLower} / house owned by ${pProObj} / any of the members of ${pProPoss} family / the person dependent on ${pProObj}, in the area of operation of the society.</p>
      
      <table width="100%" border="1" cellpadding="6" cellspacing="0" style="border-collapse: collapse; margin: 15px 0; font-family: ${FONT}; font-size: 12pt; line-height: ${LINE_HEIGHT};">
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

      <p style="${styles.p} margin-bottom: 35px;">
        ${pProSubj} request you to please admit ${pProObj} as ${pMemberLabel} of the said society and transfer the shares and the interest of the ${sTransferor.toLowerCase()} in the capital / property of the said society to ${pProPoss} name.
      </p>
      
      <table width="100%" cellpadding="0" cellspacing="0" style="border: none; border-collapse: collapse;">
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
    </div>
  `;

  const possessionLetter = `
    <div>
      <div style="${styles.headingUnderlined}">POSSESSION LETTER</div>
      
      <div style="${styles.block} text-align: right;">Date: <strong>${execDate}</strong></div>
      
      <div style="${styles.block}">
        From,<br/>
        The ${sLabel}<br/>
        ${sellerNamesInline}
      </div>
      
      <div style="${styles.block} margin-bottom: 25px;">
        To,<br/>
        The ${pLabel}<br/>
        ${purchaserNamesInline}
      </div>
      
      <div style="${styles.p} font-weight: bold;">
        Subject : POSSESSION OF (Property) ${fullPropertyAddress}.
      </div>
      
      <p style="${styles.p}">
        ${sProSubj}, the undersigned have entered into TRANSFER INSTRUMENT i.e. Sale Deed with ${pLabel} ${purchaserNamesInline} and ${sProSubjMid} have received full and final payment.
      </p>
      <p style="${styles.p} margin-bottom: 50px;">
        ${sProSubj} hereby certify and confirm that ${sProSubjMid} have delivered possession of the said ${pTypeUpper} to the ${pLabel.toLowerCase()} ${purchaserNamesInline} on <strong>${execDate}</strong> AND hereafter ${sProSubjMid} will not have any rights, interest in respect of possession of the said ${pTypeUpper}.
      </p>
      
      <table width="100%" cellpadding="0" cellspacing="0" style="border: none; border-collapse: collapse;">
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
    </div>
  `;

  const form20 = `
    <div>
      <div style="${styles.heading}">COMMON<br/>(Form No. 20(1))</div>
      <div style="${styles.subHeading}">(Under the bye-law No.38(a))</div>
      
      <div style="${styles.block} margin-top: 20px;">
        To,<br/>
        The Chairman/Secretary,<br/>
        <strong>${safeSocietyName}</strong>,<br/>
        <span style="white-space: pre-wrap;">${buildingAddress}</span>
      </div>
      
      <div style="${styles.block}">Sir,</div>
      
      <p style="${styles.pIndent}">
        ${sProSubj}, ${sellerDetailsInline}, ${sAdult}, ${sInhabitant}, having address at <strong>${sellerAddress}</strong> and holding <strong>${data.sharesCount || "10"}</strong> fully paid up shares of Rupees fifty each, Share Certificate No. <strong>${shareCertNo}</strong>, Member’s Regn. No. <strong>${memberRegNo}</strong>, bearing distinctive numbers from <strong>${shareFrom}</strong> to <strong>${shareTo}</strong> (both inclusive) and the <strong>${fullPropertyAddress}</strong>. In the building of the society, numbered/known as <strong>${safeSocietyName}</strong>, hereby give you notice as required under Rule 24 of the Maharashtra Co-operative Society Rules, 1961, as under:
      </p>
      
      <p style="${styles.pIndent}">
        ${sProSubj}, ${sellerDetailsInline}, ${sAdult}, ${sInhabitant}, having address at <strong>${sellerAddress}</strong> intend to transfer ${sProPoss} share and ${sProPoss} interest in the ${pTypeLower} in the building of the society and ${sProPoss} interest in the capital of the society to ${purchaserDetailsInline}, ${pAdult}, ${pInhabitant}, residing at <strong>${purchaserAddress}</strong> for consideration of <strong>${considerationText}</strong>.
      </p>
      
      <p style="${styles.pIndent} margin-bottom: 35px;">The consent of the ${pTransferee.toLowerCase()} is enclosed.</p>
      
      <table width="100%" cellpadding="0" cellspacing="0" style="margin-bottom: 50px; border: none; border-collapse: collapse;">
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
      
      <div style="${styles.heading}">COMMON<br/>(FORM NO. 20(2))</div>
      <div style="${styles.subHeading}">(Under the Bye-law No.38(a))</div>
      
      <div style="${styles.block} margin-top: 20px;">
        To,<br/>
        The Chairman/Secretary,<br/>
        <strong>${safeSocietyName}</strong>,<br/>
        <span style="white-space: pre-wrap;">${buildingAddress}</span>
      </div>
      
      <div style="${styles.block}">Sir,</div>
      
      <p style="${styles.pIndent}">
        ${sellerNamesInline} in <strong>${safeSocietyName}</strong>, ${sPropose} to transfer ${sHisTheir} share and interest in the capital/property of the society to ${pProObj}. ${pProSubj} hereby give ${pProPoss} consent for the proposed transfer of shares and interest of ${sellerNamesInline} in the capital/property of the society to ${pProObj} as required under Rule 24(1) (b) of the Maharashtra Co-operative Societies Rules, 1961.
      </p>
      
      <p style="${styles.block} margin-bottom: 5px;">${capitalize(pProPoss)} ${pNameIsAre} as under:</p>
      <div style="${styles.block} margin-left: 20px; margin-bottom: 35px;">
        ${purchaserNamesInline}<br/>
        <span style="white-space: pre-wrap;">${purchaserAddress}</span>
      </div>
      
      <table width="100%" cellpadding="0" cellspacing="0" style="border: none; border-collapse: collapse;">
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
    </div>
  `;

  const resignationLetter = `
    <div>
      <div style="${styles.headingUnderlined}">RESIGNATION LETTER</div>
      
      <div style="${styles.block} text-align: right;">Date : <strong>${execDate}</strong></div>
      
      <div style="${styles.block}">
        To,<br/>
        The Chairman / Secretary<br/>
        <strong>${safeSocietyName}</strong>,<br/>
        <span style="white-space: pre-wrap;">${buildingAddress}</span>
      </div>
      
      <div style="${styles.p} font-weight: bold; margin: 25px 0;">
        SUB : RESIGNATION OF MEMBERSHIP IN RESPECT OF ${fullPropertyAddress}.
      </div>

      <div style="${styles.block}">Dear Sir,</div>
      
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
      <p style="${styles.p} margin-bottom: 35px;">
        Please do the needful as early as possible.
      </p>
      
      <table width="100%" cellpadding="0" cellspacing="0" style="border: none; border-collapse: collapse;">
        <tr>
          <td width="50%" style="border: none;"></td>
          <td width="50%" align="center" valign="bottom" style="${styles.tableCell} text-align: center;">
            Thanking You,<br/>
            Yours Faithfully,
            ${renderStackedSignatures(sellerList)}
          </td>
        </tr>
      </table>
    </div>
  `;

  const form26 = `
    <div>
      <div style="${styles.heading}">COMMON<br/>Form No. 26</div>
      <div style="${styles.subHeading}">
        A Form of Declaration for not holding immoveable Property in any Urban<br/>
        Agglomeration, specified under the Urban Land (Ceiling and Regulation) Act, 1976, exceeding 500 Sq. Mtrs.
      </div>
      
      <p style="${styles.p} margin-top: 30px; margin-bottom: 50px;">
        ${pProSubj}, ${purchaserDetailsInline}, ${pAdult}, ${pInhabitant}, residing at <strong>${purchaserAddress}</strong>, proposed to hold <strong>${fullPropertyAddress}</strong>, in the building of the society, hereby declare that ${pProSubjMid} do not hold any vacant land or land with a building thereon, anywhere, in any urban agglomeration, mentioned in the Urban Land (Ceiling and Regulation) Act, 1976, the area of which exceeds 500 Sq. Mtrs.
      </p>
      
      <table width="100%" cellpadding="0" cellspacing="0" style="border: none; border-collapse: collapse;">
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
    </div>
  `;

  return {
    wrapDocument,
    parts: [
      { title: "Form No. 4 - Undertaking", html: form4 },
      { title: "Form No. 25 - Seller Declaration", html: form25 },
      { title: "Form No. 21 - Transfer Application", html: form21 },
      { title: "Form No. 23 - Membership Application", html: form23 },
      { title: "Possession Letter", html: possessionLetter },
      { title: "Form No. 20(1) & 20(2) - Notice & Consent", html: form20 },
      { title: "Resignation Letter", html: resignationLetter },
      { title: "Form No. 26 - Purchaser Declaration", html: form26 },
    ],
  };
};

// Returns all 8 forms combined in one HTML string
export const generateRameshDamaleHTML = (data = {}) => {
  const PAGE_BREAK = `<br clear="all" style="page-break-before: always; mso-break-type: page-break;" />`;
  const { wrapDocument, parts } = buildRameshDamaleParts(data);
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
