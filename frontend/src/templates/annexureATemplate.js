export const annexureATemplate = (data) => {
  if (!data) return "";

  // Dynamic Property Type Logic (FIXED: Added pType to prevent crashes)
  const pTypeTitle = data.propertyTypeTitle || "Apartment";
  const pTypeLower = data.propertyType || "apartment";
  const pType = data.propertyTypeTitle || "Apartment";

  // Support both "DocumentGenerator" and "heirship" state structures
  const sellerName = data.sellerNames || "(SELLER FULL NAME)";
  const purchaserName = data.purchaserNames || "(PURCHASER FULL NAME)";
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

  // Smart split to extract just the node name (e.g., turns "Vashi, Navi Mumbai" into "Vashi")
  const nodeName =
    placeOfExecution !== "(Place of Execution)"
      ? placeOfExecution.split(",")[0].trim()
      : "_________________";

  // Grammatical Logic for Sellers (Transferors)
  const isMultiSeller = data.sellers && data.sellers.length > 1;
  const sProSubj = isMultiSeller ? "We" : "I";
  const sProSubjLower = isMultiSeller ? "we" : "i";
  const sProObj = isMultiSeller ? "us" : "me";
  const sProPoss = isMultiSeller ? "our" : "my";
  const sAmAre = isMultiSeller ? "are" : "am";

  // PERFECT FIT LAYOUT: Optimized cell sizing and padding so 3+ photos fit side-by-side cleanly
  const renderSellerSignaturesWithPhotos = () => {
    if (!data.sellers || data.sellers.length === 0) return "";

    let html = `<table style="border: none; border-collapse: collapse; width: 100%;"><tr>`;
    data.sellers.forEach((s) => {
      const displayName = `${s.title ? s.title + " " : ""}${s.name || s.fullName || ""}`;
      html += `
        <td style="border: none; padding-right: 15px; vertical-align: bottom; text-align: center;">
          <div style="width: 100px; height: 120px; border: 1px solid #000; margin: 0 auto 8px auto; padding-top: 25px; box-sizing: border-box;">
            <span style="font-size: 10pt; line-height: 1.2;">Photograph of<br>Transferor<br><br>(Seller)</span>
          </div>
          <div style="width: 120px; border-bottom: 1px solid #000; margin: 0 auto 4px auto;"></div>
          <div style="font-weight: bold; text-transform: uppercase; white-space: nowrap; font-size: 10pt;">${displayName}</div>
        </td>
      `;
    });
    html += `</tr></table>`;
    return html;
  };

  const renderPurchaserSignaturesWithPhotos = () => {
    const people =
      data.purchasers && data.purchasers.length > 0
        ? data.purchasers
        : data.applicants || [];
    if (!people || people.length === 0) return "";

    let html = `<table align="right" style="border: none; border-collapse: collapse; width: 100%;"><tr>`;
    people.forEach((p) => {
      const displayName = `${p.title ? p.title + " " : ""}${p.name || p.fullName || ""}`;
      html += `
        <td style="border: none; padding-left: 15px; vertical-align: bottom; text-align: center;">
          <div style="width: 100px; height: 120px; border: 1px solid #000; margin: 0 auto 8px auto; padding-top: 25px; box-sizing: border-box;">
            <span style="font-size: 10pt; line-height: 1.2;">Photograph of<br>Transferee<br><br>(Purchaser)</span>
          </div>
          <div style="width: 120px; border-bottom: 1px solid #000; margin: 0 auto 4px auto;"></div>
          <div style="font-weight: bold; text-transform: uppercase; white-space: nowrap; font-size: 10pt;">${displayName}</div>
        </td>
      `;
    });
    html += `</tr></table>`;
    return html;
  };

  // Main HTML Template Generation
  return `
    <div style="font-family: 'Cambria', serif; font-size: 11pt; line-height: 1.6; color: black; padding-top: 10px;">
      
      <h1 style="text-align: center; font-weight: bold; font-size: 14pt; margin-bottom: 5px; text-decoration: underline;">ANNEXURE A</h1>
      <h2 style="text-align: center; font-weight: bold; font-size: 12pt; margin-bottom: 5px;">Application Form for Transfer of Property</h2>
      <p style="text-align: center; font-size: 11pt; margin-top: 0; margin-bottom: 30px;">
        Scanned copy of Annexure 'A' signed by both Transferor and Transferee and duly Notarized<br>
        to be uploaded on CIDCO CFC portal
      </p>
      
      <!-- PERFECTLY ALIGNED HEADER TABLE WITH NODE IN ADDRESS -->
      <table style="width: 100%; border: none; margin-bottom: 20px; border-collapse: collapse; font-family: inherit; font-size: inherit;">
        <tr>
          <td style="width: 50%; vertical-align: top; border: none; padding: 0;">
            <p style="margin: 0;">To,</p>
            <p style="margin: 0;">The Assistant Estate Officer, CIDCO Ltd.</p>
            <p style="margin: 0;"><strong>${nodeName}</strong> Node.</p>
            <p style="margin: 0;">Navi Mumbai.</p>
          </td>
          <td style="width: 50%; vertical-align: top; border: none; padding: 0;">
            <table style="width: 100%; border: none; text-align: left; border-collapse: collapse; font-family: inherit; font-size: inherit;">
              <tr>
                <td style="vertical-align: top; font-weight: bold; border: none; padding: 2px 0;">Name</td>
                <td style="vertical-align: top; border: none; padding: 2px 0;">: <strong>${sellerName}</strong></td>
              </tr>
              <tr>
                <td style="vertical-align: top; font-weight: bold; border: none; padding: 2px 0;">Address</td>
                <td style="vertical-align: top; border: none; padding: 2px 0;">: <strong>${data.sellerAddress || data.commonAddress || "(SELLER ADDRESS)"}</strong></td>
              </tr>
              <tr>
                <td style="vertical-align: top; font-weight: bold; border: none; padding: 2px 0;">Date</td>
                <td style="vertical-align: top; border: none; padding: 2px 0;">: <strong>${executionDate}</strong></td>
              </tr>
            </table>
          </td>
        </tr>
      </table>

      <!-- UPDATED SUBJECT LINE WITH SPECIFIC FIELDS -->
      <p style="margin-bottom: 20px; font-weight: bold;">
        Sub.: Grant of permission to transfer and assign the Leasehold rights<br>
        ${pTypeTitle} No: <strong>${flatNo}, ${societyName}, ${buildingAddress}, ${placeOfExecution}</strong>
      </p>

      <p>Sir,</p>
      
      <ol style="padding-left: 20px; text-align: justify; margin-bottom: 0;">
        <li style="margin-bottom: 12px;">
          ${sProSubj} ${sAmAre} the ${pTypeLower} owner/Intending Lessee/Lessee of the above mentioned property. A copy of ${sProPoss} Agreement to Lease/Deed of Apartment/Document indicating ${sProPoss} right is enclosed.
        </li>
        <li style="margin-bottom: 12px;">
          ${sProSubj} intend to transfer and assign ${sProPoss} rights to <strong style="white-space: nowrap;">${purchaserName}</strong> residing at <strong>${data.purchaserAddress || data.commonAddress || "(PURCHASER ADDRESS)"}</strong>. ${sProSubj} request you to grant ${sProObj} requisite permission to transfer the above property.
        </li>
        <li style="margin-bottom: 12px;">
          ${sProSubj} do not owe any dues to the Corporation and have paid all the charges including the annual lease rent, the water infrastructure development charges and the service charges to the Corporation. ${sProSubj} ${sAmAre} enclosing the photocopies of the relevant receipts.
        </li>
        <li style="margin-bottom: 12px;">
          ${sProSubj} undertake to pay the requisite transfer charges determined by the Corporation within 15 days from receipt of the demand letter.
        </li>
        <li style="margin-bottom: 12px;">
          ${sProSubj} have not sold/mortgaged/encumbered or assigned or transferred by any means wholly or partly the said premises.
        </li>
        <li style="margin-bottom: 12px;">
          ${sProSubj} hereby declare that the transferee has unconditionally agreed to abide with the terms and conditions of Lease granted by the Corporation. ${sProSubj} also undertake that after grant of permission to transfer by the Corporation, the transferee shall also abide with the condition of lease including the condition not to sell, assign, mortgage or otherwise transfer wholly or partly the said premises without previous permission of the Corporation.
        </li>
        <li style="margin-bottom: 12px;">
          ${sProSubj} say that ${sProSubjLower} have not altered the use of the said land/premises and have not carried out any unauthorized construction on the said land/premises.
        </li>
        <li style="margin-bottom: 12px;">
          ${sProSubj} hereby solemnly declare that ${sProSubjLower} have not violated at any time any of the terms or conditions of the original Agreement and the same is being used as per stipulation.
        </li>
        <li style="margin-bottom: 12px;">
          With a view to safeguard the interest of the Corporation against any contingent claim by any third persons in respect of the said land/ premises, ${sProSubjLower} hereby solemnly declare as follows:
          <ol style="list-style-type: lower-alpha; padding-left: 20px; margin-top: 8px;">
            <li style="margin-bottom: 8px;">
              In consideration of the transfer of the said premises and in pursuance of the said Corporation having agreed to transfer the said premises in the name of the said purchaser, ${sProSubjLower}/${sProPoss} heirs, executors, administrators shall at all time hereinafter remain liable for and shall fully and effectually indemnity and keep indemnified the said Corporation, its successors and assignees against all losses and damages, costs, and expenses, claims, penalties or any other action whatsoever which may be put to or may be incurred or suffered including the costs of litigation, if any, by reason of the transfer of the said premises in the name of said purchaser by the said Corporation.
            </li>
            <li style="margin-bottom: 8px;">
              ${sProSubj} hereby further state that in case of any order passed for payment of any amount by the Corporation in respect of the transfer of the land/premises in favour of the purchaser, ${sProSubjLower} shall make good the said amount/ loss that may be sustained by the said Corporation.
            </li>
            <li style="margin-bottom: 8px;">
              ${sProSubj}, ${sProPoss} legal heirs/successors do, hereby indemnify the Corporation in respect of any costs incurred by the Corporation for restoration of the land/premises to its original permitted state due to the unauthorized change of user/unauthorized construction, if any, carried out on the said land/premises.
            </li>
          </ol>
        </li>
        <li style="margin-bottom: 12px;">
          ${sProSubj} undertake to execute Deed of Conveyance in favour of Transferee within a period of 3 months from the date of permission and accordingly ${sProSubjLower} will furnish the certified copy of Conveyance Deed within seven days after such registration.
        </li>
      </ol>

      <!-- Seller Signatures with Photos Table -->
      <table style="width: 100%; border: none; margin-top: 30px; border-collapse: collapse; font-family: inherit; font-size: inherit;">
        <tr>
          <td style="width: 60%; vertical-align: top; border: none; padding: 0;">
             ${renderSellerSignaturesWithPhotos()}
          </td>
          <td style="width: 40%; vertical-align: top; text-align: right; border: none; padding: 0;">
             <p style="margin-bottom: 20px;">Thanking you,</p>
             <p style="margin-bottom: 60px;">Yours faithfully,</p>
             <p><strong>(Transferor)/ Seller</strong></p>
          </td>
        </tr>
      </table>

      <!-- Purchaser Signatures with Photos Table -->
      <table style="width: 100%; border: none; margin-top: 30px; border-collapse: collapse; font-family: inherit; font-size: inherit;">
        <tr>
          <td style="width: 40%; vertical-align: bottom; border: none; padding: 0;">
            <p style="font-weight: bold; margin-bottom: 5px;">BEFORE ME</p>
            <p style="margin: 0;">Notary</p>
            <p style="margin: 0; margin-bottom: 20px;">Register No. ________________</p>
            <p style="margin: 0;">Place : <strong>${placeOfExecution}</strong></p>
            <p style="margin: 0;">Date : <strong>${executionDate}</strong></p>
          </td>
          <td style="width: 60%; vertical-align: bottom; border: none; padding: 0;">
             ${renderPurchaserSignaturesWithPhotos()}
          </td>
        </tr>
      </table>

      <!-- PAGE BREAK FOR NEXT DOCUMENT -->
      <div style="page-break-before: always; clear: both;"></div>

    </div>
  `;
};
