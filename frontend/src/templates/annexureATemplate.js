export const annexureATemplate = (data) => {
  if (!data) return "";

  // Dynamic Property Type Logic
  const pTypeTitle = data.propertyTypeTitle || "Apartment";
  const pTypeLower = data.propertyType || "apartment";

  // Support both "DocumentGenerator" and "heirship" state structures
  const sellersList =
    data.sellers && data.sellers.length > 0 ? data.sellers : [];
  const buyersList =
    data.purchasers && data.purchasers.length > 0
      ? data.purchasers
      : data.applicants && data.applicants.length > 0
        ? data.applicants
        : [];

  const placeOfExecution =
    data.placeOfExecution || data.execution?.place || "(Place of Execution)";

  // Fetching the executionDate correctly
  const executionDate =
    data.datedFieldFormatted ||
    data.execution?.dateFormatted ||
    "_______________________";

  // Individual Address Components for the Subject Line
  const flatNo = data.flatNo || "(Flat No.)";
  const societyName = data.societyName || "(Society Name)";
  const buildingAddress = data.buildingAddress || "(Building Address)";

  // Smart split to extract just the node name
  const nodeName =
    placeOfExecution !== "(Place of Execution)"
      ? placeOfExecution.split(",")[0].trim()
      : "_________________";

  // Helper to cleanly extract names
  const formatName = (obj) => {
    if (!obj) return "";
    if (typeof obj === "string") return obj;
    return `${obj.title ? obj.title + " " : ""}${obj.name || obj.fullName || ""}`.trim();
  };

  // Format Purchaser Names for inline text if purchaserNames string isn't passed
  const formatInlineBuyers = () => {
    if (data.purchaserNames) return data.purchaserNames;
    if (buyersList.length === 0) return "(PURCHASER FULL NAME)";
    const parts = buyersList.map((b, i) =>
      buyersList.length > 1 ? `${i + 1}) ${formatName(b)}` : formatName(b),
    );
    if (parts.length === 1) return parts[0];
    if (parts.length === 2) return `${parts[0]} & ${parts[1]}`;
    const last = parts.pop();
    return `${parts.join(", ")} & ${last}`;
  };

  const purchaserName = formatInlineBuyers();

  // Grammatical Logic for Sellers (Transferors)
  const isMultiSeller = sellersList.length > 1;
  const sProSubj = isMultiSeller ? "We" : "I";
  const sProSubjLower = isMultiSeller ? "we" : "I";
  const sProObj = isMultiSeller ? "us" : "me";
  const sProPoss = isMultiSeller ? "our" : "my";
  const sAmAre = isMultiSeller ? "are" : "am";
  const sOwner = isMultiSeller ? "owners" : "owner";
  const sLessee = isMultiSeller ? "Lessees" : "Lessee";
  const sRight = isMultiSeller ? "rights" : "right";
  const sTransferorLabel = isMultiSeller
    ? "Transferors / Sellers"
    : "Transferor / Seller";

  // Grammatical Logic for Purchasers (Transferees)
  const isMultiPurchaser =
    buyersList.length > 1 ||
    (buyersList.length === 0 &&
      typeof data.purchaserNames === "string" &&
      (data.purchaserNames.includes("&") || data.purchaserNames.includes(",")));
  const pTransferee = isMultiPurchaser ? "transferees" : "transferee";
  const pTransfereesTitle = isMultiPurchaser ? "Transferees" : "Transferee";
  const pHasHave = isMultiPurchaser ? "have" : "has";
  const pPurchaser = isMultiPurchaser ? "purchasers" : "purchaser";
  const pNameLabel = isMultiPurchaser ? "names" : "name";

  // MULTI-SELLER LINE BREAK LOGIC FOR TOP RIGHT TABLE
  // Forces multiple names (2, 3, or more) to break onto the next line with zero padding
  const displaySellerNames =
    sellersList.length > 0
      ? sellersList
          .map((s, i) =>
            isMultiSeller ? `${i + 1}) ${formatName(s)}` : formatName(s),
          )
          .join("<br>")
      : data.sellerNames
        ? data.sellerNames.replace(/,/g, "<br>")
        : "(SELLER FULL NAME)";

  // 1. MS WORD STRICT FIXED SELLER PHOTOS (Always 2, whether 1, 2, or 3+ sellers)
  const renderSellerPhotos = () => {
    const photoCount = 2;

    let html = `<table border="0" cellspacing="0" cellpadding="0" style="border: none; border-collapse: collapse;"><tr>`;

    for (let i = 0; i < photoCount; i++) {
      html += `
        <td style="border: none; padding: 0; padding-right: 15pt; vertical-align: top; width: 90pt;">
          <table border="1" cellspacing="0" cellpadding="0" style="border-collapse: collapse; table-layout: fixed; width: 75pt; margin: 0;">
            <tr>
              <td style="width: 75pt; height: 95pt; border: 1pt solid black; text-align: center; vertical-align: middle; font-size: 8pt; font-family: inherit; line-height: 1.2; padding: 0; overflow: hidden; white-space: normal;">
                Photograph of<br>Transferor<br><br>(Seller)
              </td>
            </tr>
          </table>
        </td>
      `;
    }

    html += `</tr></table>`;
    return html;
  };

  // 2. SELLER SIGNATURES (Pads to 2 if 1 seller; stacks all 3+ cleanly if 3+ sellers)
  const renderSellerNames = () => {
    const sellers =
      sellersList.length > 0
        ? sellersList
        : [{ name: data.sellerNames || "(SELLER FULL NAME)" }];

    const paddedSellers = [...sellers];
    while (paddedSellers.length < 2) {
      paddedSellers.push({ name: "" });
    }

    let html = "";
    paddedSellers.forEach((s, i) => {
      const nameText = formatName(s);
      const numbering = isMultiSeller && nameText ? `${i + 1}) ` : "";
      html += `
        <div style="font-weight: bold; text-transform: uppercase; font-size: 11pt; margin-top: 20pt; white-space: nowrap; min-height: 15pt;">${numbering}${nameText}</div>
        <div style="width: 200pt; border-bottom: 1pt solid black; margin-bottom: 5pt;"></div>
      `;
    });

    return html;
  };

  // 3. MS WORD STRICT FIXED PURCHASER BLOCKS
  // Always renders 2 photo boxes on top.
  // Signatures render in a 2-column grid below (so 3+ purchasers wrap to row 2 cleanly).
  const renderPurchaserBlocks = () => {
    const buyers =
      buyersList.length > 0 ? buyersList : [{ name: purchaserName }];

    const paddedBuyers = [...buyers];
    while (paddedBuyers.length < 2) {
      paddedBuyers.push({ name: "" });
    }

    // Top row: Always strictly 2 photo boxes
    let html = `
      <table border="0" cellspacing="0" cellpadding="0" style="border: none; border-collapse: collapse; float: right;">
        <tr>
    `;

    for (let i = 0; i < 2; i++) {
      html += `
        <td style="border: none; padding: 0; padding-left: 15pt; vertical-align: bottom; text-align: left; width: 110pt;">
          <table border="1" cellspacing="0" cellpadding="0" style="border-collapse: collapse; table-layout: fixed; width: 75pt; margin-bottom: 8pt;">
            <tr>
              <td style="width: 75pt; height: 95pt; border: 1pt solid black; text-align: center; vertical-align: middle; font-size: 8pt; font-family: inherit; line-height: 1.2; padding: 0; overflow: hidden; white-space: normal;">
                Photograph of<br>Transferee<br><br>(Purchaser)
              </td>
            </tr>
          </table>
        </td>
      `;
    }

    html += `</tr>`;

    // Signature rows: 2 purchasers per row (automatically adds a 2nd row if 3+ purchasers)
    for (let i = 0; i < paddedBuyers.length; i += 2) {
      const rowPadding = i === 0 ? "4pt" : "24pt";
      html += `<tr>`;
      for (let j = 0; j < 2; j++) {
        const b = paddedBuyers[i + j];
        if (b) {
          const nameText = formatName(b);
          const numbering =
            isMultiPurchaser && nameText ? `${i + j + 1}) ` : "";
          html += `
            <td style="border: none; padding: 0; padding-left: 15pt; padding-top: ${rowPadding}; vertical-align: bottom; text-align: left; width: 110pt;">
              <div style="font-weight: bold; text-transform: uppercase; font-size: 11pt; white-space: nowrap; min-height: 15pt;">${numbering}${nameText}</div>
              <div style="width: 110pt; border-bottom: 1pt solid black; margin-top: 2pt;"></div>
            </td>
          `;
        } else {
          html += `<td style="border: none; padding: 0; padding-left: 15pt; width: 110pt;"></td>`;
        }
      }
      html += `</tr>`;
    }

    html += `</table>`;
    return html;
  };

  // Main HTML Template Generation
  return `
    <div style="font-family: 'Cambria', serif; font-size: 11pt; line-height: 1.6; color: black; padding: 0;">
      
      <!-- HEADER -->
      <h1 style="text-align: center; font-weight: bold; font-size: 14pt; margin: 0; padding: 0; text-decoration: underline;">ANNEXURE A</h1>
      <h2 style="text-align: center; font-weight: bold; font-style: italic; font-size: 12pt; margin: 0; padding: 0;">Application Form for Transfer of Property</h2>
      
      <p style="text-align: center; font-size: 11pt; margin-top: 15pt; margin-bottom: 10pt; padding: 0;">
        Scanned copy of Annexure 'A' signed by both Transferor and Transferee and duly Notarized<br>
        to be uploaded on CIDCO CFC portal
      </p>
      
      <!-- TOP SECTION: NAME, ADDRESS, DATE ON THE RIGHT WITH ABSOLUTE ZERO PADDING -->
      <table border="0" cellspacing="0" cellpadding="0" style="width: 100%; border: none; margin: 0; padding: 0; border-collapse: collapse; font-family: inherit; font-size: inherit; line-height: 1.2;">
        <tr>
          <td style="width: 50%; border: none; padding: 0;"></td>
          <td style="width: 50%; vertical-align: top; border: none; padding: 0;">
            <table border="0" cellspacing="0" cellpadding="0" style="width: 100%; border: none; text-align: left; border-collapse: collapse; font-family: inherit; font-size: inherit;">
              <tr>
                <td style="vertical-align: top; font-weight: bold; border: none; padding: 0; margin: 0; width: 50pt;">Name</td>
                <td style="vertical-align: top; border: none; padding: 0; margin: 0; width: 10pt;">:</td>
                <td style="vertical-align: top; font-weight: bold; border: none; padding: 0; margin: 0;">
                  <div style="margin: 0; padding: 0; line-height: 1.2;">${displaySellerNames}</div>
                </td>
              </tr>
              <tr>
                <td style="vertical-align: top; font-weight: bold; border: none; padding: 0; margin: 0;">Address</td>
                <td style="vertical-align: top; border: none; padding: 0; margin: 0;">:</td>
                <td style="vertical-align: top; font-weight: bold; border: none; padding: 0; margin: 0;">${data.sellerAddress || data.commonAddress || "(SELLER ADDRESS)"}</td>
              </tr>
              <tr>
                <td style="vertical-align: top; font-weight: bold; border: none; padding: 0; margin: 0;">Date</td>
                <td style="vertical-align: top; border: none; padding: 0; margin: 0;">:</td>
                <td style="vertical-align: top; font-weight: bold; border: none; padding: 0; margin: 0;">${executionDate}</td>
              </tr>
            </table>
          </td>
        </tr>
      </table>

      <!-- BELOW ON THE LEFT: TO ADDRESS (Sitting tight below the table above) -->
      <div style="margin-top: 5pt; margin-bottom: 20pt; padding: 0;">
        <p style="margin: 0; padding: 0; line-height: 1.2;">To,</p>
        <p style="margin: 0; padding: 0; line-height: 1.2;">The Assistant Estate Officer, CIDCO Ltd.</p>
        <p style="margin: 0; padding: 0; line-height: 1.2;"><strong>${nodeName}</strong> Node.</p>
        <p style="margin: 0; padding: 0; line-height: 1.2;">Navi Mumbai.</p>
      </div>

      <!-- SUBJECT LINE -->
      <p style="margin-bottom: 20pt; font-weight: bold; padding: 0;">
        Sub.: Grant of permission to transfer and assign the Leasehold rights<br>
        ${pTypeTitle} No: <strong>${flatNo}, ${societyName}, ${buildingAddress}, ${placeOfExecution}</strong>
      </p>

      <p style="margin: 0; padding: 0;">Sir,</p>
      
      <ol style="padding-left: 20pt; text-align: justify; margin-bottom: 0;">
        <li style="margin-bottom: 12pt;">
          ${sProSubj} ${sAmAre} the ${pTypeLower} ${sOwner}/Intending ${sLessee}/${sLessee} of the above-mentioned property. A copy of ${sProPoss} Agreement to Lease/Deed of Apartment/Document indicating ${sProPoss} ${sRight} is enclosed.
        </li>
        <li style="margin-bottom: 12pt;">
          ${sProSubj} intend to transfer and assign ${sProPoss} rights to <strong>${purchaserName}</strong> residing at <strong>${data.purchaserAddress || data.commonAddress || "(PURCHASER ADDRESS)"}</strong>. ${sProSubj} request you to grant ${sProObj} requisite permission to transfer the above property.
        </li>
        <li style="margin-bottom: 12pt;">
          ${sProSubj} do not owe any dues to the Corporation and have paid all the charges including the annual lease rent, the water infrastructure development charges and the service charges to the Corporation. ${sProSubj} ${sAmAre} enclosing the photocopies of the relevant receipts.
        </li>
        <li style="margin-bottom: 12pt;">
          ${sProSubj} undertake to pay the requisite transfer charges determined by the Corporation within 15 days from receipt of the demand letter.
        </li>
        <li style="margin-bottom: 12pt;">
          ${sProSubj} have not sold/mortgaged/encumbered or assigned or transferred by any means wholly or partly the said premises.
        </li>
        <li style="margin-bottom: 12pt;">
          ${sProSubj} hereby declare that the ${pTransferee} ${pHasHave} unconditionally agreed to abide by the terms and conditions of Lease granted by the Corporation. ${sProSubj} also undertake that after grant of permission to transfer by the Corporation, the ${pTransferee} shall also abide by the conditions of the lease including the condition not to sell, assign, mortgage or otherwise transfer wholly or partly the said premises without previous permission of the Corporation.
        </li>
        <li style="margin-bottom: 12pt;">
          ${sProSubj} say that ${sProSubjLower} have not altered the use of the said land/premises and have not carried out any unauthorized construction on the said land/premises.
        </li>
        <li style="margin-bottom: 12pt;">
          ${sProSubj} hereby solemnly declare that ${sProSubjLower} have not violated at any time any of the terms or conditions of the original Agreement and the same is being used as per stipulation.
        </li>
        <li style="margin-bottom: 12pt;">
          With a view to safeguard the interest of the Corporation against any contingent claim by any third persons in respect of the said land/premises, ${sProSubjLower} hereby solemnly declare as follows:
          <ol style="list-style-type: lower-alpha; padding-left: 20pt; margin-top: 8pt;">
            <li style="margin-bottom: 8pt;">
              In consideration of the transfer of the said premises and in pursuance of the said Corporation having agreed to transfer the said premises in the name of the said ${pPurchaser}, ${sProSubjLower}/${sProPoss} heirs, executors, administrators shall at all times hereinafter remain liable for and shall fully and effectually indemnify and keep indemnified the said Corporation, its successors and assignees against all losses and damages, costs, and expenses, claims, penalties or any other action whatsoever which may be put to or may be incurred or suffered including the costs of litigation, if any, by reason of the transfer of the said premises in the ${pNameLabel} of the said ${pPurchaser} by the said Corporation.
            </li>
            <li style="margin-bottom: 8pt;">
              ${sProSubj} hereby further state that in case of any order passed for payment of any amount by the Corporation in respect of the transfer of the land/premises in favour of the ${pPurchaser}, ${sProSubjLower} shall make good the said amount/loss that may be sustained by the said Corporation.
            </li>
            <li style="margin-bottom: 8pt;">
              ${sProSubj}, ${sProPoss} legal heirs/successors do, hereby indemnify the Corporation in respect of any costs incurred by the Corporation for restoration of the land/premises to its original permitted state due to the unauthorized change of user/unauthorized construction, if any, carried out on the said land/premises.
            </li>
          </ol>
        </li>
        <li style="margin-bottom: 12pt;">
          ${sProSubj} undertake to execute a Deed of Conveyance in favour of the ${pTransfereesTitle} within a period of 3 months from the date of permission and accordingly ${sProSubjLower} will furnish the certified copy of the Conveyance Deed within seven days after such registration.
        </li>
      </ol>

      <!-- SELLER SIGNATURE SECTION -->
      <table border="0" cellspacing="0" cellpadding="0" style="width: 100%; border: none; border-collapse: collapse; margin-top: 35pt; font-family: inherit; font-size: inherit;">
        <tr>
          <td style="width: 50%; vertical-align: top; border: none; padding: 0;">
            ${renderSellerPhotos()}
          </td>
          <td style="width: 50%; vertical-align: bottom; text-align: right; border: none; padding: 0;">
            <div style="display: inline-block; text-align: left; width: 200pt;">
              <p style="margin: 0 0 5pt 0; padding: 0; font-size: 11pt;">Thanking you,</p>
              <p style="margin: 0 0 15pt 0; padding: 0; font-size: 11pt;">Yours faithfully,</p>
              ${renderSellerNames()}
              <p style="margin: 5pt 0 0 0; padding: 0; font-weight: bold; font-size: 11pt;">(${sTransferorLabel})</p>
            </div>
          </td>
        </tr>
      </table>

      <!-- PURCHASER & NOTARY SIGNATURE SECTION -->
      <table border="0" cellspacing="0" cellpadding="0" style="width: 100%; border: none; border-collapse: collapse; margin-top: 40pt; font-family: inherit; font-size: inherit;">
        <tr>
          <td style="width: 45%; vertical-align: bottom; border: none; padding: 0;">
            <p style="font-weight: bold; margin: 0 0 8pt 0; padding: 0; font-size: 11pt;">BEFORE ME</p>
            <p style="margin: 0 0 4pt 0; padding: 0; font-size: 11pt;">Notary</p>
            <p style="margin: 0 0 15pt 0; padding: 0; font-size: 11pt;">Register No. ________________</p>
            <p style="margin: 0 0 6pt 0; padding: 0; font-size: 11pt;">Place : <strong>${placeOfExecution}</strong></p>
            <p style="margin: 0; padding: 0; font-size: 11pt;">Date : <strong>${executionDate}</strong></p>
          </td>
          <td style="width: 55%; vertical-align: bottom; border: none; padding: 0;">
            ${renderPurchaserBlocks()}
          </td>
        </tr>
      </table>

      <!-- PAGE BREAK FOR NEXT DOCUMENT -->
      <div style="page-break-before: always; clear: both;"></div>

    </div>
  `;
};
