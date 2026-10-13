export const commonFormTemplate = (data) => {
  // Dynamic Property Type Logic
  const pTypeTitle = data.propertyTypeTitle || "Flat";
  const pTypeLower = data.propertyType || "flat";

  // FORCE NAMES TO BE UPPERCASE EVERYWHERE
  const sellerName = (data.sellerNames || "(SELLER FULL NAME)").toUpperCase();
  const purchaserName = (
    data.purchaserNames || "(PURCHASER FULL NAME)"
  ).toUpperCase();

  // FORCE SOCIETY NAME TO NEVER WRAP AND ALWAYS BE UPPERCASE
  const safeSocietyName = `<span style="white-space: nowrap; font-family: inherit; font-size: inherit;">${(data.societyName || "Society Full name").toUpperCase()}</span>`;

  // Grammatical Logic for Sellers (Transferors)
  const isMultiSeller = data.sellers && data.sellers.length > 1;
  const sLabel = isMultiSeller ? "Sellers" : "Seller";
  const sTransferor = isMultiSeller ? "Transferors" : "Transferor";
  const sMember = isMultiSeller ? "members" : "member";
  const sOwner = isMultiSeller ? "owners" : "owner";
  const sProSubj = isMultiSeller ? "We" : "I";
  const sProObj = isMultiSeller ? "us" : "me";
  const sProPoss = isMultiSeller ? "our" : "my";
  const sIsAre = isMultiSeller ? "are" : "is";
  const sAmAre = isMultiSeller ? "are" : "am";
  const sAdult = isMultiSeller ? "adults" : "adult";
  const sHasHave = isMultiSeller ? "have" : "has";
  const sTheyHeShe = isMultiSeller ? "they" : "he/she";
  const sHisTheir = isMultiSeller ? "their" : "his/her";
  const sPerson = isMultiSeller ? "Persons" : "Person";
  const sMemberLabel = isMultiSeller ? "members" : "a member";

  // Grammatical Logic for Purchasers (Transferees)
  const isMultiPurchaser = data.purchasers && data.purchasers.length > 1;
  const pLabel = isMultiPurchaser ? "Purchasers" : "Purchaser";
  const pTransferee = isMultiPurchaser ? "Transferees" : "Transferee";
  const pMember = isMultiPurchaser ? "members" : "member";
  const pProSubj = isMultiPurchaser ? "We" : "I";
  const pProObj = isMultiPurchaser ? "us" : "me";
  const pProPoss = isMultiPurchaser ? "our" : "my";
  const pIsAre = isMultiPurchaser ? "are" : "is";
  const pAmAre = isMultiPurchaser ? "are" : "am";
  const pHisTheir = isMultiPurchaser ? "their" : "his/her";
  const pIndividual = isMultiPurchaser ? "individuals" : "individual";
  const pPerson = isMultiPurchaser ? "Persons" : "Person";

  // Helper functions for mapping multiple properties
  const getSellerAge = () => {
    if (!data.sellers || data.sellers.length === 0) return "(seller age)";
    return data.sellers.map((s) => s.age).join(", ") || "(seller age)";
  };

  const getSellerPan = () => {
    if (!data.sellers || data.sellers.length === 0)
      return "(Seller Pan Number)";
    return data.sellers.map((s) => s.pan).join(", ") || "(Seller Pan Number)";
  };

  const sellerAge = getSellerAge();
  const sellerPan = getSellerPan();

  // Helper to Capitalize first letter dynamically
  const capitalize = (str) => str.charAt(0).toUpperCase() + str.slice(1);

  // --- FIXED: ONLY uses <br> and <span> to prevent Word Paragraph Wrapping ---
  const renderStackedSignatures = (namesString, role = "") => {
    if (!namesString) return "";
    const names = namesString
      .split(/,| and | & |&/i)
      .map((n) => n.trim())
      .filter((n) => n);

    return names
      .map(
        (n) => `
        <br><br><br>
        <strong style="white-space: nowrap; font-family: inherit; font-size: inherit;">${n.toUpperCase()}</strong>
        ${role ? `<br><span style="white-space: nowrap; font-family: inherit; font-size: inherit;">${role}</span>` : ""}
        `,
      )
      .join("");
  };

  // --- FIXED: ONLY uses <br> and <span> to prevent Word Paragraph Wrapping ---
  const renderSocietySignature = (
    societyName,
    role = "(Authorized Signatory)",
  ) => {
    return `
      <strong style="white-space: nowrap; font-family: inherit; font-size: inherit;">${societyName}</strong>
      <br><br><br>
      <span style="white-space: nowrap; font-family: inherit; font-size: inherit;">___________________________</span><br>
      <span style="white-space: nowrap; font-family: inherit; font-size: inherit;">${role}</span>
    `;
  };

  // --- Indian Currency Formatter ---
  const formatIndianCurrency = (amount) => {
    if (!amount || isNaN(amount)) return "RS. (Total Consideration Amount)/-";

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

    const words = inWords(num);
    return `Rs. ${formatString}/- (Rupees ${words} Only)`;
  };

  const considerationText = formatIndianCurrency(data.totalConsideration);

  // Mapped Auto-Fill Dates
  const execDate = data?.executionDateFormatted || "_________________";
  const appDate = data?.applicationDateFormatted || "______________";
  const letterDate = data?.cidcoLetterDateFormatted || "_______________";
  const place = data?.placeOfExecution || "_________________";

  return `
    <div class="document-container" style="font-family: 'Cambria', serif; font-size: 11pt; line-height: 1.6; color: #000; text-align: left;">

        <p style="margin: 10px 0 10px 0;">Dated: <strong>${execDate}</strong></p>
        <p style="margin: 0 0 10px 0;">To,<br>
        The Estate Officer,<br>
        Cidco Ltd., Koparkhairane<br>
        Navi Mumbai</p>
        
        <p style="margin: 20px 0; text-align: justify;"><strong>Sub : Transfer Of Shares and interest in the Capital of the property at ${data.propertyAddress || "(Full Property Address)"}, (Issue of No-Objection NOC).</strong></p>
        
        <p style="margin: 0 0 10px 0;">Sir,</p>
        <p style="text-align: justify; margin: 0 0 10px 0;">It is intimated the Managing Committee of the Society have received the Application from ${sLabel} <strong>${sellerName}</strong>, ${sMember} of our Society holding the above said ${pTypeTitle} and it has been Resolved that <strong>${purchaserName}</strong>, to be admitted as New ${capitalize(pMember)}.</p>
        
        <p style="text-align: justify; margin: 0 0 10px 0;">RESOLVED that the RESIGNATION Letter of <strong>${sellerName}</strong>, (${sLabel}) have been accepted from the Membership of the Society which have been also Resolved with the Membership of the ${pLabel.toLowerCase()} <strong>${purchaserName}</strong>, have been Considered subject to permission of CIDCO.</p>
        
        <table width="100%" cellpadding="0" cellspacing="0" style="margin-top: 60px; border: none; border-collapse: collapse;">
          <tr>
            <td style="border: none;"></td>
            <td align="right" valign="bottom" style="border: none; text-align: right; white-space: nowrap; width: 1%;">
              ${renderSocietySignature(safeSocietyName)}
            </td>
          </tr>
        </table>
      
      <!-- ========================================================= -->
      <!-- PAGE BREAK -->
      <!-- ========================================================= -->
      <br clear="all" style="page-break-before: always; mso-break-type: page-break;" />

        <p style="margin: 10px 0 10px 0;">Dated: <strong>${execDate}</strong></p>
        <p style="margin: 0 0 10px 0;">To,<br>
        The Estate officer,<br>
        Cidco Ltd., Koparkhairane<br>
        Navi Mumbai</p>
        
        <h2 style="text-align: center; text-decoration: underline; font-size: 11pt; margin: 20px 0;">RESOLUTION</h2>
        
        <p style="text-align: justify; margin: 0 0 10px 0;">Extract from proceeding of the managing committee meeting property <strong>${data.propertyAddress || "(Full Address)"}</strong>, held on <strong>${execDate}</strong></p>
        
        <p style="text-align: justify; margin: 0 0 10px 0;">Resolved that the resignation of the following ${sMember} for ${pTypeTitle} No <strong>${data.flatNo || "________"}</strong>, on the <strong>${data.floorNo || "________"}</strong> Floor, have been accepted by the Managing committee.</p>
        <p style="margin: 0 0 10px 0;"><strong>${sellerName}</strong>, (${sLabel})</p>
        
        <p style="text-align: justify; margin: 0 0 10px 0;">Resolved that the new membership of the following ${pMember} have been accepted by the managing committee in place of old ${sMember}.</p>
        <p style="margin: 0 0 10px 0;"><strong>${purchaserName}</strong>, (${pLabel})</p>
        
        <p style="text-align: justify; margin: 0 0 10px 0;">Resolved that new ${pMember} will have to pay necessary Transfer charges to CIDCO LTD as per the rules.</p>
        <p style="text-align: justify; margin: 0 0 10px 0;">As per the society record the area of the ${pTypeTitle} is as Below.</p>
        
        <table width="100%" cellpadding="0" cellspacing="0" style="margin-top: 60px; border: none; border-collapse: collapse;">
          <tr>
            <td style="border: none;"></td>
            <td align="right" valign="bottom" style="border: none; text-align: right; white-space: nowrap; width: 1%;">
              ${renderSocietySignature(safeSocietyName)}
            </td>
          </tr>
        </table>
      
      <!-- ========================================================= -->
      <!-- PAGE BREAK -->
      <!-- ========================================================= -->
      <br clear="all" style="page-break-before: always; mso-break-type: page-break;" />

        <h2 style="text-align: center; text-decoration: underline; font-size: 11pt; margin: 40px 0 30px 0;">TO WHOMSOEVER IT MAY CONCERN</h2>

        <h2 style="text-align: center; text-decoration: underline; font-size: 11pt; margin: 0 0 20px 0;">NO OBJECTION CERTIFICATE</h2>

        <p style="text-align: justify; margin: 0 0 10px 0;">This is to certify that <strong>${sellerName}</strong>, ${sIsAre} the bonafide ${sMember} of our Society and the ${sOwner} of <strong>${data.propertyAddress || "(Full Property Address)"}</strong>, in the Society's building known as <strong>${safeSocietyName}</strong>.</p>
        
        <p style="text-align: justify; margin: 0 0 10px 0;">This is further to certify that ${sTheyHeShe} ${sHasHave} cleared all outstanding dues, including maintenance charges, share transfer charges, and all other applicable Society charges and taxes, up to the date of issuance of this No Objection Certificate.</p>

        <p style="text-align: justify; margin: 0 0 10px 0;">The Society has <strong>no objection</strong> to the sale/transfer of the aforesaid ${pTypeLower} in favour of <strong>${purchaserName}</strong>, subject to the rules and regulations of <strong>CIDCO</strong> and the Bye-laws, Rules, and Regulations of the Society.</p>
        
        <p style="text-align: justify; margin: 0 0 10px 0;">This certificate is issued at the request of the above-mentioned ${sMemberLabel} for whatever lawful purpose it may serve.</p>

        <div style="margin-top: 40px;">
          <p style="margin: 0 0 10px 0;">Thanking you,</p>
          <table width="100%" cellpadding="0" cellspacing="0" style="margin-top: 40px; border: none; border-collapse: collapse;">
            <tr>
              <td style="border: none;"></td>
              <td align="right" valign="bottom" style="border: none; text-align: right; white-space: nowrap; width: 1%;">
                ${renderSocietySignature(safeSocietyName)}
              </td>
            </tr>
          </table>
        </div>

      <!-- ========================================================= -->
      <!-- PAGE BREAK -->
      <!-- ========================================================= -->
      <br clear="all" style="page-break-before: always; mso-break-type: page-break;" />

        <p style="margin: 10px 0 10px 0;">To,<br>
        The Estate Office<br>
        Cidco Ltd.<br>
        Koparkhairane<br>
        Navi Mumbai</p>
        
        <p style="margin: 20px 0; text-align: justify;"><strong>SUB : MORTGAGE of : ${data.propertyAddress || "(Full Address name)"}.</strong></p>
        
        <p style="text-align: justify; margin: 0 0 10px 0;">This is to certify that <strong>${purchaserName}</strong>, intending ${pLabel.toLowerCase()} <strong>${data.propertyAddress || "(Full Address name)"}</strong> The Society has no objection for Mortgage of the ${pTypeTitle} and obtained Loan from <strong>${data.bankName || "(BANK NAME)"}</strong> This letter is issued for complying with the requisite transfer formalities with the CIDCO concerned authorities.</p>
        
        <table width="100%" cellpadding="0" cellspacing="0" style="margin-top: 60px; border: none; border-collapse: collapse;">
          <tr>
            <td style="border: none;"></td>
            <td align="right" valign="bottom" style="border: none; text-align: right; white-space: nowrap; width: 1%;">
              ${renderSocietySignature(safeSocietyName)}
            </td>
          </tr>
        </table>

      <!-- ========================================================= -->
      <!-- PAGE BREAK -->
      <!-- ========================================================= -->
      <br clear="all" style="page-break-before: always; mso-break-type: page-break;" />

        <table width="100%" cellpadding="0" cellspacing="0" style="margin-top: 10px; margin-bottom: 20px; border: none; border-collapse: collapse;">
          <tr>
            <td width="50%" style="border: none;"></td>
            <td width="50%" align="left" valign="top" style="border: none; text-align: left; font-family: inherit; font-size: inherit;">
              <strong>${sellerName}</strong><br>
              <span style="white-space: pre-wrap;">${data.sellerAddress || "(SELLER ADDRESS)"}</span><br><br>
              Dated : <strong>${execDate}</strong>
            </td>
          </tr>
        </table>
        
        <div style="margin-bottom: 20px;">
          <p style="margin: 0; text-align: left;">To,</p>
          <p style="margin: 0; text-align: left;">The Chairman/Secretary,</p>
          <p style="margin: 0; text-align: left;"><strong>${safeSocietyName}</strong></p>
          <p style="margin: 0; text-align: left; white-space: pre-wrap;">${data.buildingAddress || data.propertyAddress || "(Building Address)"}</p>
        </div>
        
        <p style="margin: 20px 0; text-align: justify;"><strong>Sub: Issue of No Objection Certificate for selling ${data.propertyAddress || "(Full Property Address)"}.</strong></p>
        
        <p style="text-align: left; margin: 0 0 10px 0;">Dear Sir,</p>
        
        <p style="text-align: justify; margin: 0 0 10px 0;">${sProSubj}, <strong>${sellerName}</strong>, the undersigned ${sOwner} of the subject ${pTypeLower}, would like to inform you that ${sProSubj} ${sAmAre} selling ${sProPoss} subject ${pTypeLower} to the ${pLabel.toLowerCase()} as below:</p>
        
        <p style="text-align: justify; margin: 0 0 10px 0;"><strong>${data.propertyAddress || "(Full Property Address)"}</strong>,<br>
        <strong>${purchaserName}</strong>.</p>
        
        <p style="text-align: justify; margin: 0 0 10px 0;">This is to inform you that, if any outstanding dues are pending for payment pertaining to the said ${pTypeLower}, the same would be cleared immediately once ${sProSubj} get to know the final outstanding amount.</p>
        
        <p style="text-align: justify; margin: 0 0 10px 0;">Therefore, ${sProSubj} request you to kindly issue ${sProObj} a <strong>No Objection Certificate</strong> to sell ${sProPoss} above-mentioned ${pTypeLower}.</p>
        
        <p style="text-align: justify; margin: 0 0 10px 0;">Hope to receive the same at the earliest.</p>
        
        <div style="margin-top: 40px;">
          <p style="margin: 0 0 10px 0;">Thanking you,</p>
          <table width="100%" cellpadding="0" cellspacing="0" style="margin-top: 20px; border: none; border-collapse: collapse;">
            <tr>
              <td style="border: none;"></td>
              <td align="center" valign="bottom" style="border: none; text-align: center; white-space: nowrap; width: 1%;">
                <span style="white-space: nowrap; font-family: inherit; font-size: inherit;">Yours faithfully,</span>
                ${renderStackedSignatures(sellerName, `(The ${capitalize(sOwner)})`)}
              </td>
            </tr>
          </table>
        </div>

      <!-- ========================================================= -->
      <!-- PAGE BREAK -->
      <!-- ========================================================= -->
      <br clear="all" style="page-break-before: always; mso-break-type: page-break;" />

        <p style="margin: 10px 0 10px 0;">Date: <strong>${execDate}</strong></p>
        <h2 style="text-align: center; text-decoration: underline; font-size: 11pt; margin: 20px 0;">AUTHORITY LETTER</h2>
        
        <p style="text-align: justify; margin: 0 0 10px 0;">${sProSubj} <strong>${sellerName}</strong>, aged- <strong>${sellerAge}</strong> years, having Pan No. <strong>${sellerPan}</strong>,  ${sAdult}, Indian inhabitants, having address at <strong>${data.sellerAddress || "(Seller Address)"}</strong> ${sProSubj} have applied CIDCO for Transfer of <strong>${data.propertyAddress || "(Full Property Address)"}</strong>, to <strong>${purchaserName}</strong>, vide application No. <strong>${data.applicationNo || "______________"}</strong> dt. <strong>${appDate}</strong>.</p>
        
        <p style="text-align: justify; margin: 0 0 10px 0;">However, due to some ${sProPoss} personal reasons, ${sProSubj} ${sAmAre} unable to attend CIDCO office in this matter.</p>
        
        <p style="text-align: justify; margin: 0 0 10px 0;">Therefore, ${sProSubj} have authorized Mr._______________________,address __________________________________________ Telephone No. ___________________ to appear on ${sProPoss} behalf on CIDCO office in this matter to submit ${sProPoss} application and to receive Transfer NOC, Mortgage NOC and all other relevant papers.</p>
        
        <table width="100%" cellpadding="0" cellspacing="0" style="margin-top: 60px; border: none; border-collapse: collapse;">
          <tr>
            <td width="50%" align="left" valign="bottom" style="border: none; text-align: left; white-space: nowrap;">
              <span style="white-space: nowrap; font-family: inherit; font-size: inherit;">Specimen Signature Of Authorized ${sPerson}</span>
              <br><br><br>
              <span style="white-space: nowrap; font-family: inherit; font-size: inherit;">___________________________</span>
            </td>
            <td width="50%" align="center" valign="bottom" style="border: none; text-align: center; white-space: nowrap;">
              ${renderStackedSignatures(sellerName, sLabel)}
            </td>
          </tr>
        </table>
        
        <table width="100%" cellpadding="0" cellspacing="0" style="margin-top: 40px; border: none; border-collapse: collapse;">
          <tr>
            <td style="border: none;"></td>
            <td align="center" valign="bottom" style="border: none; text-align: center; white-space: nowrap; width: 1%;">
              ${renderStackedSignatures(purchaserName, pLabel)}
            </td>
          </tr>
        </table>

      <!-- ========================================================= -->
      <!-- PAGE BREAK -->
      <!-- ========================================================= -->
      <br clear="all" style="page-break-before: always; mso-break-type: page-break;" />

        <table width="100%" cellpadding="0" cellspacing="0" style="margin-top: 10px; margin-bottom: 20px; border: none; border-collapse: collapse;">
          <tr>
            <td width="50%" style="border: none;"></td>
            <td width="50%" align="left" valign="top" style="border: none; text-align: left; font-family: inherit; font-size: inherit;">
              From: <strong>${purchaserName}</strong><br>
              <span style="white-space: pre-wrap;">${data.purchaserAddress || "(Purchaser Address)"}</span><br><br>
              Dated: <strong>${execDate}</strong>
            </td>
          </tr>
        </table>
        
        <div style="margin-bottom: 20px;">
          <p style="margin: 0; text-align: left;">To,</p>
          <p style="margin: 0; text-align: left;">THE ASSISTANT ESTATE OFFICER</p>
          <p style="margin: 0; text-align: left;">CIDCO, KOPARKHAIRANE,</p>
          <p style="margin: 0; text-align: left;">NAVI MUMBAI.</p>
        </div>
        
        <p style="margin: 0 0 10px 0;">Sir,</p>
        <p style="margin: 20px 0; text-align: justify;"><strong>Sub : ${data.propertyAddress || "(Full Property Address)"}.</strong></p>
        
        <p style="text-align: justify; margin: 0 0 10px 0;">With reference to your Sale Permission vide Letter No. CIDCO/AEO/ <strong>${data.cidcoLetterNo || "____________"}</strong> date <strong>${letterDate}</strong> in respect of following <strong>${data.propertyAddress || "(Full Property Address)"}</strong>,</p>
        
        <p style="text-align: justify; margin: 0 0 10px 0;">As ${pProSubj} ${pAmAre} raising loan from <strong>${data.bankName || "M/S.______________________________________"}</strong></p>
        
        <p style="text-align: justify; margin: 0 0 10px 0;">You are requested to grant ${pProObj} the MORTGAGE NOC and oblige.</p>
        <p style="text-align: justify; margin: 0 0 10px 0;">${pProSubj} ${pAmAre} ready and willing to pay the administrative charges for grant of MORTGAGE NOC.</p>
        
        <div style="margin-top: 40px;">
          <p style="margin: 0 0 10px 0;">Thanking you,</p>
          <table width="100%" cellpadding="0" cellspacing="0" style="margin-top: 20px; border: none; border-collapse: collapse;">
            <tr>
              <td style="border: none;"></td>
              <td align="center" valign="bottom" style="border: none; text-align: center; white-space: nowrap; width: 1%;">
                <span style="white-space: nowrap; font-family: inherit; font-size: inherit;">Yours Faithfully,</span>
                ${renderStackedSignatures(purchaserName, pLabel)}
              </td>
            </tr>
          </table>
        </div>

      <!-- ========================================================= -->
      <!-- PAGE BREAK -->
      <!-- ========================================================= -->
      <br clear="all" style="page-break-before: always; mso-break-type: page-break;" />

        <p style="text-align: center; font-weight: bold; margin: 10px 0 10px 0;">APPENDIX -14<br>(For Society's Record)</p>
        <h2 style="text-align: center; font-size: 11pt; margin: 20px 0;">FORM OF NOMINATION APPLICATION<br>TO BE FURNISHED IN ORIGINAL</h2>
        <p style="text-align: center; margin: 0 0 10px 0;">(Under the Bye-Law No. 32)</p>
        
        <div style="margin-bottom: 20px; margin-top: 30px;"> 
          <p style="margin: 0; text-align: left;">To,</p>
          <p style="margin: 0; text-align: left;">The Chairman/Secretary,</p>
          <p style="margin: 0; text-align: left;"><strong>${safeSocietyName}</strong></p>
          <p style="margin: 0; text-align: left; white-space: pre-wrap;">${data.buildingAddress || data.propertyAddress || "(Building Address)"}</p>
        </div>
        
        <p style="margin: 0 0 10px 0;">Sir,</p>
        <p style="text-align: justify; margin: 0 0 10px 0;">1) ${pProSubj} <strong>${purchaserName}</strong> ${pIsAre} ${pMember} <strong>${safeSocietyName}</strong> having registered address at <strong>${data.propertyAddress || "(Full Property Address)"}</strong>,</p>
        
        <p style="text-align: justify; margin: 0 0 10px 0;">2) ${pProSubj} hold the Share Certificate No. <strong>${data.shareCertificateNumber || "(Share Certificate No.)"}</strong>, for ten fully paid up share of Rs.50/- each, bearing distinctive numbers from <strong>${data.shareDistinctiveFrom || "(Share Certificate From)"}</strong>, to <strong>${data.shareDistinctiveTo || "(Share Certificate To.)"}</strong>, under <strong>${data.shareCertificateNumber || "(Share Certificate No.)"}</strong>, issued by the said society to ${pProObj}.</p>
        
        <p style="text-align: justify; margin: 0 0 10px 0;">3) ${pProSubj} also hold the at <strong>${data.propertyAddress || "(Full Property Address)"}</strong>, in the building of the said society.</p>
        
        <p style="text-align: justify; margin: 0 0 10px 0;">4) As provided under Rule 25 of the Maharashtra Co-operative Societies Rules, 1961. ${pProSubj} hereby nominate the person whose particulars are as given below.</p>
        
        <table width="100%" border="1" cellpadding="5" cellspacing="0" style="border-collapse: collapse; margin: 20px 0; font-size: 11pt;">
          <tr>
            <th align="center" style="font-size: 11pt;">Sr. No.</th>
            <th align="center" style="font-size: 11pt;">Name of the Nominee</th>
            <th align="center" style="font-size: 11pt;">Permanent address of the Nominee</th>
            <th align="center" style="font-size: 11pt;">Relationship with the Nominator</th>
            <th align="center" style="font-size: 11pt;">Share of each Nominees (percentage)</th>
            <th align="center" style="font-size: 11pt;">Date of Birth Of the Nominee if the Nominee Is a Minor</th>
          </tr>
          <tr><td align="center">1)</td><td></td><td></td><td></td><td></td><td></td></tr>
          <tr><td align="center">2)</td><td></td><td></td><td></td><td></td><td></td></tr>
          <tr><td align="center">3)</td><td></td><td></td><td></td><td></td><td></td></tr>
        </table>
        
        <p style="text-align: justify; margin: 0 0 10px 0;">5) As provided under section 30 of the Maharashtra Co-operative Societies Act. 1960 on ${pProPoss} death, the shares mentioned above should please be transferred to the name of the above mentioned nominee, on his the complying with the provisions of the Bye-laws of the Society for the membership.<br>
        <strong>OR</strong><br>
        6) As provided under section 30 of the Maharashtra Co-operative Societies Act. 1960 and the Bye-laws of the Society, ${pProSubj} state on ${pProPoss} death, the shares mentioned above and ${pProPoss} interest of the ${pTypeLower}, the details of which are given above, should be transferred to Mr/Mrs...... the first-named nominee on his/her complying with the provisions of the Bye-laws of the Society regarding requirements of admission to membership, indemnifying the Society, against any claims made to the said shares and ${pProPoss} interest in the said ${pTypeLower} by the other Nominee/Nominees.</p>
        
        <p style="text-align: justify; margin: 0 0 10px 0;">7) As Mr/Mrs.... the Nominee at Sr. No. ______ is the minor, ${pProSubj} hereby appoint Mr /Mrs..... as the guardian of the minor to represent the minor-nominee in the matters connected with this nomination.</p>
        
        <table width="100%" cellpadding="0" cellspacing="0" style="margin-top: 40px; border: none; border-collapse: collapse;">
          <tr>
            <td width="50%" align="left" valign="bottom" style="border: none; text-align: left; white-space: nowrap;">
              <span style="white-space: nowrap; font-family: inherit; font-size: inherit;">Place : <strong>${place}</strong></span><br>
              <span style="white-space: nowrap; font-family: inherit; font-size: inherit;">Date : <strong>${execDate}</strong></span>
            </td>
            <td width="50%" align="center" valign="bottom" style="border: none; text-align: center; white-space: nowrap;">
              ${renderStackedSignatures(purchaserName, `Signature of the Nominator Member`)}
            </td>
          </tr>
        </table>
        
        <p style="margin-top: 40px; text-align: left;"><strong>Witnesses :</strong></p>
        <p style="text-align: left; margin: 0 0 10px 0;">Name and Addresses of Witnesses : ________________________________________ Signature of the Witness</p>
        <p style="text-align: left; margin: 0 0 10px 0;">1) Shri/Shrimati . ________________________________________ Address ...________________________________________</p>
        <p style="text-align: left; margin: 0 0 10px 0;">2) Shri/Shrimati ________________________________________ Address ________________________________________</p>
        
        <div style="margin-top: 50px; padding-top: 30px;">
          <p style="text-align: left; margin: 0;">Place : <strong>${place}</strong></p>
          <p style="text-align: left; margin: 10px 0 0 0;">Date : <strong>${execDate}</strong></p>
          <br>
          <p style="text-align: justify; margin: 0 0 10px 0;">The Nomination Application was placed in the meeting of the Managing Committee of the society held on <strong>${execDate}</strong>.</p>
          <p style="text-align: left; margin: 0 0 10px 0;">And the same was accepted / rejected.</p>
          
          <table width="100%" cellpadding="0" cellspacing="0" style="margin-top: 60px; border: none; border-collapse: collapse;">
            <tr>
              <td align="left" valign="bottom" style="border: none; text-align: left; white-space: nowrap;">
                <span style="white-space: nowrap; font-family: inherit; font-size: inherit;">Date : <strong>${execDate}</strong></span>
              </td>
              <td align="right" valign="bottom" style="border: none; text-align: right; white-space: nowrap; width: 1%;">
                <span style="white-space: nowrap; font-family: inherit; font-size: inherit;">Hon. Secretary</span>
                <br><br><br>
                <span style="white-space: nowrap; font-family: inherit; font-size: inherit;">___________________________</span><br>
                <strong style="white-space: nowrap; font-family: inherit; font-size: inherit;">${safeSocietyName}</strong>
              </td>
            </tr>
          </table>
          
          <p style="margin-top: 40px; text-align: left;">Received the Nomination Application duly accepted in Original.</p>
          <p style="margin-top: 40px; text-align: left;">________________________________________<br>Signature of the Nomination Member</p>
          <p style="font-size: 11pt; margin-top: 10px; text-align: left;">* Strike out which is not applicable.</p>
        </div>

      <!-- ========================================================= -->
      <!-- PAGE BREAK -->
      <!-- ========================================================= -->
      <br clear="all" style="page-break-before: always; mso-break-type: page-break;" />

        <p style="text-align: center; font-weight: bold; margin: 10px 0 10px 0;">APPENDIX -14<br>(For Society's Record)</p>
        <h2 style="text-align: center; font-size: 11pt; margin: 20px 0;">FORM OF NOMINATION APPLICATION<br>TO BE FURNISHED IN DUPLICATE</h2>
        <p style="text-align: center; margin: 0 0 10px 0;">(Under the Bye-Law No. 32)</p>
        
        <div style="margin-bottom: 20px; margin-top: 30px;"> 
          <p style="margin: 0; text-align: left;">To,</p>
          <p style="margin: 0; text-align: left;">The Chairman/Secretary,</p>
          <p style="margin: 0; text-align: left;"><strong>${safeSocietyName}</strong></p>
          <p style="margin: 0; text-align: left; white-space: pre-wrap;">${data.buildingAddress || data.propertyAddress || "(Building Address)"}</p>
        </div>
        
        <p style="margin: 0 0 10px 0;">Sir,</p>
        <p style="text-align: justify; margin: 0 0 10px 0;">1) ${pProSubj} <strong>${purchaserName}</strong> ${pIsAre} ${pMember} <strong>${safeSocietyName}</strong> having registered address at <strong>${data.propertyAddress || "(Full Property Address)"}</strong>,</p>
        
        <p style="text-align: justify; margin: 0 0 10px 0;">2) ${pProSubj} hold the Share Certificate No. <strong>${data.shareCertificateNumber || "(Share Certificate No.)"}</strong>, for ten fully paid up share of Rs.50/- each, bearing distinctive numbers from <strong>${data.shareDistinctiveFrom || "(Share Certificate From)"}</strong>, to <strong>${data.shareDistinctiveTo || "(Share Certificate To.)"}</strong>, under <strong>${data.shareCertificateNumber || "(Share Certificate No.)"}</strong>, issued by the said society to ${pProObj}.</p>
        
        <p style="text-align: justify; margin: 0 0 10px 0;">3) ${pProSubj} also hold the at <strong>${data.propertyAddress || "(Full Property Address)"}</strong>, in the building of the said society.</p>
        
        <p style="text-align: justify; margin: 0 0 10px 0;">4) As provided under Rule 25 of the Maharashtra Co-operative Societies Rules, 1961. ${pProSubj} hereby nominate the person whose particulars are as given below.</p>
        
        <table width="100%" border="1" cellpadding="5" cellspacing="0" style="border-collapse: collapse; margin: 20px 0; font-size: 11pt;">
          <tr>
            <th align="center" style="font-size: 11pt;">Sr. No.</th>
            <th align="center" style="font-size: 11pt;">Name of the Nominee</th>
            <th align="center" style="font-size: 11pt;">Permanent address of the Nominee</th>
            <th align="center" style="font-size: 11pt;">Relationship with the Nominator</th>
            <th align="center" style="font-size: 11pt;">Share of each Nominees (percentage)</th>
            <th align="center" style="font-size: 11pt;">Date of Birth Of the Nominee if the Nominee Is a Minor</th>
          </tr>
          <tr><td align="center">1)</td><td></td><td></td><td></td><td></td><td></td></tr>
          <tr><td align="center">2)</td><td></td><td></td><td></td><td></td><td></td></tr>
          <tr><td align="center">3)</td><td></td><td></td><td></td><td></td><td></td></tr>
        </table>
        
        <p style="text-align: justify; margin: 0 0 10px 0;">5) As provided under section 30 of the Maharashtra Co-operative Societies Act. 1960 on ${pProPoss} death, the shares mentioned above should please be transferred to the name of the above mentioned nominee, on his the complying with the provisions of the Bye-laws of the Society for the membership.<br>
        <strong>OR</strong><br>
        6) As provided under section 30 of the Maharashtra Co-operative Societies Act. 1960 and the Bye-laws of the Society, ${pProSubj} state on ${pProPoss} death, the shares mentioned above and ${pProPoss} interest of the ${pTypeLower}, the details of which are given above, should be transferred to Mr/Mrs...... the first-named nominee on his/her complying with the provisions of the Bye-laws of the Society regarding requirements of admission to membership, indemnifying the Society, against any claims made to the said shares and ${pProPoss} interest in the said ${pTypeLower} by the other Nominee/Nominees.</p>
        
        <p style="text-align: justify; margin: 0 0 10px 0;">7) As Mr/Mrs.... the Nominee at Sr. No. ______ is the minor, ${pProSubj} hereby appoint Mr /Mrs..... as the guardian of the minor to represent the minor-nominee in the matters connected with this nomination.</p>
        
        <table width="100%" cellpadding="0" cellspacing="0" style="margin-top: 40px; border: none; border-collapse: collapse;">
          <tr>
            <td width="50%" align="left" valign="bottom" style="border: none; text-align: left; white-space: nowrap;">
              <span style="white-space: nowrap; font-family: inherit; font-size: inherit;">Place : <strong>${place}</strong></span><br>
              <span style="white-space: nowrap; font-family: inherit; font-size: inherit;">Date : <strong>${execDate}</strong></span>
            </td>
            <td width="50%" align="center" valign="bottom" style="border: none; text-align: center; white-space: nowrap;">
              ${renderStackedSignatures(purchaserName, `Signature of the Nominator Member`)}
            </td>
          </tr>
        </table>
        
        <p style="margin-top: 40px; text-align: left;"><strong>Witnesses :</strong></p>
        <p style="text-align: left; margin: 0 0 10px 0;">Name and Addresses of Witnesses : ________________________________________ Signature of the Witness</p>
        <p style="text-align: left; margin: 0 0 10px 0;">1) Shri/Shrimati . ________________________________________ Address ...________________________________________</p>
        <p style="text-align: left; margin: 0 0 10px 0;">2) Shri/Shrimati ________________________________________ Address ________________________________________</p>
        
        <div style="margin-top: 50px; padding-top: 30px;">
          <p style="text-align: left; margin: 0;">Place : <strong>${place}</strong></p>
          <p style="text-align: left; margin: 10px 0 0 0;">Date : <strong>${execDate}</strong></p>
          <br>
          <p style="text-align: justify; margin: 0 0 10px 0;">The Nomination Application was placed in the meeting of the Managing Committee of the society held on <strong>${execDate}</strong>.</p>
          <p style="text-align: left; margin: 0 0 10px 0;">And the same was accepted / rejected.</p>
          
          <table width="100%" cellpadding="0" cellspacing="0" style="margin-top: 60px; border: none; border-collapse: collapse;">
            <tr>
              <td align="left" valign="bottom" style="border: none; text-align: left; white-space: nowrap;">
                <span style="white-space: nowrap; font-family: inherit; font-size: inherit;">Date : <strong>${execDate}</strong></span>
              </td>
              <td align="right" valign="bottom" style="border: none; text-align: right; white-space: nowrap; width: 1%;">
                <span style="white-space: nowrap; font-family: inherit; font-size: inherit;">Hon. Secretary</span>
                <br><br><br>
                <span style="white-space: nowrap; font-family: inherit; font-size: inherit;">___________________________</span><br>
                <strong style="white-space: nowrap; font-family: inherit; font-size: inherit;">${safeSocietyName}</strong>
              </td>
            </tr>
          </table>
          
          <p style="margin-top: 40px; text-align: left;">Received the Nomination Application duly accepted in duplicate.</p>
          <p style="margin-top: 40px; text-align: left;">________________________________________<br>Signature of the Nomination Member</p>
          <p style="font-size: 11pt; margin-top: 10px; text-align: left;">* Strike out which is not applicable.</p>
        </div>

      <!-- ========================================================= -->
      <!-- PAGE BREAK -->
      <!-- ========================================================= -->
      <br clear="all" style="page-break-before: always; mso-break-type: page-break;" />

        <p style="text-align: center; font-weight: bold; margin: 10px 0 10px 0;">APPENDIX -14<br>(For Society's Record)</p>
        <h2 style="text-align: center; font-size: 11pt; margin: 20px 0;">FORM OF NOMINATION APPLICATION<br>TO BE FURNISHED IN TRIPLICATE</h2>
        <p style="text-align: center; margin: 0 0 10px 0;">(Under the Bye-Law No. 32)</p>
        
        <div style="margin-bottom: 20px; margin-top: 30px;">
          <p style="margin: 0; text-align: left;">To,</p>
          <p style="margin: 0; text-align: left;">The Chairman/Secretary,</p>
          <p style="margin: 0; text-align: left;"><strong>${safeSocietyName}</strong></p>
          <p style="margin: 0; text-align: left; white-space: pre-wrap;">${data.buildingAddress || data.propertyAddress || "(Building Address)"}</p>
        </div>
        
        <p style="margin: 0 0 10px 0;">Sir,</p>
        <p style="text-align: justify; margin: 0 0 10px 0;">1) ${pProSubj} <strong>${purchaserName}</strong> ${pIsAre} ${pMember} <strong>${safeSocietyName}</strong> having registered address at <strong>${data.propertyAddress || "(Full Property Address)"}</strong>,</p>
        
        <p style="text-align: justify; margin: 0 0 10px 0;">2) ${pProSubj} hold the Share Certificate No. <strong>${data.shareCertificateNumber || "(Share Certificate No.)"}</strong>, for ten fully paid up share of Rs.50/- each, bearing distinctive numbers from <strong>${data.shareDistinctiveFrom || "(Share Certificate From)"}</strong>, to <strong>${data.shareDistinctiveTo || "(Share Certificate To.)"}</strong>, under <strong>${data.shareCertificateNumber || "(Share Certificate No.)"}</strong>, issued by the said society to ${pProObj}.</p>
        
        <p style="text-align: justify; margin: 0 0 10px 0;">3) ${pProSubj} also hold the at <strong>${data.propertyAddress || "(Full Property Address)"}</strong>, in the building of the said society.</p>
        
        <p style="text-align: justify; margin: 0 0 10px 0;">4) As provided under Rule 25 of the Maharashtra Co-operative Societies Rules, 1961. ${pProSubj} hereby nominate the person whose particulars are as given below.</p>
        
        <table width="100%" border="1" cellpadding="5" cellspacing="0" style="border-collapse: collapse; margin: 20px 0; font-size: 11pt;">
          <tr>
            <th align="center" style="font-size: 11pt;">Sr. No.</th>
            <th align="center" style="font-size: 11pt;">Name of the Nominee</th>
            <th align="center" style="font-size: 11pt;">Permanent address of the Nominee</th>
            <th align="center" style="font-size: 11pt;">Relationship with the Nominator</th>
            <th align="center" style="font-size: 11pt;">Share of each Nominees (percentage)</th>
            <th align="center" style="font-size: 11pt;">Date of Birth Of the Nominee if the Nominee Is a Minor</th>
          </tr>
          <tr><td align="center">1)</td><td></td><td></td><td></td><td></td><td></td></tr>
          <tr><td align="center">2)</td><td></td><td></td><td></td><td></td><td></td></tr>
          <tr><td align="center">3)</td><td></td><td></td><td></td><td></td><td></td></tr>
        </table>
        
        <p style="text-align: justify; margin: 0 0 10px 0;">5) As provided under section 30 of the Maharashtra Co-operative Societies Act. 1960 on ${pProPoss} death, the shares mentioned above should please be transferred to the name of the above mentioned nominee, on his the complying with the provisions of the Bye-laws of the Society for the membership.<br>
        <strong>OR</strong><br>
        6) As provided under section 30 of the Maharashtra Co-operative Societies Act. 1960 and the Bye-laws of the Society, ${pProSubj} state on ${pProPoss} death, the shares mentioned above and ${pProPoss} interest of the ${pTypeLower}, the details of which are given above, should be transferred to Mr/Mrs...... the first-named nominee on his/her complying with the provisions of the Bye-laws of the Society regarding requirements of admission to membership, indemnifying the Society, against any claims made to the said shares and ${pProPoss} interest in the said ${pTypeLower} by the other Nominee/Nominees.</p>
        
        <p style="text-align: justify; margin: 0 0 10px 0;">7) As Mr/Mrs.... the Nominee at Sr. No. ______ is the minor, ${pProSubj} hereby appoint Mr /Mrs..... as the guardian of the minor to represent the minor-nominee in the matters connected with this nomination.</p>
        
        <table width="100%" cellpadding="0" cellspacing="0" style="margin-top: 40px; border: none; border-collapse: collapse;">
          <tr>
            <td width="50%" align="left" valign="bottom" style="border: none; text-align: left; white-space: nowrap;">
              <span style="white-space: nowrap; font-family: inherit; font-size: inherit;">Place : <strong>${place}</strong></span><br>
              <span style="white-space: nowrap; font-family: inherit; font-size: inherit;">Date : <strong>${execDate}</strong></span>
            </td>
            <td width="50%" align="center" valign="bottom" style="border: none; text-align: center; white-space: nowrap;">
              ${renderStackedSignatures(purchaserName, `Signature of the Nominator Member`)}
            </td>
          </tr>
        </table>
        
        <p style="margin-top: 40px; text-align: left;"><strong>Witnesses :</strong></p>
        <p style="text-align: left; margin: 0 0 10px 0;">Name and Addresses of Witnesses : ________________________________________ Signature of the Witness</p>
        <p style="text-align: left; margin: 0 0 10px 0;">1) Shri/Shrimati . ________________________________________ Address ...________________________________________</p>
        <p style="text-align: left; margin: 0 0 10px 0;">2) Shri/Shrimati ________________________________________ Address ________________________________________</p>
        
        <div style="margin-top: 50px; padding-top: 30px;">
          <p style="text-align: left; margin: 0;">Place : <strong>${place}</strong></p>
          <p style="text-align: left; margin: 10px 0 0 0;">Date : <strong>${execDate}</strong></p>
          <br>
          <p style="text-align: justify; margin: 0 0 10px 0;">The Nomination Application was placed in the meeting of the Managing Committee of the society held on <strong>${execDate}</strong>.</p>
          <p style="text-align: left; margin: 0 0 10px 0;">And the same was accepted / rejected.</p>
          
          <table width="100%" cellpadding="0" cellspacing="0" style="margin-top: 60px; border: none; border-collapse: collapse;">
            <tr>
              <td align="left" valign="bottom" style="border: none; text-align: left; white-space: nowrap;">
                <span style="white-space: nowrap; font-family: inherit; font-size: inherit;">Date : <strong>${execDate}</strong></span>
              </td>
              <td align="right" valign="bottom" style="border: none; text-align: right; white-space: nowrap; width: 1%;">
                <span style="white-space: nowrap; font-family: inherit; font-size: inherit;">Hon. Secretary</span>
                <br><br><br>
                <span style="white-space: nowrap; font-family: inherit; font-size: inherit;">___________________________</span><br>
                <strong style="white-space: nowrap; font-family: inherit; font-size: inherit;">${safeSocietyName}</strong>
              </td>
            </tr>
          </table>
          
          <p style="margin-top: 40px; text-align: left;">Received the Nomination Application duly accepted in Triplicate.</p>
          <p style="margin-top: 40px; text-align: left;">________________________________________<br>Signature of the Nomination Member</p>
          <p style="font-size: 11pt; margin-top: 10px; text-align: left;">* Strike out which is not applicable.</p>
        </div>

      <!-- ========================================================= -->
      <!-- PAGE BREAK -->
      <!-- ========================================================= -->
      <br clear="all" style="page-break-before: always; mso-break-type: page-break;" />

        <p style="text-align: center; font-weight: bold; margin: 10px 0 10px 0;">APPENDIX -20(1)</p>
        <p style="text-align: center; margin: 0 0 10px 0;">(Under the Bye-law No.38(a)</p>
        <p style="text-align: center; font-weight: bold; margin: 20px 0 10px 0;">A form of Notice of intention of ${sMemberLabel} to transfer ${sHisTheir} Shares and interest in the Capital/Property of the Society.</p>
        
        <table width="100%" cellpadding="0" cellspacing="0" style="margin: 30px 0 20px 0; border: none; border-collapse: collapse;">
          <tr>
            <td width="50%" style="border: none;"></td>
            <td width="50%" align="left" valign="top" style="border: none; text-align: left; font-family: inherit; font-size: inherit;">
              <strong>${sellerName}</strong><br>
              <span style="white-space: pre-wrap;">${data.sellerAddress || "(SELLER ADDRESS)"}</span><br><br>
              Dated : <strong>${execDate}</strong>
            </td>
          </tr>
        </table>
        
        <div style="margin-bottom: 20px;">
          <p style="margin: 0; text-align: left;">To,</p>
          <p style="margin: 0; text-align: left;">The Chairman/Secretary,</p>
          <p style="margin: 0; text-align: left;"><strong>${safeSocietyName}</strong></p>
          <p style="margin: 0; text-align: left; white-space: pre-wrap;">${data.buildingAddress || data.propertyAddress || "(Building Address)"}</p>
        </div>
        
        <p style="text-align: left; margin: 20px 0 10px 0;">Sir,</p>
        <p style="text-align: justify; margin: 0 0 10px 0;">${sProSubj} <strong>${sellerName}</strong>, ${sIsAre} the ${sMember} of the at <strong>${data.propertyAddress || "(Full Property Address)"}</strong>, and is ten Shares of Rs.50/- each, bearing distinctive numbers from <strong>${data.shareDistinctiveFrom || "(Share Certificate From)"}</strong>, to <strong>${data.shareDistinctiveTo || "(Share Certificate To.)"}</strong>, under Share Certificate No. <strong>${data.shareCertificateNumber || "(Share Certificate No.)"}</strong>, issued in ${sHisTheir} favour by the said Society and the at <strong>${data.propertyAddress || "(Full Property Address)"}</strong>, in the building of the society, numbered/known as <strong>${safeSocietyName}</strong>, hereby give you notice as required under Rule 24 of the Maharashtra Co-operative Societies Rules, 1961, as under.</p>
        
        <p style="text-align: justify; margin: 0 0 10px 0;">${sProSubj} <strong>${sellerName}</strong>, intend to transfer ${sProPoss} shares and ${sProPoss} right, title and interest in the ${pTypeTitle} in the building of the Society and ${sProPoss} interest in the capital of the society to <strong>${purchaserName}</strong>, for consideration of <strong>${considerationText}</strong></p>
        
        <p style="text-align: left; margin: 0 0 10px 0;">The consent of the ${pTransferee} is enclosed.</p>
        
        <table width="100%" cellpadding="0" cellspacing="0" style="margin-top: 60px; border: none; border-collapse: collapse;">
          <tr>
            <td width="50%" align="left" valign="bottom" style="border: none; text-align: left; white-space: nowrap;">
              <span style="white-space: nowrap; font-family: inherit; font-size: inherit;">Place : <strong>${place}</strong></span><br>
              <span style="white-space: nowrap; font-family: inherit; font-size: inherit;">Date : <strong>${execDate}</strong></span>
              <br><br>
              <span style="white-space: nowrap; font-family: inherit; font-size: inherit;">Encl : Consent letter from the ${pTransferee}</span>
            </td>
            <td width="50%" align="center" valign="bottom" style="border: none; text-align: center; white-space: nowrap;">
              <span style="white-space: nowrap; font-family: inherit; font-size: inherit;">Yours faithfully</span>
              ${renderStackedSignatures(sellerName)}
            </td>
          </tr>
        </table>

      <!-- ========================================================= -->
      <!-- PAGE BREAK -->
      <!-- ========================================================= -->
      <br clear="all" style="page-break-before: always; mso-break-type: page-break;" />

        <p style="text-align: center; font-weight: bold; margin: 10px 0 10px 0;">APPENDIX - 20(2)</p>
        <p style="text-align: center; margin: 0 0 10px 0;">[Under the Bye-law No.38 (a)]</p>
        <p style="text-align: center; font-weight: bold; margin: 20px 0 10px 0;">A form of letter of consent of the proposed ${pTransferee} for the transfer of the shares and interest of the ${sMember} (${sTransferor}) to ${pProObj} (${pTransferee})</p>
        
        <table width="100%" cellpadding="0" cellspacing="0" style="margin: 30px 0 20px 0; border: none; border-collapse: collapse;">
          <tr>
            <td width="50%" style="border: none;"></td>
            <td width="50%" align="left" valign="top" style="border: none; text-align: left; font-family: inherit; font-size: inherit;">
              <strong>${purchaserName}</strong><br>
              <span style="white-space: pre-wrap;">${data.purchaserAddress || "(PURCHASER ADDRESS)"}</span><br><br>
              Dated : <strong>${execDate}</strong>
            </td>
          </tr>
        </table>
        
        <div style="margin-bottom: 20px;">
          <p style="margin: 0; text-align: left;">To,</p>
          <p style="margin: 0; text-align: left;">The Chairman/Secretary,</p>
          <p style="margin: 0; text-align: left;"><strong>${safeSocietyName}</strong></p>
          <p style="margin: 0; text-align: left; white-space: pre-wrap;">${data.buildingAddress || data.propertyAddress || "(Building Address)"}</p>
        </div>
        
        <p style="text-align: left; margin: 20px 0 10px 0;">Sir,</p>
        <p style="text-align: justify; margin: 0 0 10px 0;"><strong>${sellerName}</strong>, ${capitalize(sMember)} at <strong>${data.propertyAddress || "(Full Property Address)"}</strong>, proposes to transfer ${sHisTheir} shares and interest in the capital/property of the Society to ${pProObj}.</p>
        
        <p style="text-align: justify; margin: 0 0 10px 0;">${pProSubj} hereby give ${pProPoss} consent for the proposed transfer of shares and interest <strong>${purchaserName}</strong>, in the capital/property to ${pProObj} as required under Rule 24(1) {b) of the Maharashtra Co-Operative Housing Societies Rules 1961.</p>
        
        <p style="text-align: left; margin: 0 0 10px 0;">${capitalize(pProPoss)} name and address is as under:<br>
        <strong>${purchaserName}</strong><br>
        <strong>${data.purchaserAddress || "(PURCHASER ADDRESS.)"}</strong></p>
        
        <table width="100%" cellpadding="0" cellspacing="0" style="margin-top: 60px; border: none; border-collapse: collapse;">
          <tr>
            <td style="border: none;"></td>
            <td align="center" valign="bottom" style="border: none; text-align: center; white-space: nowrap; width: 1%;">
              <span style="white-space: nowrap; font-family: inherit; font-size: inherit;">Yours faithfully</span>
              ${renderStackedSignatures(purchaserName)}
            </td>
          </tr>
        </table>

      <!-- ========================================================= -->
      <!-- PAGE BREAK -->
      <!-- ========================================================= -->
      <br clear="all" style="page-break-before: always; mso-break-type: page-break;" />

        <p style="text-align: center; font-weight: bold; margin: 10px 0 10px 0;">APPENDIX-21</p>
        <p style="text-align: center; margin: 0 0 10px 0;">[Under bye-law No.38(e)(i)]</p>
        <p style="text-align: center; font-weight: bold; margin: 20px 0 10px 0;">Form of application for transfer of shares and interest in the Capital Property of the Society by the Proposed ${sTransferor} (being an ${isMultiSeller ? "individuals" : "individual"})</p>
        
        <table width="100%" cellpadding="0" cellspacing="0" style="margin: 30px 0 20px 0; border: none; border-collapse: collapse;">
          <tr>
            <td width="50%" style="border: none;"></td>
            <td width="50%" align="left" valign="top" style="border: none; text-align: left; font-family: inherit; font-size: inherit;">
              <strong>${sellerName}</strong><br>
              <span style="white-space: pre-wrap;">${data.sellerAddress || "(SELLER ADDRESS)"}</span><br><br>
              Dated : <strong>${execDate}</strong>
            </td>
          </tr>
        </table>
        
        <div style="margin-bottom: 20px;">
          <p style="margin: 0; text-align: left;">To,</p>
          <p style="margin: 0; text-align: left;">The Chairman/Secretary,</p>
          <p style="margin: 0; text-align: left;"><strong>${safeSocietyName}</strong></p>
          <p style="margin: 0; text-align: left; white-space: pre-wrap;">${data.buildingAddress || data.propertyAddress || "(Building Address)"}</p>
        </div>
        
        <p style="text-align: left; margin: 20px 0 10px 0;">Sir</p>
        <p style="text-align: justify; margin: 0 0 10px 0;">${sProSubj} <strong>${sellerName}</strong>, ${sIsAre} the ${sMember} of the <strong>${data.propertyAddress || "(Full Property Address)"}</strong> and ten Shares of Rs.50/- each, bearing distinctive numbers from <strong>${data.shareDistinctiveFrom || "(Share Certificate From)"}</strong>, to <strong>${data.shareDistinctiveTo || "(Share Certificate To.)"}</strong>, under Share Certificate No. <strong>${data.shareCertificateNumber || "(Share Certificate No.)"}</strong> and holding the at <strong>${data.propertyAddress || "(Full Property Address)"}</strong> the building of the said Society numbered/known as <strong>${safeSocietyName}</strong>.</p>
        
        <p style="text-align: justify; margin: 0 0 10px 0;">2. ${sProSubj} had given you notice of ${sProPoss} intention to transfer the said shares and ${sProPoss} interest in the capital/ property of the Society on <strong>${execDate}</strong> as required under Rule 24 (l)(b) of the Maharashtra Co-Operative Societies Rules 1961. along with the consent of the proposed ${pTransferee}.</p>
        
        <p style="text-align: justify; margin: 0 0 10px 0;">3. ${sProSubj} enclose herewith the application in the prescribed from for membership of the said society by the proposed ${pTransferee}.</p>
        
        <p style="text-align: justify; margin: 0 0 10px 0;">4. ${sProSubj} remit herewith the transfer fee of Rs.500/- (Rupees Five Hundred Only). ${sProSubj} also remit herewith the amount of the premium of Rs.__________________/-(Rupees__________________________________ ONLY), as provided under bye-law No.38 (e)(ix) of the bye-laws of the Society.</p>
        
        <p style="text-align: justify; margin: 0 0 10px 0;">5. ${sProSubj} state that the said shares and the interest in the capital/property of the said society have been held by ${sProObj} for a period of not less than a year.</p>
        
        <p style="text-align: justify; margin: 0 0 10px 0;">6. ${sProSubj} further state that the liabilities due to the said society by ${sProObj}, as on the date of this application have been fully paid by ${sProObj}. ${sProSubj} also undertake to pay the liabilities which may become due till the transfer application is approved by the Society.</p>
        
        <p style="text-align: justify; margin: 0 0 10px 0;">7. ${sProSubj} hereby undertake to discharge any liabilities to the said society, which related to the period of ${sProPoss} memberships with the said society and have become payable by ${sProObj} after cessation of ${sProPoss} memberships due to any demand made by the local authority, Government or by any other authority on any account, after cessation of ${sProPoss} memberships.</p>
        
        <p style="text-align: left; margin: 0 0 10px 0;">8. ${sProSubj} propose to transfer the said shares and ${sProPoss} interest in the capital/property of the said society on the following grounds :<br>
        (i) __________________________________________________________________<br>
        (ii) __________________________________________________________________<br>
        (iii) __________________________________________________________________</p>
        
        <p style="text-align: justify; margin: 0 0 10px 0;">9. ${sProSubj} furnish herewith the declaration, in the prescribed form on Rs.10/- stamp paper about non-holding of any vacant land or land with a building in any Urban Agglomeration, specified under the urban land {Ceiling and Regulation)Act 1976, the area of which exceeds 500 Sq. Mtrs.</p>
        
        <p style="text-align: justify; margin: 0 0 10px 0;">10. ${sProSubj} also furnish herewith the undertaking in the prescribed form, on Rs.20/- stamp paper, about the registration of the transfer as required under Section 269 AB of the Income-tax Act.</p>
        
        <p style="text-align: justify; margin: 0 0 10px 0;">11. ${sProSubj} request you to approve the proposed transfer and inform ${sProObj} accordingly.</p>
        
        <table width="100%" cellpadding="0" cellspacing="0" style="margin-top: 60px; border: none; border-collapse: collapse;">
          <tr>
            <td style="border: none;"></td>
            <td align="center" valign="bottom" style="border: none; text-align: center; white-space: nowrap; width: 1%;">
              <span style="white-space: nowrap; font-family: inherit; font-size: inherit;">Yours faithfully</span>
              ${renderStackedSignatures(sellerName)}
            </td>
          </tr>
        </table>

      <!-- ========================================================= -->
      <!-- PAGE BREAK -->
      <!-- ========================================================= -->
      <br clear="all" style="page-break-before: always; mso-break-type: page-break;" />

        <p style="text-align: center; font-weight: bold; margin: 10px 0 10px 0;">APPENDIX-23</p>
        <p style="text-align: center; margin: 0 0 10px 0;">[Under bye-law No.38 (e) (ii)]</p>
        <p style="text-align: center; font-weight: bold; margin: 20px 0 10px 0;">Form of application for membership of the Society by the Proposed ${pTransferee} (being an ${pIndividual})</p>
        
        <table width="100%" cellpadding="0" cellspacing="0" style="margin: 30px 0 20px 0; border: none; border-collapse: collapse;">
          <tr>
            <td width="50%" style="border: none;"></td>
            <td width="50%" align="left" valign="top" style="border: none; text-align: left; font-family: inherit; font-size: inherit;">
              <strong>${purchaserName}</strong><br>
              <span style="white-space: pre-wrap;">${data.purchaserAddress || "(PURCHASER ADDRESS)"}</span><br><br>
              Dated : <strong>${execDate}</strong>
            </td>
          </tr>
        </table>
        
        <div style="margin-bottom: 20px;">
          <p style="margin: 0; text-align: left;">To,</p>
          <p style="margin: 0; text-align: left;">The Chairman/Secretary,</p>
          <p style="margin: 0; text-align: left;"><strong>${safeSocietyName}</strong></p>
          <p style="margin: 0; text-align: left; white-space: pre-wrap;">${data.buildingAddress || data.propertyAddress || "(Building Address)"}</p>
        </div>
        
        <p style="text-align: left; margin: 20px 0 10px 0;">Sir</p>
        <p style="text-align: justify; margin: 0 0 10px 0;">${pProSubj} <strong>${purchaserName}</strong>, intend to become a ${pMember} of the <strong>${data.propertyAddress || "(Full Property Address)"}</strong>, by transfer of the ten Shares of Rs.50/- each, bearing distinctive numbers from <strong>${data.shareDistinctiveFrom || "(Share Certificate From)"}</strong>, to <strong>${data.shareDistinctiveTo || "(Share Certificate To.)"}</strong>, under Share Certificate No. <strong>${data.shareCertificateNumber || "(Share Certificate No.)"}</strong> held by <strong>${sellerName}</strong>, the ${sMember} of the said society and their interest in <strong>${data.propertyAddress || "(Full Property Address)"}</strong>,in the building of the said society, numbered known as <strong>${safeSocietyName}</strong>., held by the said <strong>${sellerName}</strong>, ${capitalize(pProPoss)} name.</p>
        
        <p style="text-align: justify; margin: 0 0 10px 0;">2. ${pProSubj} had given ${pProPoss} consent to the Proposed transfer of the said shares and the interest of the said ${sTransferor} in the Capital/Property of the said society to ${pProObj} on <strong>${execDate}</strong></p>
        
        <p style="text-align: justify; margin: 0 0 10px 0;">3. ${pProSubj} now make this application for membership of the said society and for transfer of the said shares and the interest of the said ${sTransferor} in the capital/property of the said society to ${pProPoss} name.</p>
        
        <p style="text-align: justify; margin: 0 0 10px 0;">4. The particulars for the proposed of consideration of ${pProPoss} application for membership of The <strong>${safeSocietyName}</strong>. are given below :</p>
        <div style="margin-left: 20px;">
          <p style="text-align: left; margin: 0 0 5px 0;">Age : ---</p>
          <p style="text-align: left; margin: 0 0 5px 0;">Occupation : Business</p>
          <p style="text-align: left; margin: 0 0 5px 0;">Monthly Income : Rs. _________________</p>
          <p style="text-align: left; margin: 0 0 5px 0;">Office Address : __________________________________________________</p>
          <p style="text-align: left; margin: 0 0 5px 0;">Residing at : <strong>${data.purchaserAddress || "(Purchaser Address)"}</strong></p>
        </div>
        
        <p style="text-align: justify; margin: 10px 0;">5. ${pProSubj} remit herewith the entrance fee of Rs. 100/-(Rupees One Hundred Only).</p>
        
        <p style="text-align: justify; margin: 0 0 10px 0;">6. ${pProSubj} declare that there is no ${pTypeTitle} owned by ${pProObj} of the members of ${pProPoss} family the person dependent on ${pProObj} in the area of the operation of Society.<br>
        <strong>OR</strong><br>
        ${pProSubj} give below the particulars of the ${pTypeTitle} owned by ${pProObj} any of the members of ${pProPoss} family the persons dependent on ${pProObj}, in the area of the society.</p>
        
        <table width="100%" border="1" cellpadding="5" cellspacing="0" style="border-collapse: collapse; margin: 20px 0; font-size: 11pt;">
          <tr>
            <th align="center" style="font-size: 11pt;">S. no</th>
            <th align="center" style="font-size: 11pt;">Name of the person</th>
            <th align="center" style="font-size: 11pt;">Particulars of the Plot's/${pTypeTitle} owned by ${pProObj} or ${pProPoss} family the person dependant on ${pProObj} in the area of operation of the Society</th>
            <th align="center" style="font-size: 11pt;">Location of the Plot/${pTypeTitle} house</th>
            <th align="center" style="font-size: 11pt;">Reasons us to why it is necessary to have a ${pTypeTitle} in this society</th>
          </tr>
          <tr><td style="padding: 15px;"></td><td></td><td></td><td></td><td></td></tr>
          <tr><td style="padding: 15px;"></td><td></td><td></td><td></td><td></td></tr>
        </table>
        
        <p style="text-align: justify; margin: 0 0 10px 0;">7. ${pProSubj} furnish herewith the declaration in the prescribed form, on ten Rupees Stamp paper, about non-holding of any vacant land or land with, a building in ${pProPoss} urban agglomeration, specified under the Land (Ceiling and Regulation) Act 1976, the area of which exceeds 500 sq mtrs.</p>
        
        <p style="text-align: justify; margin: 0 0 10px 0;">8. ${pProSubj} also furnish herewith the undertaking in the prescribed form, on ten rupees stamp paper, about registration of the transfer under section 269 AB of the Income Tax Act and the Rules made there under.</p>
        
        <p style="text-align: justify; margin: 0 0 10px 0;">9. ${pProSubj} undertake to use the ${pTypeTitle} proposed to be transferred to ${pProObj}, for the purpose, mentioned in the letter that will be issued to ${pProObj} by the society, under bye-law no.76 (a) of the bye-laws of the said society and that no change of user of the said ${pTypeTitle} will be made by ${pProObj} without the prior approval of the society in writing. The undertaking to that effect in the prescribed form is enclosed herewith.</p>
        
        <p style="text-align: justify; margin: 0 0 10px 0;">10. ${pProSubj} undertake to discharge all the liabilities to the society, which may become due from the date of ${pProPoss} admission to the membership of the society. As ${pProSubj} have no independent source of income, ${pProSubj} enclose herewith the undertaking in the prescribed form the person, on whom ${pProSubj} ${pAmAre} dependent, to the effect that he will discharge all liabilities to the society on ${pProPoss} behalf including the charges of the society.</p>
        
        <p style="text-align: justify; margin: 0 0 10px 0;">11. ${pProSubj} enclose herewith the undertaking in the prescribed form that the ${pTypeTitle} owned by ${pProObj} any of the member of ${pProPoss} family the person dependent on ${pProObj}, the details of which are given in this application, about the disposal of the said ${pTypeTitle}.</p>
        
        <p style="text-align: justify; margin: 0 0 10px 0;">12. ${pProSubj} have gone through the byelaws of the said society and undertake to abide by the same and any modifications that the Registering Authority may make in them.</p>
        
        <p style="text-align: justify; margin: 0 0 10px 0;">13. ${pProSubj} request you to please admit ${pProObj} as a ${pMember} of the said society and transfer the shares and the interest of the ${sTransferor} in the capital property of the said society to ${pProPoss} name.</p>
        
        <table width="100%" cellpadding="0" cellspacing="0" style="margin-top: 60px; border: none; border-collapse: collapse;">
          <tr>
            <td style="border: none;"></td>
            <td align="center" valign="bottom" style="border: none; text-align: center; white-space: nowrap; width: 1%;">
              <span style="white-space: nowrap; font-family: inherit; font-size: inherit;">Yours faithfully,</span>
              ${renderStackedSignatures(purchaserName)}
            </td>
          </tr>
        </table>

      <!-- ========================================================= -->
      <!-- PAGE BREAK -->
      <!-- ========================================================= -->
      <br clear="all" style="page-break-before: always; mso-break-type: page-break;" />

        <p style="text-align: right; font-weight: bold; margin: 10px 0 10px 0;">FORM NO. 4</p>
        <h2 style="text-align: center; font-size: 11pt; margin: 20px 0;">COMMON</h2>
        <p style="text-align: center; margin: 0 0 10px 0;">UNDER BYE LAW NO. 17 (B) AND 19(A)(IV)</p>
        <p style="text-align: center; font-weight: bold; margin: 20px 0 10px 0;">The Form of Undertaking to be Furnished by the Prospective Member to use the ${pTypeLower} for the purpose for which it is allotted</p>
        
        <p style="text-align: justify; margin: 40px 0 10px 0;">${pProSubj} <strong>${purchaserName}</strong>, Intending ${pMember} of the <strong>${data.propertyAddress || "(Full Property Address)"}</strong> hereby give the undertaking that ${pProSubj} will use the ${pTypeTitle} to be allotted to ${pProObj} to be acquired by ${pProObj}, on cessation of membership of the earlier ${sMember}, under the Bye laws of the society, for the purpose mentioned in the letter, which will be issued under bye law No. 76 (a) of the Bye laws of the society proposed/registered.</p>
        
        <p style="text-align: justify; margin: 0 0 10px 0;">${pProSubj}, further give the undertaking that no change of user will be made by ${pProObj} without the previous permission in writing, of the committee of the society.</p>
        
        <table width="100%" cellpadding="0" cellspacing="0" style="margin-top: 80px; border: none; border-collapse: collapse;">
          <tr>
            <td width="50%" align="left" valign="bottom" style="border: none; text-align: left; white-space: nowrap;">
              <span style="white-space: nowrap; font-family: inherit; font-size: inherit;">PLACE : <strong>${place}</strong></span><br>
              <span style="white-space: nowrap; font-family: inherit; font-size: inherit;">DATE : <strong>${execDate}</strong></span>
            </td>
            <td width="50%" align="center" valign="bottom" style="border: none; text-align: center; white-space: nowrap; width: 1%;">
              <span style="white-space: nowrap; font-family: inherit; font-size: inherit;">Signature</span>
              ${renderStackedSignatures(purchaserName)}
            </td>
          </tr>
        </table>

      <!-- ========================================================= -->
      <!-- PAGE BREAK -->
      <!-- ========================================================= -->
      <br clear="all" style="page-break-before: always; mso-break-type: page-break;" />

        <h2 style="text-align: center; font-size: 11pt; margin: 30px 0 20px 0;">COMMON</h2>
        <p style="text-align: right; font-weight: bold; margin: 0 0 10px 0;">Form No. 25</p>
        <p style="text-align: center; margin: 0 0 10px 0;">[under the Bye-Law No. 38(e)(xi)]</p>
        <p style="text-align: center; font-weight: bold; margin: 20px 0 10px 0;">A Form of Declaration for not holding immovable property (in any Urban Agglomeration, specified under the urban (celling and Regulation ) Act 1976, exceeding 500 sq. mtrs.</p>
        <p style="text-align: center; margin: 0 0 10px 0;">(To be given by the ${sTransferor})</p>
        
        <p style="text-align: justify; margin: 40px 0 10px 0;">${sProSubj} <strong>${sellerName}</strong>, a ${sMember} of <strong>${data.propertyAddress || "(Full Property Address)"}</strong>, in the building of the Society and intending to transfer to <strong>${purchaserName}</strong>, intending ${pMember} of the society, hereby declare that ${sProSubj} do not hold any vacant land with a building thereon, anywhere in urban agglomeration, mentioned in the Urban Land (ceiling and Regulation) Act, 1976, the area of which, exceeds 38.88 Sq. Mtrs. Built up Area.</p>
        
        <table width="100%" cellpadding="0" cellspacing="0" style="margin-top: 80px; border: none; border-collapse: collapse;">
          <tr>
            <td width="50%" align="left" valign="bottom" style="border: none; text-align: left; white-space: nowrap;">
              <span style="white-space: nowrap; font-family: inherit; font-size: inherit;">PLACE : <strong>${place}</strong></span><br>
              <span style="white-space: nowrap; font-family: inherit; font-size: inherit;">DATE : <strong>${execDate}</strong></span>
            </td>
            <td width="50%" align="center" valign="bottom" style="border: none; text-align: center; white-space: nowrap; width: 1%;">
              <span style="white-space: nowrap; font-family: inherit; font-size: inherit;">Signature of the ${sTransferor}</span>
              ${renderStackedSignatures(sellerName)}
            </td>
          </tr>
        </table>

      <!-- ========================================================= -->
      <!-- PAGE BREAK -->
      <!-- ========================================================= -->
      <br clear="all" style="page-break-before: always; mso-break-type: page-break;" />

        <h2 style="text-align: center; font-size: 11pt; margin: 30px 0 20px 0;">COMMON</h2>
        <p style="text-align: right; font-weight: bold; margin: 0 0 10px 0;">Form no 26</p>
        <p style="text-align: center; margin: 0 0 10px 0;">[under the Bye-law No.17(b),19A(vii),19C(iv)and 38(e)(xi)]</p>
        <p style="text-align: center; font-weight: bold; margin: 20px 0 10px 0;">A From of Declaration for not holding immoveable property in any Urban Agglomeration, specified under the urban Land (Ceiling and Regulation) Act,1976, exceeding 500 sq.mtrs.</p>
        <p style="text-align: center; margin: 0 0 10px 0;">(To be given by the ${pTransferee} / ${pPerson} seeking admission to membership of the society )</p>
        
        <p style="text-align: justify; margin: 40px 0 10px 0;">${pProSubj}, <strong>${purchaserName}</strong> Intending ${pMember} of at <strong>${data.propertyAddress || "(Full Property Address)"}</strong>, in the building of the said society hereby declare that ${pProSubj} do not hold any vacant land or land with a building thereon, anywhere in Urban agglomeration, mentioned in the Urban Land (Ceiling and Regulation) Act, 1976, the area of which, exceeds 38.88 Sq. Mtrs. Built up Area.</p>
        
        <table width="100%" cellpadding="0" cellspacing="0" style="margin-top: 80px; border: none; border-collapse: collapse;">
          <tr>
            <td width="50%" align="left" valign="bottom" style="border: none; text-align: left; white-space: nowrap;">
              <span style="white-space: nowrap; font-family: inherit; font-size: inherit;">PLACE : <strong>${place}</strong></span><br>
              <span style="white-space: nowrap; font-family: inherit; font-size: inherit;">DATE : <strong>${execDate}</strong></span>
            </td>
            <td width="50%" align="center" valign="bottom" style="border: none; text-align: center; white-space: nowrap; width: 1%;">
              <span style="white-space: nowrap; font-family: inherit; font-size: inherit;">Signature of the ${pTransferee} - Prospective ${capitalize(pMember)}</span>
              ${renderStackedSignatures(purchaserName)}
            </td>
          </tr>
        </table>
    </div>
  `;
};
