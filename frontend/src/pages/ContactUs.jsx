import { useState } from "react";
import { useNavigate } from "react-router-dom";
import logo from "../assets/logo.png";
import bgImage from "../assets/pcbg.png";

// =========================================================================
// REUSABLE INPUT COMPONENT (Subtle Rounded, Straight Alignment)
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
        <label className="block mb-1.5 text-[11px] font-poppins font-medium text-slate-500 uppercase tracking-wider">
          {label}
        </label>
        <textarea
          name={name}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          required={required}
          rows={3}
          className="font-poppins w-full px-4 py-3 text-sm border border-slate-200 bg-white text-slate-800 placeholder:text-slate-400 outline-none rounded-lg transition-all duration-200 focus:border-[#8D81F2] focus:ring-2 focus:ring-[#8D81F2]/15 hover:border-slate-300 resize-none shadow-xs"
        />
      </div>
    );
  }

  return (
    <div className={className}>
      <label className="block mb-1.5 text-[11px] font-poppins font-medium text-slate-500 uppercase tracking-wider">
        {label}
      </label>
      <input
        type={type}
        name={name}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        required={required}
        className="font-poppins w-full h-11 px-4 text-sm border border-slate-200 bg-white text-slate-800 placeholder:text-slate-400 outline-none rounded-lg transition-all duration-200 focus:border-[#8D81F2] focus:ring-2 focus:ring-[#8D81F2]/15 hover:border-slate-300 shadow-xs"
      />
    </div>
  );
};

