import { useNavigate } from "react-router-dom";
import logo from "../assets/logoblue.png";

export default function ContactUs() {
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
          <div className="w-full h-full p-6 lg:p-12 overflow-y-auto custom-scrollbar flex flex-col">
            <div className="max-w-6xl mx-auto w-full flex-1 flex flex-col">
              {/* Header */}
              <div className="shrink-0 mb-12 border-b border-slate-100 pb-6 flex justify-between items-end">
                <div>
                  <h1 className="text-2xl md:text-3xl font-semibold tracking-tight text-slate-900 mb-2">
                    Contact Us
                  </h1>
                  <p className="text-sm text-slate-500 leading-relaxed">
                    Have questions about Draftonaut? We're here to help.
                  </p>
                </div>
                <div className="text-xs font-semibold text-slate-400 bg-slate-50 px-3 py-1 border border-slate-200">
                  Operating Hours: Mon-Fri, 9AM-6PM
                </div>
              </div>

              {/* Contact Info Grid (Perfectly in 1 Line) */}
              <div className="flex-1 flex items-center justify-center">
                <div className="w-full grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-10 text-sm text-slate-600">
                  {/* Email Card */}
                  <div className="bg-slate-50 p-8 lg:p-10 border border-slate-100 flex flex-col items-center text-center hover:border-[#8D81F2]/40 transition-colors shadow-sm">
                    <div className="w-14 h-14 bg-white rounded-full shadow-sm flex items-center justify-center mb-6 text-2xl border border-slate-100">
                      ✉️
                    </div>
                    <h3 className="font-semibold text-slate-900 mb-2 text-lg">
                      Email Us
                    </h3>
                    <p className="text-slate-600 font-medium">
                      draftonautai@gmail.com
                    </p>
                  </div>

                  {/* Phone Card */}
                  <div className="bg-slate-50 p-8 lg:p-10 border border-slate-100 flex flex-col items-center text-center hover:border-[#8D81F2]/40 transition-colors shadow-sm">
                    <div className="w-14 h-14 bg-white rounded-full shadow-sm flex items-center justify-center mb-6 text-2xl border border-slate-100">
                      📞
                    </div>
                    <h3 className="font-semibold text-slate-900 mb-2 text-lg">
                      Call Us
                    </h3>
                    <p className="text-slate-600 font-medium">+91 7350212350</p>
                  </div>

                  {/* Address Card */}
                  <div className="bg-slate-50 p-8 lg:p-10 border border-slate-100 flex flex-col items-center text-center hover:border-[#8D81F2]/40 transition-colors shadow-sm">
                    <div className="w-14 h-14 bg-white rounded-full shadow-sm flex items-center justify-center mb-6 text-2xl border border-slate-100">
                      📍
                    </div>
                    <h3 className="font-semibold text-slate-900 mb-2 text-lg">
                      Registered Address
                    </h3>
                    <p className="text-slate-600 font-medium px-2">
                      Flat No.101, Saydri Apartment, Plot No.94C, Sector-14
                      Koparkhairane, Navi Mumbai, Maharashtra - 400709
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Scrollbar Styles */}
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
