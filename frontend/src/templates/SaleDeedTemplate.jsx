import React, { useEffect, useState } from "react";

// Number to Words Converter for the Consideration Amount
const amountToWords = (amount) => {
  if (!amount || isNaN(amount)) return "______________________";
  const num = parseInt(amount, 10);
  if (num === 0) return "Zero";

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
    let str = "";
    if (n > 9) {
      str += b[Math.floor(n / 10)] + " ";
      n %= 10;
    }
    if (n > 0) {
      str += a[n] + " ";
    }
    return str.trim();
  };

  let wordStr = "";
  let tempAmount = num;
  if (Math.floor(tempAmount / 10000000) > 0) {
    wordStr += inWords(Math.floor(tempAmount / 10000000)) + " Crore ";
    tempAmount %= 10000000;
  }
  if (Math.floor(tempAmount / 100000) > 0) {
    wordStr += inWords(Math.floor(tempAmount / 100000)) + " Lakh ";
    tempAmount %= 100000;
  }
  if (Math.floor(tempAmount / 1000) > 0) {
    wordStr += inWords(Math.floor(tempAmount / 1000)) + " Thousand ";
    tempAmount %= 1000;
  }
  if (Math.floor(tempAmount / 100) > 0) {
    wordStr += inWords(Math.floor(tempAmount / 100)) + " Hundred ";
    tempAmount %= 100;
  }
  if (tempAmount > 0) {
    wordStr += (wordStr !== "" ? "and " : "") + inWords(tempAmount);
  }

  return wordStr.trim() + " Only";
};

