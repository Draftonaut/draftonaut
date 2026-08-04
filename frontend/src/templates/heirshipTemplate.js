export const heirshipTemplate = (data) => {
  if (!data) return "";

  // 1. Extract variables for easy access
  const {
    applicants,
    commonAddress,
    deceasedList,
    property,
    court,
    execution,
    authority,
    grammar,
  } = data;
  const app = grammar?.app || {};
  const dec = grammar?.dec || {};

  const totalApplicants = applicants ? applicants.length : 0;
  const isPluralApp = totalApplicants > 1;
  const deponentText = isPluralApp ? "Deponents" : "Deponent";

  const capitalize = (str) =>
    str ? str.charAt(0).toUpperCase() + str.slice(1) : "";

  // 2. Dynamic "Adult" Grammar Logic
  const getAdultText = (count) => {
    if (count === 1) return "an adult, Indian Inhabitant";
    if (count === 2) return "both adults, Indian Inhabitants";
    return "all adults, Indian Inhabitants";
  };

  // 3. Helper Functions for Formatting with BOLD tags & PAN Logic
  const formatApplicantsWithPan = () => {
    if (!applicants || totalApplicants === 0) return "";

    let parts = applicants.map((p, i) => {
      const prefix = p.title ? `${p.title} ` : "";

      // SMART PAN LOGIC: Removes text entirely if PAN is empty
      const panText =
        p.panCard && p.panCard.trim() !== ""
          ? `, having (Pan No. <strong>${p.panCard.toUpperCase()}</strong>)`
          : "";

      const base = `${prefix}<strong>${p.fullName}</strong>, aged about <strong>${p.age}</strong> years${panText}`;
      return totalApplicants === 1 ? base : `${i + 1}) ${base}`;
    });

    let namesString = "";
    if (totalApplicants === 1) {
      namesString = parts[0];
    } else if (totalApplicants === 2) {
      namesString = `${parts[0]} & ${parts[1]}`;
    } else {
      const last = parts.pop();
      namesString = `${parts.join(", ")}, & ${last}`;
    }

    return `${namesString}, ${getAdultText(totalApplicants)}, residing at <strong>${commonAddress || "[Address]"}</strong>`;
  };

  // Format deceased names properly prefixing 'Late'
  const deceasedNames = deceasedList
    ? deceasedList
        .map(
          (d) =>
            `Late ${d.title ? d.title + " " : ""}<strong>${d.fullName}</strong>`,
        )
        .join(" and ")
    : "";

  const renderDeceasedDeathClauses = () => {
    if (!deceasedList) return "";
    return deceasedList
      .map((d, i) => {
        return `${i > 0 ? " and " : ""}Late ${d.title ? d.title + " " : ""}<strong>${d.fullName}</strong>, expired on <strong>${d.dateOfDeathFormatted || "[Date]"}</strong> at <strong>${d.placeOfDeath || "[Place]"}</strong>`;
      })
      .join("");
  };

  // FIXED SIGNATURE RENDERER: Removed the messy ________ lines for a clean look
  const renderSignatures = () => {
    if (!applicants) return "";
    return applicants
      .map(
        (a, i) => `
      <div style="text-align: right; margin-bottom: 20px; clear: both;">
        <div style="font-weight: bold; text-transform: uppercase;">
          ${isPluralApp ? `${i + 1}) ` : ""}${a.title ? a.title + " " : ""}${a.fullName}
        </div>
      </div>
    `,
      )
      .join("");
  };

  // Authority Title Formatting
  const authTitle = authority?.title ? `${authority.title} ` : "";
  const authNameFull = `${authTitle}${authority?.fullName || "[Rep Name]"}`;

  // SMART CIDCO LOGIC
  const cidcoAppText = property?.hasCidcoApp
    ? `, vide Application No. <strong>${property.cidcoAppNumber || "_____________"}</strong> dated <strong>${property.cidcoAppDate || "_______________"}</strong>`
    : "";

  // 4. Conditional Authority Page Logic
  const authorityPageHTML = authority?.isGranted
    ? `
    <div>
      <h1 style="text-align: center; font-weight: bold; font-size: 14pt; text-decoration: underline; margin-bottom: 24px; text-transform: uppercase;">
        Authority Letter
      </h1>
      
      <div style="text-align: right; margin-bottom: 32px; font-weight: bold;">
        Dated: <strong>${property?.cidcoAppDate ? "" : "_______________"}</strong>
      </div>

      <p style="text-align: justify; margin-bottom: 16px;">
        ${capitalize(app.subject)}, ${formatApplicantsWithPan()}, have applied for CIDCO Transfer by Legal Heirship of the said <strong>${property?.fullAddress || "[Property Address]"}</strong>${cidcoAppText}.
      </p>

      <p style="text-align: justify; margin-bottom: 16px;">
        However, due to ${app.possessive} personal reasons, ${app.subject.toLowerCase()} ${app.verb} unable to personally attend the CIDCO office in this matter.
      </p>

      <p style="text-align: justify; margin-bottom: 40px;">
        Therefore, ${capitalize(app.subject)} hereby authorize <strong>${authNameFull}</strong>, residing at <strong>${authority.address || "[Rep Address]"}</strong>, Mobile No. <strong>${authority.mobileNumber || "[Mobile]"}</strong>, to represent ${app.object} before CIDCO for the said matter, to submit applications/documents, to provide necessary information/clarifications, and to receive the Transfer by Legal Heirship Order along with all other relevant papers on ${app.possessive} behalf.
      </p>

      <table style="width: 100%; border: none; margin-top: 80px;">
        <tr>
          <td style="width: 45%; border: none; vertical-align: bottom; text-align: center;">
             <div style="font-weight: bold;">Specimen Signature of Authorized Person</div>
             <div style="font-weight: bold;">(<strong>${authNameFull}</strong>)</div>
          </td>
          <td style="width: 55%; border: none; vertical-align: bottom; text-align: right;">
             ${renderSignatures()}
             <div style="font-weight: bold; text-align: right; margin-top: 8px;">Signatures</div>
          </td>
        </tr>
      </table>
    </div>
    
    <!-- PAGE BREAK AFTER AUTHORITY -->
    <div style="page-break-before: always; clear: both;"></div>
  `
    : "";

  // 5. Main HTML Template Generation
  return `
    <div style="font-family: 'Times New Roman', Times, serif; font-size: 12pt; line-height: 1.6; color: black;">
      
      ${authorityPageHTML}

      <!-- ========================================================= -->
      <!-- AFFIDAVIT PAGE -->
      <!-- ========================================================= -->
      <div style="padding-top: 10px;">
        <h1 style="text-align: center; font-weight: bold; font-size: 14pt; text-decoration: underline; margin-bottom: 40px; text-transform: uppercase;">
          Affidavit - Cum - Undertaking
        </h1>

        <p style="text-align: justify; margin-bottom: 24px;">
          ${capitalize(app.subject)} ${formatApplicantsWithPan()}, do hereby state as under:
        </p>

        <ol style="padding-left: 20px; text-align: justify; margin-bottom: 0;">
          <li style="margin-bottom: 16px;">
            That ${deceasedNames}, ${dec.verbPast} the owner of <strong>${property?.fullAddress || "[Property Address]"}</strong>, and ${dec.subject} ${dec.verbPast} ${app.possessive} <strong>${deceasedList ? deceasedList.map((d) => d.relationshipToApplicants).join(" and ") : "[Relationship]"}</strong>.
          </li>
          <li style="margin-bottom: 16px;">
            That ${renderDeceasedDeathClauses()}, leaving behind ${app.object} as ${dec.possessive} only legal heirs in respect of the said Apartment.
          </li>
          <li style="margin-bottom: 16px;">
            That ${app.possessive} application before the Court of Civil Judge (J.D.), C.B.D at Belapur, was allowed and the Court has granted a Heirship Certificate in ${app.possessive} favour in respect of ${deceasedNames}, under Misc. Application No. <strong>${court?.miscAppNumber || "[No.]"}</strong> Exh. <strong>${court?.exhibitNumber || "[Exh.]"}</strong>.
          </li>
          <li style="margin-bottom: 16px;">
            That ${app.subject.toLowerCase()} now desire to transfer/mutate the said Apartment in ${app.possessive} ${isPluralApp ? "joint names" : "name"} from the name of the deceased owner.
          </li>
          <li style="margin-bottom: 16px;">
            That ${app.subject.toLowerCase()} ${app.verb} aware of the terms and conditions of the lease granted in favour of the original lessee by the Corporation, and ${app.subject.toLowerCase()} hereby unconditionally agree to abide by the same.
          </li>
          <li style="margin-bottom: 16px;">
            That ${app.subject.toLowerCase()} ${app.verb} also aware that ${app.subject.toLowerCase()} ${app.verb} not entitled to transfer, sell, assign, mortgage, underlet or otherwise transfer wholly or partly the demised premises or interest therein, or part with possession of the demised premises, or permit any person to use wholly or partly the demised premises without obtaining prior written permission of the Corporation.
          </li>
          <li style="margin-bottom: 16px;">
            That ${app.subject.toLowerCase()} undertake to remove at ${app.possessive} cost any unauthorized construction, if found to have been carried out by ${app.object}.
          </li>
          <li style="margin-bottom: 16px;">
            That ${app.subject.toLowerCase()} declare that the Heirship Certificate, Death Certificate and other forms/documents annexed herewith have been duly attested by ${app.object}. In case of any discrepancy therein, ${app.subject.toLowerCase()} shall be solely responsible and liable for effecting transfer on the basis of such documents.
          </li>
          <li style="margin-bottom: 16px;">
            That ${app.subject.toLowerCase()} further undertake that if any loss or damage is caused to the Corporation due to transfer of the said Apartment in ${app.possessive} favour, ${app.subject.toLowerCase()} shall indemnify and keep indemnified the Corporation from all such claims, costs or damages.
          </li>
          <li style="margin-bottom: 16px;">
            That ${app.subject.toLowerCase()} also undertake to clear all outstanding dues, if any, payable by the original lessee, and further undertake to regularly pay all service charges, water charges, association fees or any other dues as per the existing rules.
          </li>
          <li style="margin-bottom: 16px;">
            That in case of any failure on ${app.possessive} part or breach of any of the aforesaid terms and conditions, the Corporation shall be entitled to evict ${app.object} from the said property or to take such action as may be permissible under the lease conditions.
          </li>
        </ol>

        <table style="width: 100%; border: none; margin-top: 48px;">
          <tr>
            <td style="width: 45%; border: none; vertical-align: bottom;">
              <p style="margin: 0;">Solemnly affirmed at <strong>${execution?.place || "[Execution Place]"}</strong></p>
              <p style="margin: 0;">On this <strong>${execution?.dateFormatted || "[Execution Date]"}</strong>.</p>
            </td>
            <td style="width: 55%; border: none; vertical-align: bottom; text-align: right;">
              ${renderSignatures()}
              <div style="font-weight: bold; text-align: right; margin-top: 8px;">${deponentText}</div>
            </td>
          </tr>
        </table>
      </div>

      <!-- PAGE BREAK AFTER AFFIDAVIT -->
      <div style="page-break-before: always; clear: both;"></div>


      <!-- ========================================================= -->
      <!-- INDEMNITY BOND PAGE -->
      <!-- ========================================================= -->
      <div style="padding-top: 10px;">
        <h1 style="text-align: center; font-weight: bold; font-size: 14pt; text-decoration: underline; margin-bottom: 40px; text-transform: uppercase;">
          Indemnity Bond
        </h1>

        <p style="text-align: justify; margin-bottom: 24px;">
          ${capitalize(app.subject)} ${formatApplicantsWithPan()}, do hereby state as under:
        </p>

        <p style="text-align: justify; margin-bottom: 16px;">
          ${capitalize(app.subject)} ${app.verb} the lawful legal heirs of ${deceasedNames}, who ${dec.verbPast} the owner of <strong>${property?.fullAddress || "[Property Address]"}</strong> (hereinafter referred to as “the said premises”).
        </p>

        <p style="text-align: justify; margin-bottom: 16px;">
          That ${renderDeceasedDeathClauses()}. ${capitalize(app.subject)} have obtained a Heirship Certificate from the Court of Civil Judge (J.D.), Belapur at C.B.D., Belapur, in Misc. Application No. <strong>${court?.miscAppNumber || "[No.]"}</strong> Exh. <strong>${court?.exhibitNumber || "[Exh.]"}</strong>, in ${app.possessive} favour. ${capitalize(app.subject)} have now applied for transfer/mutation of the said premises and transmission of shares in the records of CIDCO Ltd. in ${app.possessive} ${isPluralApp ? "joint names" : "name"}.
        </p>

        <p style="text-align: justify; margin-bottom: 16px;">
          ${capitalize(app.subject)} state and declare that the said premises is free from all encumbrances of whatsoever nature, and further declare that ${app.subject.toLowerCase()} have not mortgaged or deposited the title documents of the said premises with any person, bank or financial institution.
        </p>

        <p style="text-align: justify; margin-bottom: 64px;">
          In pursuance hereof, ${app.subject.toLowerCase()} do hereby indemnify and undertake to keep indemnified and harmless CIDCO Ltd., its officers, servants, employees and agents against all claims, charges, arrears, dues payable in respect of the said premises, and also against any demand, suit or other legal proceedings that may be initiated by any person or persons claiming any right, title or interest lawfully or otherwise in the said premises.
        </p>

        <table style="width: 100%; border: none; margin-top: 40px;">
          <tr>
            <td style="width: 45%; border: none; vertical-align: top;">
              <div style="margin-bottom: 8px;"><strong>Place:</strong> <strong>${execution?.place || "[Execution Place]"}</strong></div>
              <div><strong>Date:</strong> <strong>${execution?.dateFormatted || "[Execution Date]"}</strong></div>
            </td>
            <td style="width: 55%; border: none; vertical-align: top; text-align: right;">
              ${renderSignatures()}
              <div style="font-weight: bold; text-align: right; margin-top: 8px;">${deponentText}</div>
            </td>
          </tr>
        </table>
      </div>

    </div>
  `;
};
