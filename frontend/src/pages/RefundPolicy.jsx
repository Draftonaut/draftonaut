import { useNavigate } from "react-router-dom";
import logo from "../assets/logoblue.png";

export default function RefundPolicy() {
  const navigate = useNavigate();

  return (
    <div
      className="h-screen w-screen overflow-hidden bg-[#F8FAFC] flex flex-col text-slate-900"
      style={{ fontFamily: "'Futura PT', sans-serif" }}
    >
      {/* --- TOP NAVIGATION --- */}
      <nav
        className="shrink-0 h-16 w-full border-b border-slate-200 px-6 flex items-center justify-between z-20"
        style={{
          background:
            "radial-gradient(circle, rgba(141, 129, 242, 1) 0%, rgba(255, 255, 255, 1) 100%)",
        }}
      >
        <img
          src={logo}
          alt="Draftonaut"
          className="h-14 object-contain cursor-pointer hover:opacity-70 transition-opacity"
          onClick={() => navigate("/")}
        />
        <button
          onClick={() => navigate(-1)}
          className="text-slate-800 hover:text-slate-600 text-xs font-bold uppercase tracking-widest transition-colors"
        >
          Back
        </button>
      </nav>

      {/* --- MAIN DASHBOARD AREA --- */}
      <main className="flex-1 min-h-0 p-4 lg:p-8 flex justify-center items-center">
        {/* Main Card Container */}
        <div className="w-full max-w-7xl h-full bg-white rounded-none shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-slate-200 overflow-hidden flex flex-col">
          <div className="w-full h-full p-6 lg:p-12 overflow-y-auto custom-scrollbar">
            <div className="max-w-4xl mx-auto">
              <div className="shrink-0 mb-8 border-b border-slate-100 pb-6 flex justify-between items-end">
                <div>
                  <h1 className="text-2xl md:text-3xl font-semibold tracking-tight text-slate-900 mb-2">
                    Refund Policy
                  </h1>
                  <p className="text-sm text-slate-500 leading-relaxed">
                    Cancellation & Refunds process.
                  </p>
                </div>
                <div className="text-xs font-semibold text-slate-400 bg-slate-50 px-3 py-1 border border-slate-200">
                  Last Updated: August 2026
                </div>
              </div>

              <div className="space-y-8 text-sm text-slate-600 leading-relaxed">
                <section>
                  <h2 className="text-lg font-semibold text-slate-900 mb-3 border-b border-slate-50 pb-2">
                    1. Subscription Cancellations
                  </h2>
                  <p>
                    You can cancel your subscription at any time by accessing
                    your billing settings in the dashboard. If you cancel, your
                    subscription will remain active until the end of your
                    current billing cycle, after which you will not be charged
                    again.
                  </p>
                </section>

                <section>
                  <h2 className="text-lg font-semibold text-slate-900 mb-3 border-b border-slate-50 pb-2">
                    2. Pay-Per-Document Refunds
                  </h2>
                  <p>
                    Because the generation of legal documents (like MOUs, Leave
                    & License, etc.) involves the immediate delivery of digital
                    goods and consumption of AI processing credits,{" "}
                    <strong className="text-slate-800">
                      payments for single-document generations are strictly
                      non-refundable
                    </strong>{" "}
                    once the document has been successfully downloaded or
                    previewed.
                  </p>
                </section>

                <section>
                  <h2 className="text-lg font-semibold text-slate-900 mb-3 border-b border-slate-50 pb-2">
                    3. Subscription Refund Eligibility
                  </h2>
                  <p>
                    We offer a{" "}
                    <strong className="text-slate-800">
                      7-Day Money-Back Guarantee
                    </strong>{" "}
                    on your first monthly or annual subscription payment. If you
                    are unsatisfied with the SaaS platform within the first 7
                    days of your initial purchase, and have generated fewer than
                    3 documents, you may request a full refund.
                  </p>
                </section>

                <section>
                  <h2 className="text-lg font-semibold text-slate-900 mb-3 border-b border-slate-50 pb-2">
                    4. How to Request a Refund
                  </h2>
                  <p>
                    To request a refund within the eligible 7-day period, please
                    contact our support team at{" "}
                    <strong className="text-slate-800">
                      draftonautai@gmail.com
                    </strong>{" "}
                    with your registered email address and receipt number.
                    Approved refunds are processed within 5-7 business days to
                    the original method of payment.
                  </p>
                </section>

                <section>
                  <h2 className="text-lg font-semibold text-slate-900 mb-3 border-b border-slate-50 pb-2">
                    5. Failed or Duplicate Transactions
                  </h2>
                  <p>
                    If you experience a technical error during checkout
                    resulting in a double charge, the duplicate transaction will
                    be refunded automatically. If it does not reflect in your
                    account within 48 hours, please reach out to support
                    immediately.
                  </p>
                </section>
              </div>
            </div>
          </div>
        </div>
      </main>

      <style jsx="true">{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 6px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: #f8fafc;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background-color: #cbd5e1;
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background-color: #8d81f2;
        }
      `}</style>
    </div>
  );
}