function SaleDeedTemplate() {
  const [data, setData] = useState({
    sellersArray: [],
    purchasersArray: [],
    paymentsArray: [],
    propertyAddress: "",
    societyName: "",
    shareCertificateNumber: "",
    shareCertFrom: "",
    shareCertTo: "",
    considerationAmount: "",
    dateOfExecutionFormatted: "",
    placeOfExecution: "",
    sellerAddress: "",
    purchaserAddress: "",
  });

  const [extractedHistory, setExtractedHistory] = useState([]);

  useEffect(() => {
    const savedData = localStorage.getItem("saleDeedData");
    if (savedData) {
      setData(JSON.parse(savedData));
    }

    const savedHistory = localStorage.getItem("extractedHistory");
    if (savedHistory) {
      setExtractedHistory(JSON.parse(savedHistory));
    }
  }, []);

  const handlePrint = () => window.print();

  // =========================================================================
  // PERFECT PLURALIZATION & PRONOUN LOGIC
  // =========================================================================
  const sellers = data.sellersArray || [];
  const purchasers = data.purchasersArray || [];

  const sCount = sellers.length;
  const pCount = purchasers.length;

  const sSuffix = sCount > 1 ? "S" : "";
  const pSuffix = pCount > 1 ? "S" : "";

  const sPronoun =
    sCount > 1 ? "their" : sellers[0]?.title === "Mr." ? "his" : "her";
  const pPronoun =
    pCount > 1 ? "their" : purchasers[0]?.title === "Mr." ? "his" : "her";

  const sVerb = sCount > 1 ? "are" : "is";

  // =========================================================================
  // PERFECT GRAMMAR PARTY RENDERER
  // =========================================================================
  const renderParties = (parties, commonAddress, role) => {
    if (!parties || parties.length === 0) return `[${role} Details Missing]`;

    const elements = [];
    parties.forEach((p, i) => {
      const isLast = i === parties.length - 1;
      const isSecondToLast = i === parties.length - 2;

      // Add Numbering if multiple
      if (parties.length > 1) {
        elements.push(<span key={`num-${i}`}>{i + 1}) </span>);
      }

      // Add Name and Details
      elements.push(
        <span key={`name-${i}`}>
          <strong>
            {p.title} {p.fullName || `[${role} NAME]`}
          </strong>
          , aged {p.age || "___"} years, having (Pan No.{" "}
          <strong>{p.panCard || "__________"}</strong>)
        </span>,
      );

      // Add appropriate separators (&, comma)
      if (parties.length === 2 && i === 0) {
        elements.push(<span key={`sep-${i}`}>, & </span>);
      } else if (parties.length > 2) {
        if (isSecondToLast) {
          elements.push(<span key={`sep-${i}`}>, & </span>);
        } else if (!isLast) {
          elements.push(<span key={`sep-${i}`}>, </span>);
        }
      }
    });

    // Determine correct pluralization for the suffix
    let suffix = "";
    if (parties.length === 1) {
      suffix = ", an adult, Indian inhabitant, residing at ";
    } else if (parties.length === 2) {
      suffix = ", both are adults, Indian inhabitants, residing at ";
    } else {
      suffix = ", all are adults, Indian inhabitants, residing at ";
    }

    elements.push(
      <span key="suffix">
        {suffix}
        <strong>{commonAddress || "_________________________________"}</strong>
      </span>,
    );

    return <>{elements}</>;
  };

  const totalShares = (from, to) => {
    const f = parseInt(from);
    const t = parseInt(to);
    if (!isNaN(f) && !isNaN(t) && t >= f) return t - f + 1;
    return "_____";
  };

  return (
    <div className="min-h-screen bg-slate-100 py-10 font-serif text-slate-900">
      {/* Action Bar */}
      <div className="fixed top-4 right-4 print:hidden flex gap-4 z-50">
        <button
          onClick={handlePrint}
          className="bg-[#8D81F2] text-white px-6 py-2 shadow-lg hover:bg-[#7b6fdf] transition-colors rounded-none font-sans font-medium"
        >
          PRINT SALE DEED
        </button>
      </div>

      {/* A4 Document Container */}
      <div className="max-w-[210mm] mx-auto bg-white p-[20mm] shadow-2xl print:shadow-none print:p-0 print:max-w-full text-justify text-[14px] leading-relaxed">
        <h1 className="text-center text-xl font-bold underline mb-8">
          DEED OF ASSIGNMENT CUM SALE DEED
        </h1>

        <div className="space-y-6">
          {/* PLACE OF EXECUTION AND DATE CLAUSE */}
          <p>
            THIS DEED OF ASSIGNMENT CUM SALE DEED is made and entered into at{" "}
            <strong>{data.placeOfExecution || "_________________"}</strong>, on
            this{" "}
            <strong>
              {data.dateOfExecutionFormatted || "___ day of _______, 20__"}
            </strong>
            .
          </p>

          <p className="text-center font-bold">BETWEEN</p>

          <p>
            {renderParties(data.sellersArray, data.sellerAddress, "SELLER")},
            hereinafter referred to as{" "}
            <strong>
              "THE TRANSFEROR{sSuffix}/SELLER{sSuffix}"
            </strong>
            , (which expression shall unless it be repugnant to the context or
            meaning thereof shall mean and include {sPronoun} heirs, executors,
            administrators & assigns) of the One Part;
          </p>

          <p className="text-center font-bold">AND</p>

          <p>
            {renderParties(
              data.purchasersArray,
              data.purchaserAddress,
              "PURCHASER",
            )}
            , hereinafter referred to as{" "}
            <strong>
              "THE TRANSFEREE{pSuffix}/PURCHASER{pSuffix}"
            </strong>{" "}
            (which expression shall unless it be repugnant to the context or
            meaning thereof shall mean and include {pPronoun} heirs, executors,
            administrators and assigns) of the Other Part.
          </p>

          {/* ========================================================================= */}
          {/* STATIC & EXTRACTED HISTORY CLAUSES                                      */}
          {/* ========================================================================= */}

          <p>
            <strong>AND WHEREAS:</strong>
          </p>
          <p>
            The City and Industrial Development Corporation of Maharashtra Ltd.
            is a Government Company within the meaning of the Companies Act,
            1956, (hereinafter referred to as "The Corporation/CIDCO") having
            its registered office at "Nirmal", 2nd floor, Nariman Point, Mumbai
            - 400 021. The Corporation has been declared as a New Town
            Development Authority, under the provisions of sub sec. (3-A) of
            Section 113 of the Maharashtra Regional and Town Planning Act, 1966
            (Maharashtra Act No. XXXVIII of 1966 hereinafter referred to as 'the
            said Act') for the New Town of Navi Mumbai by Government of
            Maharashtra in the exercise of its powers of the area designated as
            Site for New Town under sub-section (1) of Section 113 of the said
            Act.
          </p>

          <p>
            <strong>AND WHEREAS:</strong>
          </p>
          <p>
            The State Government has acquired lands within the designated area
            of Navi Mumbai and vested the same in the Corporation by an order
            duly made on that behalf as per the provisions of Sec.113 of the
            said Act.
          </p>

          <p>
            <strong>AND WHEREAS:</strong>
          </p>
          <p>
            By virtue of being the Development Authority the Corporation has
            been empowered under Section 118 of the said Act to dispose off any
            land acquired by it or vested into it in accordance with the
            proposal approved by the State Government under the said Act.
          </p>

          {/* INJECT AI EXTRACTED HISTORY HERE */}
          {extractedHistory.length > 0 ? (
            extractedHistory.map((historyItem, index) => (
              <React.Fragment key={index}>
                <p>
                  <strong>AND WHEREAS:</strong>
                </p>
                <p>{historyItem}</p>
              </React.Fragment>
            ))
          ) : (
            <div className="p-4 border-2 border-dashed border-red-200 bg-red-50 text-red-500 font-sans print:hidden">
              [Document Upload History Will Appear Here - If you skipped the
              upload step, this section is hidden in print. If you need the
              chain of agreements, go back and upload the previous document.]
            </div>
          )}

          <p>
            <strong>AND WHEREAS:</strong>
          </p>
          <p>
            The Transferor{sSuffix} {sVerb} the Member of{" "}
            <strong>{data.societyName || "[SOCIETY NAME]"}</strong>, a Society
            registered under the Maharashtra Co-operative Societies Act, 1960
            (hereinafter for brevity's sake referred to as the said Society) and{" "}
            {sVerb} holding {totalShares(data.shareCertFrom, data.shareCertTo)}{" "}
            Shares of Rs. 50/- each, bearing distinctive numbers from{" "}
            <strong>{data.shareCertFrom || "___"}</strong> to{" "}
            <strong>{data.shareCertTo || "___"}</strong>, under Share
            Certificate No.{" "}
            <strong>{data.shareCertificateNumber || "___"}</strong>, issued in{" "}
            {sPronoun} favour by the said Society.
          </p>

          <p>
            <strong>AND WHEREAS:</strong>
          </p>
          <p>
            Because of the membership of the said Society through the ownership
            of the aforesaid Share Certificate, the Transferor{sSuffix} {sVerb}{" "}
            well and sufficiently entitled to a Residential Premises situated at{" "}
            <strong>{data.propertyAddress || "[FULL PROPERTY ADDRESS]"}</strong>{" "}
            (hereinafter referred to as the said Premises). AND WHEREAS the said
            premises is in occupation and possession of the Transferor{sSuffix},
            subject to the bye-laws rules and regulations of the said Society.
          </p>

          <p>
            <strong>AND WHEREAS:</strong>
          </p>
          <p>
            The Transferor{sSuffix} {sVerb} desirous of transferring the shares
            of the said Society together with the occupancy and other rights,
            title and interest and incidental rights, benefits in the said
            premises in the said Society to the Transferee{pSuffix}, free from
            all encumbrances and liabilities, on the basis of AS IS WHERE IS
            along with the amounts standing to the credit of the Transferor
            {sSuffix}, on this day in the books of the said Society towards the
            deposits, stocks, bonds, sinking fund, dividends and any other
            amounts to which the Transferor{sSuffix} {sVerb} legitimately
            entitled to in {sPronoun} capacity as the member of the said
            Society.
          </p>

          <p>
            <strong>AND WHEREAS:</strong>
          </p>
          <p>
            The Transferee{pSuffix} {pCount > 1 ? "are" : "is"} desirous and
            agreeable to purchase the said shares and occupancy and other
            rights, title, interest and incidental rights and benefits in the
            said premises in the Society, free from all encumbrances and
            liabilities, on the basis of AS IS WHERE IS along with the amounts
            standing to the credit of the Transferor{sSuffix} in the said
            Society, on the terms and conditions agreed between the parties
            hereto. The Transferee{pSuffix} {pCount > 1 ? "have" : "has"} seen
            the aforesaid documents and plans and satisfied themselves about the
            Title of the Transferor{sSuffix} to the said property and {sPronoun}{" "}
            right to sell the same and have agreed to release, convey all the
            rights in respect of the aforesaid demised premises, at or for a
            price of{" "}
            <strong>
              Rs. {data.considerationAmount || "______________"}/- (Rupees{" "}
              {amountToWords(data.considerationAmount)})
            </strong>{" "}
            being the full & final sale/purchase price.
          </p>

          <h2 className="text-center font-bold mt-8 mb-6 uppercase text-lg">
            NOW THIS INDENTURE WITNESSETH THAT:
          </h2>

          <p>
            <strong>1)</strong> In consideration of the sum{" "}
            <strong>
              Rs. {data.considerationAmount || "______________"}/- (Rupees{" "}
              {amountToWords(data.considerationAmount)})
            </strong>{" "}
            paid by the Transferee{pSuffix} to the Transferor{sSuffix}, being
            the full & final amount of Consideration in respect of the Premises,
            [the receipt whereof the Transferor{sSuffix} doth hereby admit and
            acknowledge and forever discharge, acquit & release the Transferee
            {pSuffix} of the same and every part thereof], the Transferor
            {sSuffix} doth hereby assign and transfer all {sPronoun} right,
            interest, title and benefits mentioned hereinabove, including the
            deposits standing to the credit of the Transferor{sSuffix} with the
            said Society, TO HAVE AND TO HOLD the same unto and to the
            Transferee{pSuffix} absolutely but subject to the conditions on
            which the Transferor{sSuffix} held the same. The Transferee{pSuffix}{" "}
            doth hereby agree to take the said Premises along with shares
            bearing distinctive numbers from{" "}
            <strong>{data.shareCertFrom || "___"}</strong> to{" "}
            <strong>{data.shareCertTo || "___"}</strong>, under Share
            Certificate No.{" "}
            <strong>{data.shareCertificateNumber || "___"}</strong>, issued in{" "}
            {sPronoun} favour by the said Society, subject to such conditions
            contained therein. The Transferor{sSuffix} doth hereby agree to
            indemnify the Transferee{pSuffix} against all damages and losses,
            occasioned as a result of defect-in-title or want-of-title to the
            said Premises along with the shares, or for any reason the said
            Premises along with shares, is not transferred to the name of the
            Transferee{pSuffix}, or if the Transferee{pSuffix}{" "}
            {pCount > 1 ? "are" : "is"} refused membership of the said
            Co-operative Housing Society known as{" "}
            <strong>{data.societyName || "[SOCIETY NAME]"}</strong>, or the
            Transferee{pSuffix} are dispossessed off the said Premises along
            with shares by the CIDCO Ltd and others, as a result thereof. AND
            the Transferor{sSuffix} further agrees and covenants with the
            Transferee{pSuffix} to execute all other documents and/or Deeds and
            to do all acts, things and deeds as may be necessary to complete and
            make perfect the title of the Transferee{pSuffix} to the said
            Premises along with the said shares.
          </p>

          <p>
            <strong>2)</strong> The Transferor{sSuffix}{" "}
            {sCount > 1 ? "have" : "has"} handed over the vacant and peaceful
            possession of the said Premises to the Transferee{pSuffix}, on
            receipt of full & final consideration of the sale price.
          </p>

          <p>
            <strong>3)</strong> It has been agreed by and between the parties
            hereto that the Transferor{sSuffix} shall bear and pay all the
            outgoings to the said Society/ MSED/and/or any other authorities
            concerned, payable in respect of the said Premises for and up to the
            month in which the Transferor{sSuffix} shall hand over vacant and
            peaceful possession of the said Premises to the Transferee{pSuffix}{" "}
            and the Transferee{pSuffix} shall bear and pay all such outgoings to
            the said Society/ MSED/ and/or any other authorities concerned, from
            the month immediately following the month in which the Transferee
            {pSuffix} shall take over vacant and peaceful possession of the said
            Premises from the Transferor{sSuffix}. However, any
            obligation/obligations which accrue/s or arise/s after handing over
            of peaceful possession of the said Premises by the Transferor
            {sSuffix} to the Transferee{pSuffix}, the same shall be borne & paid
            by the Transferee{pSuffix} and the Transferor{sSuffix} shall not be
            liable for any such obligation/s.
          </p>

          {/* SHARE CERTIFICATE NUMBER CLAUSE 4 */}
          <p>
            <strong>4)</strong> The Transferee{pSuffix} doth covenant with the
            Transferor{sSuffix} and undertake that the Transferee{pSuffix} shall
            not without the previous permission in writing of the Society as the
            case may be, let, sub-let, sell, transfer, assign or part with{" "}
            {pPronoun} interest or beneficiary of this Assignment by way of
            sale, gift, lease or in any other manner in favour of any
            person/persons or part with the possession of the said Premises
            along with the shares bearing distinctive numbers from{" "}
            <strong>{data.shareCertFrom || "___"}</strong> to{" "}
            <strong>{data.shareCertTo || "___"}</strong>, under Share
            Certificate No.{" "}
            <strong>{data.shareCertificateNumber || "___"}</strong>, issued in{" "}
            {sPronoun} favour by the said Society.
          </p>

          <p>
            <strong>5)</strong> The Transferee{pSuffix} doth hereby covenant
            with and undertake with the Transferor{sSuffix}, that they, the
            Transferee{pSuffix} shall observe and perform the terms and
            conditions and covenants contained in the hereinbefore recited
            Agreement, in so far as the same relates to the said premises and
            shall also observe and comply with the Bye-Laws of the Society, and
            shall indemnify and keep indemnified the Transferor{sSuffix} against
            non-observance or non-performance thereof.
          </p>

          <h3 className="text-center font-bold mt-10 mb-4 underline uppercase">
            SCHEDULE OF THE LAND
          </h3>
          <p>
            ALL THAT PIECE OR PARCEL OF LAND lying and being at
            _________________, containing by admeasurement ____________ Sq.Mtrs
            or thereabouts, and bounded as follows that is to say:-
            <br />
            <br />
            On Or Towards The North By : _______________________
            <br />
            On Or Towards The East By : _______________________
            <br />
            On Or Towards The South By : _______________________
            <br />
            On Or Towards The West By : _______________________
          </p>

          <h3 className="text-center font-bold mt-10 mb-4 underline uppercase">
            SCHEDULE OF THE FLAT
          </h3>
          <p>
            The Premises admeasuring about ________ Sq. Ft. Built Up Area, or
            thereabouts, in the Building Society known as{" "}
            <strong>{data.societyName || "[SOCIETY NAME]"}</strong>, situated at{" "}
            <strong>{data.propertyAddress || "[FULL PROPERTY ADDRESS]"}</strong>
            , hereinafter referred the "Said Flat", and bounded as follows, that
            is to say;
          </p>

          <div className="mt-16 pt-8 border-t border-slate-300 break-inside-avoid">
            <p className="mb-12">
              In Witness Whereof the Parties hereto have Set and Subscribed
              their Respective Hands and Seals the Day and the Year First
              Hereinabove Written:
            </p>

            <div className="flex justify-between mt-8">
              <div className="w-1/2">
                <p>Signed, Sealed and Delivered by the</p>
                <p>
                  Within named,{" "}
                  <strong>
                    THE TRANSFEROR{sSuffix}/SELLER{sSuffix}
                  </strong>
                </p>
                <div className="font-bold mt-12 space-y-6">
                  {sellers.map((s, i) => (
                    <p key={i}>
                      {s.title} {s.fullName || "_________________________"}
                    </p>
                  ))}
                </div>
                <p className="mt-6">in the presence of</p>
                <p className="mt-2">1.</p>
                <p className="mt-2">2.</p>
              </div>
              <div className="w-1/2">
                <p>SIGNED AND DELIVERED BY THE</p>
                <p>
                  Within named{" "}
                  <strong>
                    TRANSFEREE{pSuffix}/PURCHASER{pSuffix}
                  </strong>
                </p>
                <div className="font-bold mt-12 space-y-6">
                  {purchasers.map((p, i) => (
                    <p key={i}>
                      {p.title} {p.fullName || "_________________________"}
                    </p>
                  ))}
                </div>
                <p className="mt-6">in the presence of</p>
                <p className="mt-2">1.</p>
                <p className="mt-2">2.</p>
              </div>
            </div>
          </div>

          <div className="page-break my-16 border-t-[3px] border-black border-dashed print:border-none print:page-break-before"></div>

          {/* ========================================================================= */}
          {/* RECEIPT SECTION                                                           */}
          {/* ========================================================================= */}

          <h2 className="text-center font-bold text-xl mb-8 tracking-[0.5em] underline">
            R E C E I P T
          </h2>
          <p>
            RECEIVED of and from the within named Transferee{pSuffix},{" "}
            <strong>
              {purchasers.map((p) => p.fullName).join(", ") ||
                "[PURCHASER NAMES]"}
            </strong>
            , the sum of{" "}
            <strong>
              Rs. {data.considerationAmount || "______________"}/- (Rupees{" "}
              {amountToWords(data.considerationAmount)})
            </strong>{" "}
            being the Full and Final payment amount of sale price of
            consideration of the said Premises situated at{" "}
            <strong>{data.propertyAddress || "[PROPERTY ADDRESS]"}</strong>, in
            the Building Society known as{" "}
            <strong>{data.societyName || "[SOCIETY NAME]"}</strong>,
            (hereinafter referred to as the said Premises) as within mentioned
            the day and the year first hereinabove written paid by the
            Transferee{pSuffix} to{" "}
            {sPronoun === "his" || sPronoun === "her" ? "me" : "us"}.
          </p>

          <h3 className="text-center font-bold mt-8 mb-4 underline">
            PAYMENT SCHEDULE
          </h3>
          <table className="w-full border-collapse border border-black mb-8 text-sm">
            <thead>
              <tr>
                <th className="border border-black p-2">SR. NO.</th>
                <th className="border border-black p-2">
                  CHEQUE / RTGS REF NO.
                </th>
                <th className="border border-black p-2">DATE & BANK</th>
                <th className="border border-black p-2">AMOUNT</th>
              </tr>
            </thead>
            <tbody>
              {data.paymentsArray && data.paymentsArray.length > 0 ? (
                data.paymentsArray.map((payment, index) => (
                  <tr key={index}>
                    <td className="border border-black p-2 text-center">
                      {index + 1}
                    </td>
                    <td className="border border-black p-2">
                      {payment.transactionDetails || "_________________"}
                    </td>
                    <td className="border border-black p-2 text-center">
                      {payment.date || "____"} <br />{" "}
                      {payment.bankName || "_________________"}
                    </td>
                    <td className="border border-black p-2 text-right">
                      Rs. {payment.amount || "____"}/-
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td className="border border-black p-2 h-10"></td>
                  <td className="border border-black p-2"></td>
                  <td className="border border-black p-2"></td>
                  <td className="border border-black p-2"></td>
                </tr>
              )}
              <tr>
                <td
                  colSpan="3"
                  className="border border-black p-2 font-bold text-right"
                >
                  TOTAL :
                </td>
                <td className="border border-black p-2 font-bold text-right">
                  Rs. {data.considerationAmount || "______________"}/-
                </td>
              </tr>
            </tbody>
          </table>

          <div className="flex justify-between mt-16 break-inside-avoid">
            <div>
              <p>WITNESSES:</p>
              <p className="mt-4">1.</p>
              <p className="mt-4">2.</p>
            </div>
            <div className="text-center">
              <p>I / WE SAY RECEIVED</p>
              <p className="font-bold mt-2">
                Rs. {data.considerationAmount || "______________"}/-
              </p>
              <div className="mt-12 font-bold space-y-4">
                {sellers.map((s, i) => (
                  <p key={i}>({s.fullName || "_________________________"})</p>
                ))}
              </div>
              <p>(The Transferor{sSuffix})</p>
            </div>
          </div>

          <div className="page-break my-16 border-t-[3px] border-black border-dashed print:border-none print:page-break-before"></div>

          {/* ========================================================================= */}
          {/* POSSESSION LETTER SECTION                                                 */}
          {/* ========================================================================= */}

          <h2 className="text-center font-bold text-xl mb-8 underline">
            POSSESSION LETTER
          </h2>
          <p>
            {sCount > 1 ? "We" : "I"},{" "}
            <strong>
              {sellers.map((s) => s.fullName).join(", ") || "[SELLER NAMES]"}
            </strong>
            , do hereby certify that {sCount > 1 ? "We" : "I"} have handed over
            the peaceful & vacant possession of the Premises situated at{" "}
            <strong>{data.propertyAddress || "[PROPERTY ADDRESS]"}</strong>, in
            the Building Society known as{" "}
            <strong>{data.societyName || "[SOCIETY NAME]"}</strong> (hereinafter
            referred to as the said Premises) to{" "}
            <strong>
              {purchasers.map((p) => p.fullName).join(", ") ||
                "[PURCHASER NAMES]"}
            </strong>
            , the Transferee{pSuffix} upon receiving the agreed consideration
            vide Deed Of Assignment Cum Sale Deed in respect of the said Flat.
          </p>

          <div className="mt-12 text-right font-bold space-y-4">
            {sellers.map((s, i) => (
              <p key={i}>({s.fullName || "_________________________"})</p>
            ))}
            <p className="font-normal">(The Transferor{sSuffix})</p>
          </div>

          <div className="mt-4">
            <p>
              PLACE :{" "}
              <strong>{data.placeOfExecution || "____________________"}</strong>
            </p>
            <p>
              DATE :{" "}
              <strong>
                {data.dateOfExecutionFormatted || "____/____/20___"}
              </strong>
            </p>
          </div>

          <p className="mt-12">
            {pCount > 1 ? "We" : "I"},{" "}
            <strong>
              {purchasers.map((p) => p.fullName).join(", ") ||
                "[PURCHASER NAMES]"}
            </strong>
            , do hereby certify that {pCount > 1 ? "We" : "I"} have received
            over the peaceful & vacant possession of the Premises situated at{" "}
            <strong>{data.propertyAddress || "[PROPERTY ADDRESS]"}</strong>, in
            the Building Society known as{" "}
            <strong>{data.societyName || "[SOCIETY NAME]"}</strong> (hereinafter
            referred to as the said Premises) from{" "}
            <strong>
              {sellers.map((s) => s.fullName).join(", ") || "[SELLER NAMES]"}
            </strong>
            , The Transferor{sSuffix} on paying the agreed consideration vide
            Deed Of Assignment Cum Sale Deed in respect of the said Flat.
          </p>

          <div className="mt-12 text-right font-bold space-y-4">
            {purchasers.map((p, i) => (
              <p key={i}>({p.fullName || "_________________________"})</p>
            ))}
            <p className="font-normal">(The Transferee{pSuffix})</p>
          </div>

          <div className="mt-4">
            <p>
              PLACE :{" "}
              <strong>{data.placeOfExecution || "____________________"}</strong>
            </p>
            <p>
              DATE :{" "}
              <strong>
                {data.dateOfExecutionFormatted || "____/____/20___"}
              </strong>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default SaleDeedTemplate;
