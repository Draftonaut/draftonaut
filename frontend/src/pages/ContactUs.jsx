import { useState } from "react";
import { useNavigate } from "react-router-dom";
import whiteLogo from "../assets/wlogo.png";
import bgImage from "../assets/pcbg.png";

// =========================================================================
// REUSABLE INPUT COMPONENT
// =========================================================================
const InputField = ({
  label,
  type = "text",
  name,
  value,
  onChange,
  placeholder,
  required = false,
  className = "",
}) => {
  if (type === "textarea") {
    return (
      <div className={className}>
        <label className="block text-[11px] text-slate-600 uppercase tracking-wider mb-1">
          {label}
        </label>
        <textarea
          name={name}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          required={required}
          rows={3}
          className="font-questrial w-full px-3.5 py-2.5 text-[14px] sm:text-[13.5px] border border-slate-200/90 bg-white text-[#0F172A] placeholder:text-slate-400 outline-none rounded-xl transition-all focus:border-[#0B1221] focus:ring-2 focus:ring-[#0B1221]/10 resize-none"
        />
      </div>
    );
  }

  return (
    <div className={className}>
      <label className="block text-[11px] text-slate-600 uppercase tracking-wider mb-1">
        {label}
      </label>
      <input
        type={type}
        name={name}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        required={required}
        className="font-questrial w-full h-11 px-3.5 text-[14px] sm:text-[13.5px] border border-slate-200/90 bg-white text-[#0F172A] placeholder:text-slate-400 outline-none rounded-xl transition-all focus:border-[#0B1221] focus:ring-2 focus:ring-[#0B1221]/10"
      />
    </div>
  );
};

