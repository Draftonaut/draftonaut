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

export const leaveAndLicenseTemplate = (data) => {
  const {
    execution,
    licensors,
    licensorsAddress,
    licensees,
    licenseesAddress,
    property,
    terms,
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

  // 1. Licensors Logic
  const lCount = licensors ? licensors.length : 0;
  const isPluralLicensor = lCount > 1;
  const licensorAdultText = getAdultText(lCount);
  const licensorInhabitantText = getInhabitantText(lCount);

  let licensorsFormatted = "";
  let licensorPossessive = "their";
  let iWeSayReceived = isPluralLicensor ? "WE SAY RECEIVED" : "I SAY RECEIVED";
  let licensorLabel = isPluralLicensor ? "LICENSORS" : "LICENSOR";

  if (lCount > 0) {
    const formattedLicensors = licensors.map((l, idx) => {
      const prefix = isPluralLicensor ? `${idx + 1}) ` : "";
      const panText =
        l.panCard && l.panCard.trim() !== ""
          ? `, (PAN NO. <strong>${l.panCard.toUpperCase()}</strong>)`
          : "";
      return `${prefix}<strong>${l.title} ${l.fullName}</strong>, aged <strong>${l.age}</strong> years${panText}`;
    });
    licensorsFormatted = joinWithAmpersand(formattedLicensors);

    if (!isPluralLicensor && lCount === 1) {
      const title = licensors[0].title?.toLowerCase().trim() || "";
      if (["mr.", "shri", "mr", "shri."].includes(title)) {
        licensorPossessive = "his";
      } else if (["mrs.", "smt.", "miss", "mrs", "smt"].includes(title)) {
        licensorPossessive = "her";
      } else {
        licensorPossessive = "his/her";
      }
    }
  }

  // 2. Licensees Logic
  const leeCount = licensees ? licensees.length : 0;
  const isPluralLicensee = leeCount > 1;
  const licenseeAdultText = getAdultText(leeCount);
  const licenseeInhabitantText = getInhabitantText(leeCount);

  let licenseesFormatted = "";
  let licenseesNamesOnly = "";
  let licenseePossessive = "their";

  if (leeCount > 0) {
    const formattedLicensees = licensees.map((l, idx) => {
      const prefix = isPluralLicensee ? `${idx + 1}) ` : "";
      const panText =
        l.panCard && l.panCard.trim() !== ""
          ? `, (PAN NO. <strong>${l.panCard.toUpperCase()}</strong>)`
          : "";
      return `${prefix}<strong>${l.title} ${l.fullName}</strong>, aged <strong>${l.age}</strong> years${panText}`;
    });
    licenseesFormatted = joinWithAmpersand(formattedLicensees);
    licenseesNamesOnly = joinWithAmpersand(
      licensees.map((l) => `<strong>${l.title} ${l.fullName}</strong>`),
    );

    if (!isPluralLicensee && leeCount === 1) {
      const title = licensees[0].title?.toLowerCase().trim() || "";
      if (["mr.", "shri", "mr", "shri."].includes(title)) {
        licenseePossessive = "his";
      } else if (["mrs.", "smt.", "miss", "mrs", "smt"].includes(title)) {
        licenseePossessive = "her";
      } else {
        licenseePossessive = "his/her";
      }
    }
  }

  // 3. Financial & Date calculations
  const execDate = formatLegalDate(execution.date);
  const startDate = formatLegalDate(terms.startDate);
  const endDate = formatLegalDate(terms.endDate);
  const depositDate = formatLegalDate(terms.depositDate);

  const rentFormatted = Number(terms.monthlyRent || 0).toLocaleString("en-IN");
  const depositFormatted = Number(terms.securityDeposit || 0).toLocaleString(
    "en-IN",
  );
  const rentInWords = numberToWords(terms.monthlyRent);
  const depositInWords = numberToWords(terms.securityDeposit);

  // Common Paragraph Styles
  const pStyle =
    "font-family: Cambria, serif; font-size: 12pt; text-align: justify; line-height: 1.5; margin-bottom: 12pt; color: #000000;";
  const pStyleLeft =
    "font-family: Cambria, serif; font-size: 12pt; text-align: left; line-height: 1.5; margin: 0; padding: 0; color: #000000;";
  const centerStyle =
    "font-family: Cambria, serif; font-size: 12pt; text-align: center; margin-bottom: 12pt; color: #000000;";
  const titleStyle =
    "font-family: Cambria, serif; font-size: 14pt; text-align: center; margin-bottom: 20pt; color: #000000;";
  const liStyle = "text-align: justify; margin-bottom: 12pt; line-height: 1.5;";

  // ==========================================
  // SIGNATURE BLOCK GENERATOR (Main Agreement)
  // Stacked Vertically - Matches Screenshot
  // ==========================================
  const licensorSignaturesHtml = licensors
    .map(
      (l) => `
    <p align="left" style="${pStyleLeft}">SIGNED AND DELIVERED</p>
    <p align="left" style="${pStyleLeft} font-weight: bold;">${l.title} ${l.fullName}</p>
    <p align="left" style="${pStyleLeft}">by the Within named LICENSOR</p>
    <p align="left" style="${pStyleLeft}">in the presence of............</p>
    <p align="left" style="${pStyleLeft}">1.</p>
    <br><br>
    <p align="left" style="${pStyleLeft} margin-bottom: 30pt;">2.</p>
  `,
    )
    .join("");

  const licenseeSignaturesHtml = licensees
    .map(
      (l) => `
    <p align="left" style="${pStyleLeft}">SIGNED AND DELIVERED</p>
    <p align="left" style="${pStyleLeft}">by the within named LICENSEE</p>
    <p align="left" style="${pStyleLeft} font-weight: bold;">${l.title} ${l.fullName}</p>
    <p align="left" style="${pStyleLeft}">in the presence of ------------</p>
    <p align="left" style="${pStyleLeft}">1.</p>
    <br><br>
    <p align="left" style="${pStyleLeft} margin-bottom: 30pt;">2.</p>
  `,
    )
    .join("");

  // Licensors exact names for receipt
  const licensorNamesHtml = licensors
    .map(
      (l) =>
        `<p style="${pStyleLeft} font-weight: bold; margin-bottom: 5pt;">(${l.title} ${l.fullName})</p>`,
    )
    .join("");

  // ==========================================
  // HTML OUTPUT
  // ==========================================
  return `
    <p align="center" style="${titleStyle}"><strong><u>AGREEMENT OF LEAVE & LICENCE</u></strong></p>
    
    <p align="center" style="${pStyle}">
        This Agreement made at <strong>${execution.place}</strong>, this <strong>${execDate.day}</strong> day of <strong>${execDate.monthName} ${execDate.yearNum}</strong>,
    </p>

    <p align="center" style="${centerStyle}"><strong>BETWEEN</strong></p>

    <p align="justify" style="${pStyle}">
        ${licensorsFormatted}, ${licensorAdultText}, ${licensorInhabitantText}, residing address at <strong>${licensorsAddress}</strong>, hereinafter referred to as <strong>'THE LICENSOR'</strong> (which term/expression shall unless it is repugnant to the context or meaning thereof mean and include ${licensorPossessive} legal heirs, nominees administrators, successors and permitted assigns) of the <strong>ONE PART</strong>.
    </p>

    <p align="center" style="${centerStyle}"><strong>AND</strong></p>

    <p align="justify" style="${pStyle}">
        ${licenseesFormatted}, ${licenseeAdultText}, ${licenseeInhabitantText}, residing at <strong>${licenseesAddress}</strong>, hereinafter referred as <strong>"THE LICENSEE"</strong> (which term/expression shall unless it is repugnant to the context or meaning thereof mean and include ${licenseePossessive} legal heirs nominees, administrators, successors and permitted assigns) of the <strong>OTHER PART</strong>.
    </p>

    <p align="justify" style="${pStyle}">
        <strong>WHEREAS</strong> The Licensor is the Lawful Owner of <strong>${property.address}</strong> (hereinafter referred to as the said Premises and more particularly described in the Schedule herein under).
    </p>

    <p align="justify" style="${pStyle}">
        <strong>AND WHEREAS</strong>, the LICENSEE approached the LICENSOR with a request to grant permission to use and occupy the said Premises for <strong>${property.purpose}</strong> purpose on Leave & License. 
        <strong>AND WHEREAS</strong> the LICENSOR has agreed to grant Leave & License to the Licensee on the following terms and condition.
    </p>

    <p align="left" style="font-family: Cambria, serif; font-size: 12pt; text-align: left; color: #000000; margin-bottom: 12pt;">
        <strong><u>NOW THIS AGREEMENT WITNESSETH AS FOLLOWS:-</u></strong>
    </p>
    <ol style="font-family: Cambria, serif; font-size: 12pt; color: #000000; padding-left: 24pt; margin-bottom: 12pt;">
        <li style="${liStyle}">
            The Licensor hereby grants unto the Licensee its permission and Licence to use for a period of <strong>${terms.durationMonths} MONTHS</strong> from (<strong>${startDate.formatted}</strong> to <strong>${endDate.formatted}</strong>), the said licensed premises together with all fixtures fittings in the said Licensed premises, lying and being there, until terminated by the efflux of time unless determined earlier by the Licensor/Licensee.
        </li>

        <li style="${liStyle}">
            THE LICENSEE shall paid to the LICENSOR a sum of <strong>Rs. ${rentFormatted}/- (RUPEES ${rentInWords})</strong> for <strong>${terms.durationMonths} MONTHS</strong> (<strong>${startDate.formatted}</strong> to <strong>${endDate.formatted}</strong>) as compensation per month in advance on or before the <strong>${terms.rentDueDate}</strong> of each English calendar month and in consideration of the License and permission to use the said Shop hereby granted to the Licensee, the Licensee has paid to the Licensor by way of Security Deposit for such use a sum of <strong>Rs. ${depositFormatted}/- (RUPEES ${depositInWords})</strong> WHEREAS the said Security Deposit shall be kept without interest towards non-payment of electricity charges and other dues, and the said deposit will be refundable at the termination of the Agreement after adjusting such deductions as may be permitted under this Agreement.
        </li>
    </ol>

    <p align="justify" style="${pStyle}"><strong>The Licensee hereby covenants with the Licensor:</strong></p>

    <ol start="3" style="font-family: Cambria, serif; font-size: 12pt; color: #000000; padding-left: 24pt; margin-bottom: 12pt;">
        <li style="${liStyle}">
            To duly and punctually pay the Telephone Bills, M.S.E.D Bills NMMC Charges etc., and every month. The receipts will be handed over to the Licensor immediately after payment or within a month.
        </li>

        <li style="${liStyle}">
            To quit, remove himself, servants and his belongings from the said Licensed premises at the end of the period of <strong>${terms.durationMonths} MONTHS</strong> or upon the earlier termination of the permission and license and with the fixtures and fittings therein in proper conditions, usual wear and tear excepted.
        </li>

        <li style="${liStyle}">
            Not to use the said Licensed premises for any illegal, immoral or improper purpose, or any purpose which is prohibited by NMMC /GOVERNMENT, not to cause, permit or suffer in any part thereof anything which may become a nuisance or annoyance, or cause damage to the LICENSOR or the adjoining owner or occupiers of neighboring properties.
        </li>

        <li style="${liStyle}">
            Not to make any change, alteration or addition in or to the said Licensed premises or the fixtures, fittings and amenities therein. The Licensee is responsible for the damage if any in respect of the said Licensed premises and is liable to the Licensor.
        </li>

        <li style="${liStyle}">
            Not to claim any right of any kind nature whatsoever in the Licensed premises or any part thereof save and except to use the same as the License.
        </li>

        <li style="${liStyle}">
            The Licensee shall use the said licensed premises for the <strong>${property.purpose}</strong> purpose only. The Licensee shall not carry out any acts or activities that are obnoxious, antisocial and illegal or prejudicial to the norms or decency or etiquette or cause nuisance to the other members of the Building of the said Licensed Premises.
        </li>

        <li style="${liStyle}">
            The Licensee shall not store any hazardous/combustible /explosive material or dangerous goods in the said Licensed premises.
        </li>

        <li style="${liStyle}">
            The Licensee shall permit the LICENSOR or his agents or representatives at all reasonable times during the period of Leave and License to enter upon the said Licensed premises for inspecting the state and condition of the same after prior notice to the Licensee.
        </li>

        <li style="${liStyle}">
            The Licensee agrees to deliver vacant and peaceful possession of the said Licensed premises on the expiry of this agreement in as good condition as it was when the License obtained possession.
        </li>

        <li style="${liStyle}">
            The Licensee shall keep the interior of the said Licensed premises in good state of repair and if repair painting distempering etc, is required shall be got done by the Licensee at the Licensee's cost.
        </li>

        <li style="${liStyle}">
            Keep the LICENSOR identified, safe and harmless against any action proceeding, claim or demand made against the LICENSOR if the Licensee may commit any breach of the provisions of any enactments, rules, regulation or notification.
        </li>

        <li style="${liStyle}">
            The Licensee shall be abide by the rules and regulations of the Navi Mumbai Municipal Corporation, Government and any other law for the time being in force and terms and conditions under which the Licensed premises are held by the Licensor.
        </li>

        <li style="${liStyle}">
            The LICENSOR shall be responsible to pay all taxes and duties applicable to and related to the property such as Society /Association outgoings etc and will ensure that the business of the Licensee is not hampered or disturbed for want of discharge of such statutory obligations of Licensor.
        </li>

        <li style="${liStyle}">
            The LICENSOR agrees to permit the licensee on the expiry of the licence period to remove all fittings, appurtenances and other items fixed by the Licensee at the expenses of the Licensee.
        </li>

        <li style="${liStyle}">
            The Licensee shall not be entitled to give the benefit thereof to any other person by Transfer, Assignment Mortgage, Sublease any other right or interest.
        </li>

        <li style="${liStyle}">
            Any type of Liability like sales taxes/Income Taxes and VAT on business done by the Licensee will be borne and paid by the Licensee and the Licensor or Owners shall not be responsible for any such liabilities statutory or civil or criminal on account of business or any act done by the Licensee.
        </li>

        <li style="${liStyle}">
            Any type of Liability like sales taxes/Income Taxes / Service Tax / Excise Duty or any Government Dues State/Central Government on business done by the Licensee will be borne by the Licensee alone and further the Licensor / owner shall not be responsible for any unpaid tax liability and unpaid dues on any legal action for unfair business or violation and breach of law by the Licensee during the conduct of the business from the Licensed premises referred above.
        </li>

        <li style="${liStyle}">
            It is hereby expressly agreed and declared that neither this agreement or anything contained herein shall be deemed to create interest or estate in favour of the Licensee in the said Licensed premises either as tenant or otherwise it being the express intention of the parties that the relationship between the Licensor and the Licensee shall always be that of the Licensor and the Licensee and not that of Landlord and tenant.
        </li>

        <li style="${liStyle}">
            The said Leave and Licence granted hereby shall stand revoked and terminated automatically without any notice whatsoever to the Licensee on the happening of anyone or more of the events mentioned below that is to say. In case the Licensee fails to pay compensation at the date mentioned herein above for two months. For breach of any of the terms and conditions and covenants mentioned in this agreement. If the Licensee becomes Insolvent or compounds with the creditors, and in any of these events the Licensor shall be entitled to take possession of the said Licensed premises.
        </li>

        <li style="${liStyle}">
            Any notice to be served upon the Licensee / Licensor shall be deemed to properly served if sent be Registered post to the respective addresses herein above. The LICENSEE and the LICENSOR shall have the option of terminating this agreement before completion of its term by giving one month's prior notice in writing to other party.
        </li>

        <li style="${liStyle}">
            IT IS HEREBY agreed between the parties that immediately on the termination of the permission or the earlier revocation thereof the Licensee shall at its own costs remove itself together with all articles and things belonging to the Licensee and deliver to the Licensor peaceful vacant possession of the said Licensed premises by removing all articles and things lying and being therein in the said Licensed premises without any hindrance or delay.
        </li>

        <li style="${liStyle}">
            Any Amendment in the above terms and conditions shall only be made by an instrument in writing signed by both the parties hereto.
        </li>

        <li style="${liStyle}">
            This Agreement shall be governed by (a) Indian Contract Act 1882 and (b) the LICENSEE specifically agrees to be bound by Section 24 of the Maharashtra Rent Control Act 1999 (hereinafter referred to as the said RENT ACT) as at present in force and shall not be affected to the prejudice of the owner by any change in the said provision of relevant law which might be adverse to the interest of the LICENSOR. VIZ. Section 24 of the said RENT ACT, which read as follows:
        </li>

        <li style="${liStyle}">
            Not withstanding anything contained in this Act, a LICENSEE in possession or occupation of premises given to him/her/they on licence for residence shall deliver possession of such premises to the landlord on expiry of the period of licence and on the landlord or expiry of the period of licence and of the failure of the license to so deliver the possession the licensed premises a landlord shall be entitled to recover possession of such premises from a LICENSEE on the expiry of the period of licence, by making an application to the Competent Authority and the Competent Authority on being satisfied that the period of licence has expired, shall pass as order for eviction of a LICENSEE.
        </li>

        <li style="${liStyle}">
            Any LICENSEE who does not deliver possession of the premises to the landlord on expiry of the period of licence and continuous to be in possession of the licence and continuous to be to be in possession of the licensed premises till he/she/they is dispossessed be the component Authority shall be liable to pay damages at double the rate of the licence fee or charge of the premises fixed under the agreement of licence.
        </li>

        <li style="${liStyle}">
            The Competent Authority shall not entertain any claim of whatsoever nature from any other person who is not a LICENSEE according to the agreement of licence.
        </li>

        <li style="${liStyle}">
            That under the provision of the said RENT ACT I the said LICENSOR enhanced rent i.e DOUBLE of the Rent per month I if he/they fails to vacate the Shop on due date and shall he/she/they also liable for prosecution under the aforesaid provision of the Maharashtra Rent Control Act 1999 I at the cost and consequences of the said LICENSEE.
        </li>

        <li style="${liStyle}">
            It is hereby agreed by and between both the Parties that any NMMC Tax I Government Body Tax which increase in between Leave and License Period for the business conducted by the Licensee in the said premises shall be borne and paid Licensor.
        </li>

        <li style="${liStyle}">
            This Agreement shall be executed in duplicate. The shall retain original Agreement and the Licensee the duplicate thereof.
        </li>

        <li style="${liStyle}">
            The LICENSEE is not permitted to use this Agreement for any LOAN or CREDIT CARDS.
        </li>

        <li style="${liStyle}">
            THE LICENSEE do hereby undertake to furnish all his Legal Document and his Personal detail to get Police NOC from the Concerned Police Station and If it is necessary The LICENSEE hereby agrees to present in the concerned police Station.
        </li>

        <li style="${liStyle}">
            This agreement shall be subjected to the exclusive jurisdiction of courts of <strong>${execution.place}</strong>.
        </li>
    </ol>

    <p align="justify" style="${pStyle}">
        IN WITNESS WHEREOF the parties have set and subscribed their respective hands the on day of the month and the year first hereinabove written :
    </p>

    <br>
    
    ${licensorSignaturesHtml}
    
    ${licenseeSignaturesHtml}

    <!-- ======================================================= -->
    <!-- RECEIPT SECTION (NEW PAGE & EXACT IMAGE LAYOUT) -->
    <!-- ======================================================= -->
    <div style="page-break-before: always; mso-break-type: page-break;"></div>

    <p align="center" style="${titleStyle}"><strong><u>RECEIPT</u></strong></p>

    <p align="justify" style="${pStyle}">
        Received the sum of <strong>Rs. ${depositFormatted}/-(RUPEES ${depositInWords})</strong> in <strong>${terms.depositMode}</strong>, dated <strong>${depositDate.formatted}</strong> from <strong>${licenseesNamesOnly}</strong>, the Licensee herein above named towards the Security Deposit in respect of <strong>${property.address}</strong>, to be paid under this Agreement.
    </p>

    <br>

    <p style="font-family: Cambria, serif; font-size: 12pt; margin-left: 50%; text-align: center; color: #000000; line-height: 1.8;">
        ${iWeSayReceived}<br>
        <strong>Rs. ${depositFormatted}/-</strong>
    </p>

    <br><br><br><br>

    ${licensors.map((l) => `<p style="font-family: Cambria, serif; font-size: 12pt; margin-left: 50%; text-align: center; color: #000000; font-weight: bold; line-height: 1.5;">(${l.title} ${l.fullName})</p>`).join("")}

    <p align="left" style="font-family: Cambria, serif; font-size: 12pt; text-align: left; color: #000000; font-weight: bold; margin-top: 10pt;">
        ${licensorLabel}
    </p>

    <p align="left" style="font-family: Cambria, serif; font-size: 12pt; text-align: left; color: #000000; font-weight: bold; text-decoration: underline; margin-top: 10pt; margin-bottom: 10pt;">
        WITNESS:
    </p>

    <p align="left" style="font-family: Cambria, serif; font-size: 12pt; text-align: left; color: #000000; margin-bottom: 40pt;">
        1. 
    </p>

    <p align="left" style="font-family: Cambria, serif; font-size: 12pt; text-align: left; color: #000000; margin-bottom: 20pt;">
        2. 
    </p>
  `;
};
