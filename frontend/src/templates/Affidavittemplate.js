export const affidavitTemplate = (data) => {
  const sellers = data?.sellers || [];
  const purchasers = data?.purchasers || [];

  // Dynamic Property Type Logic
  const pTypeTitle = data?.propertyTypeTitle || "Apartment";

  const formatPartyNames = (parties, fallback = "") => {
    if (!parties.length) return fallback;

    const names = parties.map((p) => `${p.title || ""} ${p.name || ""}`.trim());

    if (names.length === 1) return names[0];
    if (names.length === 2) return `${names[0]} & ${names[1]}`;

    return `${names.slice(0, -1).join(", ")} & ${names[names.length - 1]}`;
  };

  const sellerNames = formatPartyNames(sellers, data?.sellerNames || "");
  const purchaserNames = formatPartyNames(
    purchasers,
    data?.purchaserNames || "",
  );

  const purchaserCount = purchasers.length || 1;

  const iWe = purchaserCount === 1 ? "I" : "We";
  const iWeHave = purchaserCount === 1 ? "I have" : "We have";
  const myOur = purchaserCount === 1 ? "my" : "our";
  const meUs = purchaserCount === 1 ? "me" : "us";
  const iAmWeAre = purchaserCount === 1 ? "I am" : "We are";
  const deponentDesignation = purchaserCount === 1 ? "Deponent" : "Deponents";

  // --- AGE FORMATTING ---
  const ages = purchasers.map((p) => p.age).filter(Boolean);
  let ageString = "";
  if (ages.length === 1) {
    ageString = `aged ${ages[0]} years`;
  } else if (ages.length === 2) {
    ageString = `aged ${ages[0]} and ${ages[1]} years respectively`;
  } else if (ages.length > 2) {
    ageString = `aged ${ages.slice(0, -1).join(", ")} and ${ages[ages.length - 1]} years respectively`;
  }

  // --- PAN FORMATTING ---
  const purchaserPan = purchasers
    .map((p) => p.pan)
    .filter(Boolean)
    .join(", ");
  const panString = purchaserPan ? `having (PAN NO. ${purchaserPan})` : "";

  // --- STATUS FORMATTING ---
  const statusParts = [];
  if (purchaserCount === 1) {
    statusParts.push("an adult");
    statusParts.push("Indian inhabitant");
    if (data?.purchaserAddress)
      statusParts.push(`Resident at ${data.purchaserAddress}`);
  } else if (purchaserCount === 2) {
    statusParts.push("both adults");
    statusParts.push("Indian inhabitants");
    if (data?.purchaserAddress)
      statusParts.push(`Residents at ${data.purchaserAddress}`);
  } else {
    statusParts.push("all adults");
    statusParts.push("Indian inhabitants");
    if (data?.purchaserAddress)
      statusParts.push(`Residents at ${data.purchaserAddress}`);
  }
  const purchaserStatus = statusParts.join(", ");

  // Combine intro parts dynamically so commas format perfectly
  const introParts = [];
  if (ageString) introParts.push(ageString);
  if (panString) introParts.push(panString);
  if (purchaserStatus) introParts.push(purchaserStatus);

  const introText = introParts.join(", ");

  // --- PROPERTY & LEASE FORMATTING ---
  const propertyAddress = data?.propertyAddress || "";

  const validUptoString = data?.leaseValidUpto
    ? `The lease granted is valid upto <strong>${data.leaseValidUpto}</strong>.`
    : "";

  // --- DATE FORMATTING ---
  // Helper to add 'th', 'st', 'nd', 'rd' to numbers
  const getOrdinal = (n) => {
    if (isNaN(n)) return "___";
    const s = ["th", "st", "nd", "rd"];
    const v = n % 100;
    return n + (s[(v - 20) % 10] || s[v] || s[0]);
  };

  let execDay = "___";
  let execMonth = "__________";
  let execYear = "___";

  if (data?.executionDateFormatted) {
    const parts = data.executionDateFormatted.split(".");
    if (parts.length === 3) {
      execDay = getOrdinal(parseInt(parts[0], 10));
      const m = new Date(parts[2], parseInt(parts[1], 10) - 1, parts[0]);
      execMonth = m.toLocaleString("default", { month: "long" });
      execYear = parts[2].replace("20", "");
    }
  }

  const dateLine = `On this <strong>${execDay}</strong> day of <strong>${execMonth}</strong>, 20<strong>${execYear}</strong>.`;
  const placeOfExec = data?.placeOfExecution || "Navi Mumbai";

  // --- FIXED: Helper to stack signatures one below the other if 2 or more ---
  const renderStackedSignatures = (namesString) => {
    if (!namesString) {
      return `
        <br><br><br>
        <span style="white-space: nowrap; font-family: inherit; font-size: inherit;">___________________________</span><br>
        <strong style="white-space: nowrap; font-family: inherit; font-size: inherit;">______________________</strong>
      `;
    }

    // Splits multiple names using commas, 'and', or '&'
    const names = namesString
      .split(/,| and | & |&/i)
      .map((n) => n.trim())
      .filter((n) => n);

    // Stacks them with their own signature line (uses <br> for DOCX safety)
    return names
      .map(
        (n) => `
        <br><br><br>
        <span style="white-space: nowrap; font-family: inherit; font-size: inherit;">___________________________</span><br>
        <strong style="white-space: nowrap; font-family: inherit; font-size: inherit;">${n}</strong>`,
      )
      .join("");
  };

  return `
    <div style="font-family: 'Cambria', serif; font-size: 11pt; line-height: 1.8; text-align: justify; color: #000; padding: 40px; max-width: 850px; margin: 0 auto;">
      
      <h2 style="text-align: center; font-weight: bold; text-transform: uppercase; margin-bottom: 50px; font-size: 14pt; text-decoration: underline;">
        AFFIDAVIT CUM UNDERTAKING FOR TRANSFER
      </h2>

      <p style="margin-bottom: 45px;">
        <strong>${purchaserNames}</strong>, ${introText}, do hereby as follows.
      </p>

      <p style="margin-bottom: 40px; margin-top: 60px;">
        <strong>${propertyAddress}</strong>,
        (hereinafter called the said "<strong>${pTypeTitle}</strong>"),
        is agreed to be leased or granted lease by
        <strong>
          CITY AND INDUSTRIAL DEVELOPMENT CORPORATION OF MAHARASHTRA LTD.
        </strong>
        (hereinafter for the sake of brevity referred to as
        "<strong>THE CORPORATION</strong>")
        to <strong>${sellerNames}</strong>,
        original lessee for the purpose of residential.
        ${validUptoString}
      </p>

      <p style="padding-left: 35px; text-indent: -35px; margin-bottom: 20px; margin-top: 40px;">
        1. That the Original Lessee has agreed to assign / sale the
        above described property in ${myOur} favour and accordingly
        ${iWeHave} agreed to accept the assignment or sale subject
        to the condition that the Corporation grants permission for
        such alienation or transfer.
      </p>

      <p style="padding-left: 35px; text-indent: -35px; margin-bottom: 20px;">
        2. ${iAmWeAre} aware about the terms and conditions of the
        lease granted in favour of the original lessee by the
        Corporation and ${iWe.toLowerCase()} hereby unconditionally
        agree to abide by these terms and conditions.
      </p>

      <p style="padding-left: 35px; text-indent: -35px; margin-bottom: 20px;">
        3. ${iAmWeAre} also aware that ${iWe.toLowerCase()} ${purchaserCount === 1 ? "am" : "are"}
        not entitled to transfer, sell, assign, mortgage,
        under-let or otherwise transfer wholly or partly the
        demise premises or interest therein or wholly or partly
        part with possession of the demise premises or permit
        any person to use wholly or partly the demise premises
        without obtaining the permission in writing from the
        Corporation.
      </p>

      <p style="padding-left: 35px; text-indent: -35px; margin-bottom: 20px;">
        4. ${iWe} also undertake the liability to remove at
        ${myOur} cost unauthorized construction if found to
        have been made by the transferor.
      </p>

      <p style="padding-left: 35px; text-indent: -35px; margin-bottom: 20px;">
        5. ${iWe} hereby declare that the transfer application
        has been duly signed by the original lessee. If there
        is any discrepancy appearing in the signature on the
        original agreement and this transfer application,
        then for such discrepancy,
        ${iWe} will be solely responsible and the Corporation
        will not be liable or responsible for effecting transfer
        on the basis of such an application. ${iWe} further
        undertake that if any loss or damage is caused to the
        Corporation due to this transfer in ${myOur} favour,
        ${purchaserCount === 1 ? "I shall" : "we shall"}
        indemnify or keep indemnified the Corporation.
      </p>

      <p style="padding-left: 35px; text-indent: -35px; margin-bottom: 20px;">
        6. ${iWe} also hereby undertake that whatever
        outstanding dues are payable by the original lessee,
        ${iWe} will pay the same without hesitation and
        also further undertake to pay the service charges,
        water charges or fees of the association as per the
        existing rules.
      </p>

      <p style="padding-left: 35px; text-indent: -35px; margin-bottom: 40px;">
        7. Failure on ${myOur} part or breach of any terms and
        conditions, the Corporation is entitled to evict
        ${meUs} from the said property or to initiate any action
        as per the conditions of lease.
      </p>

      <div style="text-align:left; margin-top: 40px;">
        Solemnly affirmed at <strong>${placeOfExec}</strong>
        <br />
        ${dateLine}
      </div>

      <!-- FIXED: DOCX-safe invisible table, strictly pinned left/right, fully stacked signatures inside -->
      <table width="100%" cellpadding="0" cellspacing="0" style="margin-top: 40px; border: none; border-collapse: collapse;">
        <tr>
          <td width="50%" align="left" valign="top" style="border: none; text-align: left; font-family: inherit; font-size: inherit;">
            <br><br><br>
            Identified by me.<br><br><br>
            ___________________________
          </td>
          <td width="50%" align="center" valign="top" style="border: none; text-align: center; font-family: inherit; font-size: inherit;">
            ${renderStackedSignatures(purchaserNames)}<br><br>
            <strong>(${deponentDesignation})</strong>
          </td>
        </tr>
      </table>

    </div>
  `;
};