// =========================================================================
// MAIN CONTACT US COMPONENT (Top-Aligned Mobile, Zero-Corner Submit)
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

  // Original purple-to-white gradient style
  const gradientStyle = {
    backgroundColor: "#8D81F2",
    backgroundImage:
      "linear-gradient(311deg, rgba(141, 129, 242, 1) 0%, rgba(255, 255, 255, 1) 100%)",
  };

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
          @import url('https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@300;400;500;600;700&family=Poppins:wght@300;400;500;600&display=swap');

          html, body {
            overflow: hidden;
            margin: 0;
            padding: 0;
          }
          .font-futura {
            font-family: "Futura PT", system-ui, -apple-system, sans-serif;
          }
          .font-poppins {
            font-family: 'Poppins', sans-serif;
          }
          .font-pp-agrandir {
            font-family: 'PP Agrandir', "Futura PT", system-ui, sans-serif;
          }
          .font-barlow-condensed {
            font-family: 'Barlow Condensed', sans-serif;
          }

          @keyframes fadeUp {
            from { opacity: 0; transform: translateY(14px); }
            to { opacity: 1; transform: translateY(0); }
          }
          .animate-fade-up {
            animation: fadeUp 0.5s cubic-bezier(0.16, 1, 0.3, 1) forwards;
          }

          @keyframes clipReveal {
            0% { clip-path: polygon(0 0, 0 0, 0 100%, 0 100%); }
            100% { clip-path: polygon(0 0, 100% 0, 100% 100%, 0 100%); }
          }
          .clip-type {
            display: block;
            clip-path: polygon(0 0, 0 0, 0 100%, 0 100%);
            white-space: normal;
          }
          .type-1 { animation: clipReveal 0.6s cubic-bezier(0.16, 1, 0.3, 1) 0.2s forwards; white-space: nowrap; }
          .type-2 { animation: clipReveal 0.6s cubic-bezier(0.16, 1, 0.3, 1) 0.5s forwards; white-space: nowrap; }
          .type-3 { animation: clipReveal 0.6s cubic-bezier(0.16, 1, 0.3, 1) 0.8s forwards; white-space: nowrap; }
          .type-4 { animation: clipReveal 0.6s cubic-bezier(0.16, 1, 0.3, 1) 1.1s forwards; }
        `}
      </style>

      <div className="fixed inset-0 h-dvh w-full overflow-hidden font-futura flex bg-slate-50">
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

        {/* ================= LEFT SIDE: DESKTOP HERO ================= */}
        <div className="hidden lg:flex absolute left-0 top-0 h-full w-1/2 z-10 flex-col justify-center px-16 xl:px-24">
          <img
            src={logo}
            alt="Logo"
            className="absolute top-12 left-16 xl:left-24 h-14 object-contain cursor-pointer"
            onClick={() => navigate("/")}
          />

          {/* MAIN HEADLINE */}
          <div className="flex flex-col items-start text-[#0169fe] text-[3rem] sm:text-[3.5rem] md:text-[6rem] lg:text-[7.5rem] xl:text-[7.5rem] leading-[0.85] tracking-normal font-barlow-condensed font-light uppercase">
            <span className="clip-type type-1">DRAFT</span>
            <span className="clip-type type-2">IN</span>
            <span className="clip-type type-3">SECONDS</span>
          </div>

          {/* SUB-HEADLINE */}
          <p className="font-poppins text-[0.75rem] md:text-[1.1rem] lg:text-[1.1rem] leading-snug font-light mt-4 md:mt-5 clip-type type-4 text-[#0169fe] opacity-90 tracking-wide max-w-sm md:max-w-md lg:max-w-lg whitespace-normal drop-shadow-sm">
            Say goodbye to manual paperwork. Generate flawless &amp; Accurate,
            customized agreements instantly.
          </p>
        </div>

        {/* ================= RIGHT SIDE: FORM PANEL ================= */}
        <div className="absolute right-0 top-0 h-full w-full lg:w-1/2 z-20 flex flex-col bg-white/95 backdrop-blur-md shadow-2xl overflow-hidden border-l border-slate-200/60">
          {/* MOBILE LOGO HEADER */}
          <div
            className="w-full flex justify-center lg:hidden py-2.5 shadow-sm shrink-0"
            style={gradientStyle}
          >
            <img
              src={logo}
              alt="Logo"
              className="h-10 object-contain brightness-0 invert cursor-pointer"
              onClick={() => navigate("/")}
            />
          </div>

          {/* TOP-ALIGNED ON MOBILE, CENTERED ON DESKTOP */}
          <div className="w-full flex-1 flex flex-col justify-start pt-6 pb-6 lg:justify-center lg:py-0 px-6 sm:px-10 lg:px-12 xl:px-16">
            {/* Header — New Client Copy */}
            <div className="border-b border-slate-100 pb-4 lg:pb-5 mb-5 lg:mb-6 text-left animate-fade-up">
              <div className="inline-block font-poppins bg-[#f8f7ff] text-[#8D81F2] font-medium text-[10px] px-3 py-1 mb-2.5 rounded-md tracking-widest uppercase border border-[#8D81F2]/20">
                New Client Onboarding
              </div>
              <h1 className="font-pp-agrandir text-2xl sm:text-3xl font-medium text-slate-900 mb-1.5 tracking-tight">
                Get Started with Draftonaut
              </h1>
              <p className="font-poppins text-slate-500 text-xs sm:text-sm font-light">
                Ready to automate CIDCO &amp; legal documentation for your
                practice? Share your details below for a quick demo and setup.
              </p>
            </div>

            {/* Form */}
            <form
              onSubmit={handleSubmit}
              className="w-full space-y-3.5 lg:space-y-4 animate-fade-up"
              style={{ animationDelay: "0.08s" }}
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 lg:gap-4">
                <InputField
                  label="FULL NAME *"
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="e.g. Rahul Sharma"
                  required
                />

                <InputField
                  label="PHONE NUMBER *"
                  type="tel"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  placeholder="e.g. +91 98765 43210"
                  required
                />
              </div>

              <InputField
                label="GMAIL ADDRESS *"
                type="email"
                name="gmail"
                value={formData.gmail}
                onChange={handleChange}
                placeholder="e.g. yourname@gmail.com"
                required
              />

              <InputField
                label="REQUIREMENTS (OPTIONAL)"
                type="textarea"
                name="message"
                value={formData.message}
                onChange={handleChange}
                placeholder="Tell us about your practice or the documents you draft most..."
              />

              {/* Status Banner */}
              {status.text && (
                <div
                  className={`font-poppins text-xs px-4 py-2.5 border rounded-lg ${
                    status.type === "success"
                      ? "bg-emerald-50 border-emerald-200 text-emerald-700"
                      : "bg-red-50 border-red-200 text-red-600"
                  }`}
                >
                  {status.text}
                </div>
              )}

              {/* Zero-Corner Submit Button */}
              <div className="pt-1">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  style={gradientStyle}
                  className={`font-pp-agrandir w-full h-12 text-white px-8 text-sm font-medium shadow-lg hover:shadow-xl hover:shadow-[#8D81F2]/25 hover:opacity-95 active:scale-[0.99] transition-all rounded-none uppercase tracking-widest flex justify-center items-center gap-2 ${
                    isSubmitting
                      ? "opacity-70 cursor-not-allowed"
                      : "cursor-pointer"
                  }`}
                >
                  {isSubmitting ? "SENDING..." : "SUBMIT"}
                  {!isSubmitting && (
                    <svg
                      className="w-4 h-4"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="2"
                        d="M14 5l7 7m0 0l-7 7m7-7H3"
                      />
                    </svg>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </>
  );
}
