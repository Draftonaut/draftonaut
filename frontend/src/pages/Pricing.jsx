import React, { useState } from "react";
import bgImage from "../assets/pcbg.png";
import logo from "../assets/logo.png";

function Pricing() {
  const [showPopup, setShowPopup] = useState(false);

  return (
    <>
      <style>
        {`
          @import url('https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@300;400;500;600;700&display=swap');

          /* Font Setup */
          .font-agrandir {
            font-family: 'PP Agrandir', "Futura PT", system-ui, sans-serif;
            font-weight: 300;
          }
          
          .font-barlow-condensed {
            font-family: 'Barlow Condensed', sans-serif;
          }

          /* Hide scrollbar completely to enforce zero-scroll */
          .no-scroll::-webkit-scrollbar {
            display: none;
          }
          .no-scroll {
            -ms-overflow-style: none;
            scrollbar-width: none;
          }

          /* CLIP-TYPE ANIMATIONS */
          @keyframes clipReveal {
            0% { clip-path: polygon(0 0, 0 0, 0 100%, 0 100%); }
            100% { clip-path: polygon(0 0, 100% 0, 100% 100%, 0 100%); }
          }
          .clip-type {
            display: block;
            clip-path: polygon(0 0, 0 0, 0 100%, 0 100%);
            white-space: normal;
          }
          
          /* Slowed down slightly for a more premium reveal effect */
          .type-1 { animation: clipReveal 0.8s cubic-bezier(0.16, 1, 0.3, 1) 0.2s forwards; white-space: nowrap; }
          .type-2 { animation: clipReveal 0.8s cubic-bezier(0.16, 1, 0.3, 1) 0.6s forwards; white-space: nowrap; }
          .type-3 { animation: clipReveal 0.8s cubic-bezier(0.16, 1, 0.3, 1) 1.0s forwards; white-space: nowrap; }
          .type-4 { animation: clipReveal 0.8s cubic-bezier(0.16, 1, 0.3, 1) 1.4s forwards; }
          
          /* Fade in for the pricing card */
          .animate-fade-in {
            animation: fadeIn 1s ease-out 1.2s forwards;
            opacity: 0;
          }
          @keyframes fadeIn {
            to { opacity: 1; }
          }
        `}
      </style>

      {/* Main Container */}
      <div className="fixed inset-0 w-full overflow-hidden flex bg-slate-50">
        {/* BACKGROUND IMAGE */}
        <div
          className="absolute inset-0 z-0"
          style={{
            backgroundImage: `url(${bgImage})`,
            backgroundSize: "cover",
            backgroundPosition: "center",
            backgroundRepeat: "no-repeat",
          }}
        />

        {/* ================= LEFT SIDE: LOGO & TYPEWRITER TEXT ================= */}
        <div className="hidden lg:flex absolute left-0 top-0 h-full w-1/2 z-10 flex-col justify-center px-16 xl:px-24">
          <img
            src={logo}
            alt="Logo"
            className="absolute top-12 left-16 xl:left-24 h-16 object-contain"
          />

          {/* MAIN HEADLINE WITH CLIP ANIMATION */}
          <div className="flex flex-col items-start text-[#0169fe] text-[5rem] xl:text-[7.5rem] leading-[0.85] tracking-normal font-barlow-condensed font-light uppercase">
            <span className="clip-type type-1">UPGRADE</span>
            <span className="clip-type type-2">FOR MORE</span>
            <span className="clip-type type-3">ACCESS</span>
          </div>

          {/* SUB-HEADLINE */}
          <p className="font-agrandir text-[1rem] xl:text-[1.1rem] leading-snug font-light mt-6 clip-type type-4 opacity-90 tracking-wide max-w-md xl:max-w-lg whitespace-normal drop-shadow-sm">
            Cancel at any time. By subscribing, you agree to our terms of
            service and privacy policy.
          </p>
        </div>

        {/* ================= RIGHT SIDE: PRICING CARD ================= */}
        <div className="absolute right-0 top-0 h-full w-full lg:w-1/2 z-20 flex flex-col bg-transparent no-scroll overflow-y-auto">
          {/* MOBILE LOGO HEADER (Hidden on Desktop) */}
          <div className="w-full flex justify-center lg:hidden py-6 shrink-0 bg-transparent absolute top-0 left-0 z-30">
            <img
              src={logo}
              alt="Logo"
              className="h-12 object-contain drop-shadow-sm"
            />
          </div>

          {/* Center the card perfectly in the right panel */}
          <div className="grow flex items-center justify-center p-6 md:p-12 mt-16 lg:mt-0 animate-fade-in">
            {/* NEW PRICING CARD UI MATCHING THE IMAGE */}
            <div className="w-full max-w-85 md:max-w-95 bg-white rounded-2xl border-2 border-[#5c4b9e] p-8 pb-12 shadow-[0_15px_40px_-10px_rgba(92,75,158,0.3)] flex flex-col relative font-sans">
              <h2 className="text-[1.4rem] font-bold text-[#0169FE] mb-6">
                Professional
              </h2>

              <div className="flex items-baseline gap-2 mb-4">
                <span className="text-4xl font-bold text-[#140e38]">
                  ₹1,511
                </span>
                <span className="text-[1.35rem] font-medium text-[#140e38]">
                  /month
                </span>
              </div>

              <p className="text-[0.85rem] text-gray-600 mb-6 leading-relaxed pr-2">
                Perfect for growing businesses and freelancers, the Professional
                Plan takes your projects to the next level.
              </p>

              <button
                onClick={() => setShowPopup(true)}
                className="w-full bg-[#0169FE] text-white py-3.5 text-sm font-medium mb-8 hover:bg-[#1f1654] transition-colors shadow-md"
              >
                Get Started
              </button>

              {/* Features List */}
              <ul className="space-y-4">
                <li className="flex items-center gap-3">
                  <CheckCircleIcon />
                  <span className="text-[13px] text-gray-600 font-medium">
                    Unlimited Documents
                  </span>
                </li>
                <li className="flex items-center gap-3">
                  <CheckCircleIcon />
                  <span className="text-[13px] text-gray-600 font-medium">
                    Auto-Fill Data
                  </span>
                </li>
                <li className="flex items-center gap-3">
                  <CheckCircleIcon />
                  <span className="text-[13px] text-gray-600 font-medium">
                    Task Automation
                  </span>
                </li>
                <li className="flex items-center gap-3">
                  <CheckCircleIcon />
                  <span className="text-[13px] text-gray-600 font-medium">
                    Enhanced Productivity Tools
                  </span>
                </li>
                <li className="flex items-center gap-3">
                  <CheckCircleIcon />
                  <span className="text-[13px] text-gray-600 font-medium">
                    Secure Data Storage
                  </span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>

      {/* ULTRA CLEAN CONTACT POPUP MODAL (Zero Rounding) */}
      {showPopup && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm px-4">
          <div className="bg-white p-8 md:p-12 border border-gray-200 rounded-none max-w-[320px] md:max-w-sm w-full flex flex-col items-center text-center shadow-2xl">
            <h3 className="text-3xl md:text-4xl font-barlow-condensed text-gray-900 mb-4 tracking-widest">
              CONTACT US
            </h3>

            <div className="w-12 h-0.5 bg-[#a685ed] mb-6"></div>

            <p className="font-agrandir text-gray-600 mb-8 text-xs md:text-sm px-2">
              To upgrade to the Business Plan, please reach out to our team
              directly.
            </p>

            <div className="w-full flex flex-col gap-6 mb-10">
              <div className="text-center">
                <p className="font-agrandir text-[10px] md:text-xs text-gray-400 uppercase tracking-widest mb-1">
                  Call Us
                </p>
                <p className="font-barlow-condensed text-xl md:text-2xl text-gray-900 tracking-wider">
                  +91 7350212350
                </p>
              </div>

              <div className="text-center">
                <p className="font-agrandir text-[10px] md:text-xs text-gray-400 uppercase tracking-widest mb-1">
                  Email Us
                </p>
                <p className="font-barlow-condensed text-lg md:text-xl text-gray-900 tracking-wide">
                  Draftonautai@gmail.com
                </p>
              </div>
            </div>

            <button
              onClick={() => setShowPopup(false)}
              className="w-full bg-transparent border border-gray-900 text-gray-900 rounded-none py-2.5 text-base md:text-lg font-barlow-condensed tracking-[0.2em] hover:bg-gray-900 hover:text-white transition-colors duration-300"
            >
              CLOSE
            </button>
          </div>
        </div>
      )}
    </>
  );
}

export default Pricing;

/* Updated Solid Check Icon matching the design */
const CheckCircleIcon = () => (
  <svg
    className="w-5 h-5 text-[#140e38] shrink-0"
    viewBox="0 0 24 24"
    fill="currentColor"
  >
    <path
      fillRule="evenodd"
      d="M12 2C6.477 2 2 6.477 2 12s4.477 10 10 10 10-4.477 10-10S17.523 2 12 2zm-1.25 13.5l-4-4 1.5-1.5 2.5 2.5 6-6 1.5 1.5-7.5 7.5z"
      clipRule="evenodd"
    />
  </svg>
);