// =========================================================================
// MAIN CONTACT US COMPONENT (Mobile-First Polish + Desktop Split)
// =========================================================================
export default function ContactUs() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    gmail: "",
    message: "",
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [status, setStatus] = useState({ type: "", text: "" });

  const handleChange = (e) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (
      !formData.name.trim() ||
      !formData.phone.trim() ||
      !formData.gmail.trim()
    ) {
      setStatus({
        type: "error",
        text: "Please fill in Name, Phone Number, and Gmail.",
      });
      return;
    }

    setIsSubmitting(true);
    setStatus({ type: "", text: "" });

    try {
      const response = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          access_key: "1fb0006d-3b60-4e69-86ff-bce5f801f904",
          subject: `New Client Inquiry: ${formData.name}`,
          from_name: "Draftonaut New Client Form",
          name: formData.name,
          phone: formData.phone,
          email: formData.gmail,
          message: formData.message || "No additional requirements mentioned.",
        }),
      });

      const result = await response.json();

      if (result.success) {
        setStatus({
          type: "success",
          text: "Thank you! We've received your details and will reach out shortly to get you started.",
        });
        setFormData({ name: "", phone: "", gmail: "", message: "" });
      } else {
        setStatus({
          type: "error",
          text: result.message || "Something went wrong. Please try again.",
        });
      }
    } catch (error) {
      setStatus({
        type: "error",
        text: "Network error. Please check your connection and try again.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <style>
        {`
          @import url('https://fonts.googleapis.com/css2?family=Questrial&display=swap');

          .font-questrial {
            font-family: "Questrial", system-ui, -apple-system, sans-serif;
            font-weight: 400;
          }
          * {
            -webkit-font-smoothing: antialiased;
            -moz-osx-font-smoothing: grayscale;
          }
          .custom-slim-scroll::-webkit-scrollbar { width: 5px; }
          .custom-slim-scroll::-webkit-scrollbar-track { background: transparent; }
          .custom-slim-scroll::-webkit-scrollbar-thumb { background-color: rgba(148, 163, 184, 0.45); border-radius: 9999px; }

          @keyframes fadeSlideUp {
            from { opacity: 0; transform: translateY(8px); }
            to { opacity: 1; transform: translateY(0); }
          }
          .animate-enter {
            animation: fadeSlideUp 0.35s cubic-bezier(0.16, 1, 0.3, 1) both;
          }

          .btn-premium {
            position: relative;
            overflow: hidden;
            background: linear-gradient(180deg, #162238 0%, #0b1221 100%);
            box-shadow:
              inset 0 1px 0 rgba(255, 255, 255, 0.14),
              0 1px 2px rgba(0, 0, 0, 0.18),
              0 6px 16px -4px rgba(11, 18, 33, 0.28);
            transition: transform 0.2s cubic-bezier(0.16, 1, 0.3, 1),
                        box-shadow 0.25s cubic-bezier(0.16, 1, 0.3, 1),
                        background 0.25s ease;
          }
          .btn-premium::after {
            content: "";
            position: absolute;
            inset: 0;
            background: linear-gradient(
              110deg,
              transparent 25%,
              rgba(255, 255, 255, 0.12) 50%,
              transparent 75%
            );
            transform: translateX(-120%);
            transition: transform 0.65s cubic-bezier(0.16, 1, 0.3, 1);
          }
          .btn-premium:hover:not(:disabled) {
            background: linear-gradient(180deg, #1d2d4a 0%, #0f1a2e 100%);
            box-shadow:
              inset 0 1px 0 rgba(255, 255, 255, 0.18),
              0 10px 22px -6px rgba(11, 18, 33, 0.42);
            transform: translateY(-1px);
          }
          .btn-premium:hover:not(:disabled)::after {
            transform: translateX(120%);
          }
          .btn-premium:active:not(:disabled) {
            transform: translateY(0) scale(0.98);
          }
        `}
      </style>

      <div className="fixed inset-0 h-dvh w-full overflow-hidden font-questrial flex bg-black">
        {/* Background Image */}
        <div
          className="absolute inset-0 z-0"
          style={{
            backgroundImage: `url(${bgImage})`,
            backgroundSize: "cover",
            backgroundPosition: "center",
            backgroundRepeat: "no-repeat",
          }}
        />
        <div
          className="absolute inset-0 z-0 pointer-events-none"
          style={{
            background:
              "radial-gradient(circle at 25% 40%, rgba(255,255,255,0.02) 0%, rgba(0,0,0,0.32) 100%)",
          }}
        />

        {/* ========================================================= */}
        {/* LEFT SIDE: DESKTOP HERO & DIRECT CONTACT                  */}
        {/* ========================================================= */}
        <aside className="hidden lg:flex relative z-10 w-[44%] xl:w-[45%] h-full flex-col justify-between px-12 xl:px-16 py-7">
          {/* Top Logo */}
          <div className="animate-enter">
            <button
              type="button"
              onClick={() => navigate("/")}
              title="Back to Dashboard"
              className="cursor-pointer hover:opacity-85 transition-opacity"
            >
              <img
                src={whiteLogo}
                alt="Draftonaut"
                className="h-12 xl:h-13 w-auto max-w-55 object-contain object-left select-none"
              />
            </button>
          </div>

          {/* Center Copy + Direct Support Details */}
          <div
            className="my-auto space-y-6 animate-enter"
            style={{ animationDelay: "0.06s" }}
          >
            <div>
              <h1 className="text-white text-4xl xl:text-[3.25rem] leading-[1.08] tracking-tight font-normal drop-shadow-[0_4px_24px_rgba(0,0,0,0.25)]">
                Draft in Seconds.
                <br />
                Scale Your Practice.
              </h1>
              <p className="text-white/75 text-sm xl:text-[15px] leading-relaxed mt-4 max-w-md">
                Automate CIDCO transfers, sale deeds, and legal documentation
                with zero manual formatting.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-2.5 max-w-sm pt-2">
              <a
                href="tel:+918976501705"
                className="flex items-center gap-3 px-4 py-3 rounded-xl bg-white/[0.07] hover:bg-white/12 border border-white/12 transition-colors"
              >
                <span className="w-8 h-8 rounded-lg bg-white/10 text-white flex items-center justify-center shrink-0">
                  <svg
                    className="w-4 h-4"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                    strokeWidth="1.8"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"
                    />
                  </svg>
                </span>
                <div>
                  <p className="text-[10px] uppercase tracking-widest text-white/55">
                    Direct Line
                  </p>
                  <p className="text-sm text-white">+91 8976501705</p>
                </div>
              </a>

              <a
                href="mailto:Draftonautai@gmail.com"
                className="flex items-center gap-3 px-4 py-3 rounded-xl bg-white/[0.07] hover:bg-white/12 border border-white/12 transition-colors"
              >
                <span className="w-8 h-8 rounded-lg bg-white/10 text-white flex items-center justify-center shrink-0">
                  <svg
                    className="w-4 h-4"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                    strokeWidth="1.8"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
                    />
                  </svg>
                </span>
                <div>
                  <p className="text-[10px] uppercase tracking-widest text-white/55">
                    Email Support
                  </p>
                  <p className="text-sm text-white">Draftonautai@gmail.com</p>
                </div>
              </a>
            </div>
          </div>

          {/* Bottom Back Button */}
          <div>
            <button
              type="button"
              onClick={() => navigate("/")}
              className="group inline-flex items-center gap-2 text-xs text-white/85 hover:text-white bg-white/8 hover:bg-white/16 border border-white/15 px-4 py-2 rounded-xl transition-all cursor-pointer"
            >
              <svg
                className="w-3.5 h-3.5 transition-transform duration-200 group-hover:-translate-x-0.5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                strokeWidth="2"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M19 12H5M11 6l-6 6 6 6"
                />
              </svg>
              <span>Back to Dashboard</span>
            </button>
          </div>
        </aside>

        {/* ========================================================= */}
        {/* RIGHT SIDE: FORM PANEL (MOBILE-FIRST OPTIMIZED)           */}
        {/* ========================================================= */}
        <div className="relative z-20 w-full lg:w-[56%] xl:w-[55%] h-full flex flex-col bg-white lg:rounded-l-2xl shadow-2xl overflow-hidden">
          {/* Mobile Dark Top Bar */}
          <div className="lg:hidden w-full bg-[#061229] px-4 py-3 flex items-center justify-between shrink-0">
            <button
              type="button"
              onClick={() => navigate("/")}
              className="cursor-pointer"
            >
              <img
                src={whiteLogo}
                alt="Draftonaut"
                className="h-8 w-auto object-contain object-left"
              />
            </button>
            <button
              type="button"
              onClick={() => navigate("/")}
              className="text-xs text-white/90 bg-white/10 hover:bg-white/20 px-3 py-1.5 rounded-lg transition-colors cursor-pointer"
            >
              Dashboard
            </button>
          </div>

          {/* Scrollable Form Container (Safe for Mobile Keyboards) */}
          <div className="flex-1 overflow-y-auto custom-slim-scroll px-5 sm:px-8 lg:px-12 xl:px-16 py-6 lg:py-0 flex flex-col justify-start lg:justify-center">
            <div className="w-full max-w-lg mx-auto">
              {/* Header */}
              <div className="border-b border-slate-100 pb-4 mb-5 text-left animate-enter">
                <span className="inline-block text-[10.5px] uppercase tracking-widest text-slate-600 bg-slate-100 border border-slate-200/70 px-2.5 py-1 rounded-md mb-2.5">
                  New Client Onboarding
                </span>
                <h1 className="text-2xl sm:text-[1.75rem] text-[#0F172A] tracking-tight leading-snug">
                  Get Started with Draftonaut
                </h1>
                <p className="text-slate-500 text-xs sm:text-[13.5px] mt-1 leading-relaxed">
                  Share your details below for a quick demo and account setup
                  for your practice.
                </p>
              </div>

              {/* Form */}
              <form
                onSubmit={handleSubmit}
                className="w-full space-y-3.5 animate-enter"
                style={{ animationDelay: "0.06s" }}
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <InputField
                    label="Full Name *"
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    placeholder="e.g. Rahul Sharma"
                    required
                  />
                  <InputField
                    label="Phone Number *"
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    placeholder="e.g. +91 98765 43210"
                    required
                  />
                </div>

                <InputField
                  label="Gmail Address *"
                  type="email"
                  name="gmail"
                  value={formData.gmail}
                  onChange={handleChange}
                  placeholder="e.g. yourname@gmail.com"
                  required
                />

                <InputField
                  label="Requirements (Optional)"
                  type="textarea"
                  name="message"
                  value={formData.message}
                  onChange={handleChange}
                  placeholder="Tell us about your practice or the documents you draft most..."
                />

                {/* Status Banner */}
                {status.text && (
                  <div
                    className={`text-xs px-3.5 py-2.5 border rounded-xl ${
                      status.type === "success"
                        ? "bg-emerald-50 border-emerald-200 text-emerald-700"
                        : "bg-red-50 border-red-200 text-red-600"
                    }`}
                  >
                    {status.text}
                  </div>
                )}

                {/* Submit Button */}
                <div className="pt-1.5">
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="btn-premium group w-full h-12 rounded-xl border border-slate-800/80 text-sm text-white tracking-wide flex items-center justify-center gap-2.5 cursor-pointer select-none disabled:opacity-70"
                  >
                    <span className="relative z-10">
                      {isSubmitting ? "Sending..." : "Submit Inquiry"}
                    </span>
                    {!isSubmitting && (
                      <svg
                        className="relative z-10 w-4 h-4 text-white/80 transition-transform duration-300 ease-out group-hover:translate-x-1 group-hover:text-white"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                        strokeWidth="1.9"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M5 12h14M13 6l6 6-6 6"
                        />
                      </svg>
                    )}
                  </button>
                </div>
              </form>

              {/* Mobile Quick Direct Contact Strip */}
              <div className="lg:hidden mt-6 pt-5 border-t border-slate-100 grid grid-cols-2 gap-2.5">
                <a
                  href="tel:+918976501705"
                  className="flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl bg-slate-50 border border-slate-200/80 text-xs text-[#0F172A] active:bg-slate-100 transition-colors"
                >
                  <svg
                    className="w-3.5 h-3.5 text-slate-600 shrink-0"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                    strokeWidth="1.8"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"
                    />
                  </svg>
                  <span>Call Us</span>
                </a>
                <a
                  href="mailto:Draftonautai@gmail.com"
                  className="flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl bg-slate-50 border border-slate-200/80 text-xs text-[#0F172A] active:bg-slate-100 transition-colors"
                >
                  <svg
                    className="w-3.5 h-3.5 text-slate-600 shrink-0"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                    strokeWidth="1.8"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
                    />
                  </svg>
                  <span>Email Us</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
