import { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { signInWithEmailAndPassword } from "firebase/auth";
import { auth } from "../firebase";
import logo from "../assets/logo.png";
import logoblue from "../assets/logoblue.png";
import mobileBg from "../assets/mobilebg.jpg";
import pcBg from "../assets/pcbg.png";

function Login() {
  const navigate = useNavigate();
  const location = useLocation();

  const from = location.state?.from?.pathname || "/";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      await signInWithEmailAndPassword(auth, email, password);
      navigate(from, { replace: true });
    } catch (error) {
      alert(error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <style>{`
        /* Import Barlow Condensed (weight 300) and Nunito (weight 300) */
        @import url('https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@300&family=Nunito:wght@300&display=swap');

        /* --- GLOBALLY HIDE ALL SCROLLBARS --- */
        ::-webkit-scrollbar {
          display: none !important;
          width: 0 !important;
          height: 0 !important;
        }
        * {
          -ms-overflow-style: none !important;  /* IE and Edge */
          scrollbar-width: none !important;  /* Firefox */
        }
        html, body {
          overflow: hidden !important;
        }
        /* ------------------------------------ */

        /* Typewriter Clip-Path Animation - Expanded bounds to prevent text cut-off */
        .clip-type { 
          clip-path: inset(0 100% 0 0); 
        }
        
        .type-1 { animation: typeClip 0.5s cubic-bezier(0.22, 1, 0.36, 1) 0.2s forwards; }
        .type-2 { animation: typeClip 0.5s cubic-bezier(0.22, 1, 0.36, 1) 0.6s forwards; }
        .type-3 { animation: typeClip 0.5s cubic-bezier(0.22, 1, 0.36, 1) 1.0s forwards; }
        .type-4 { animation: typeClip 0.7s cubic-bezier(0.22, 1, 0.36, 1) 1.5s forwards; }

        @keyframes typeClip {
          0% { clip-path: inset(0 100% 0 0); }
          100% { clip-path: inset(-10% -10% -10% -10%); }
        }
      `}</style>

      {/* Main Container - STRICTLY FIXED 100DVH */}
      <div className="fixed inset-0 h-dvh w-full overflow-hidden font-['Nunito',sans-serif] font-light bg-white flex flex-col md:block">
        {/* Background Images */}
        <img
          src={mobileBg}
          alt="Mobile Background"
          className="absolute inset-0 w-full h-full object-cover z-0 pointer-events-none block md:hidden"
        />
        <img
          src={pcBg}
          alt="Desktop Background"
          className="absolute inset-0 w-full h-full object-cover z-0 pointer-events-none hidden md:block"
        />

        {/* --- ABSOLUTE LOGO --- */}
        {/* Floats perfectly above everything. */}
        <div className="absolute top-0 left-0 p-5 md:p-8 w-full z-30 flex justify-center md:justify-start pointer-events-none">
          <img
            src={logo}
            alt="Draftnaut"
            className="h-12 mt-1 object-contain block md:hidden"
          />
          <img
            src={logo}
            alt="Draftnaut"
            className="h-10 lg:h-16 ml-20 object-contain hidden md:block"
          />
        </div>

        {/* --- DYNAMIC TEXT CONTAINER --- */}
        {/* Mobile: justify-end and pb-6 push it perfectly close to the card. Desktop: Absolute right center */}
        <div className="flex-1 flex flex-col justify-end pt-[12vh] pb-6 px-7 z-10 pointer-events-none md:absolute md:top-1/2 md:-translate-y-1/2 md:justify-center md:pt-0 md:pb-0 md:px-0 md:right-[8%] lg:right-[12%] md:w-auto">
          <div className="flex flex-col items-start md:items-end text-left md:text-right text-[#0169FE]">
            <h1 className="text-[3rem] sm:text-[5.5rem] md:text-[8rem] lg:text-[9.5rem] leading-[0.85] tracking-normal font-['Barlow_Condensed',sans-serif] font-light clip-type type-1">
              CIDCO Ready.
            </h1>
            <h1 className="text-[3rem] sm:text-[5.5rem] md:text-[8rem] lg:text-[9.5rem] leading-[0.85]  tracking-normal font-['Barlow_Condensed',sans-serif] font-light clip-type type-2 mt-0.5">
              Zero Hassle.
            </h1>
            <h1 className="text-[3rem] sm:text-[5.5rem] md:text-[8rem] lg:text-[9.5rem] leading-[0.85]  tracking-normal font-['Barlow_Condensed',sans-serif] font-light clip-type type-3 mt-0.5">
              AI Platform.
            </h1>

            {/* Subtext Paragraph */}
            <p className="text-[0.95rem] md:text-[1.1rem] lg:text-[1.3rem] leading-snug font-light mt-3 md:mt-5 clip-type type-4 text-[#0169FE] tracking-wide max-w-65 md:max-w-105 lg:max-w-xl whitespace-normal">
              Built for CIDCO. Drafted in seconds.
            </p>
          </div>
        </div>
        {/* ------------------------------- */}

        {/* --- COMPACT LOGIN CARD --- */}
        {/* Mobile: Locked to bottom, shrink-0. Desktop: Absolute left center */}
        <div className="shrink-0 w-full z-20 pointer-events-auto md:absolute md:top-1/2 md:-translate-y-1/2 md:left-[8%] lg:left-[12%] md:w-95 lg:w-105">
          <form
            onSubmit={handleLogin}
            className="
              bg-white md:bg-white/10 
              md:backdrop-blur-md 
              px-6 py-6 pb-8 md:p-8 lg:p-10
              shadow-[0_-20px_40px_rgba(0,0,0,0.08)] md:shadow-2xl 
              rounded-t-4xl md:rounded-none 
              flex flex-col
              w-full
            "
          >
            {/* Logo inside Form (Desktop Only, since mobile is pinned top) */}
            <div className="hidden md:flex justify-start w-full mb-6">
              <img src={logo} alt="Draftnaut" className="h-8 object-contain" />
            </div>

            {/* Email */}
            <div className="mb-3 md:mb-4">
              <label className="block md:hidden text-[11px] text-[#0169FE] mb-1 ml-1 font-light tracking-wide">
                Email
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email Address"
                className="
                  w-full px-4 outline-none transition h-11 md:h-12 bg-white border border-gray-200 md:border-[#0169FE]
                  rounded-none text-[#0169FE] font-light text-[14px] md:text-[15px]
                  placeholder:text-[#0169FE]/50 md:placeholder:text-[#0169FE]
                  focus:border-[#0169FE] md:focus:border-white/50
                "
              />
            </div>

            {/* Password */}
            <div className="mb-4 md:mb-5">
              <label className="block md:hidden text-[11px] text-[#0169FE] mb-1 ml-1 font-light tracking-wide">
                Password
              </label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Password"
                className="
                  w-full px-4 outline-none transition h-11 md:h-12 bg-white border border-gray-200 md:border-[#0169FE]
                  rounded-none text-[#0169FE] font-light text-[14px] md:text-[15px]
                  placeholder:text-[#0169FE]/50 md:placeholder:text-[#0169FE]
                  focus:border-[#0169FE] md:focus:border-white/50
                "
              />
            </div>

            {/* Remember + Forgot */}
            <div className="flex justify-between items-center text-[11px] md:text-[12px] text-gray-500 md:text-[#0169FE] mb-5 md:mb-6 px-1 md:px-0 font-light">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={remember}
                  onChange={() => setRemember(!remember)}
                  className="w-3.5 h-3.5 rounded-sm text-[#0169FE] border-gray-300 focus:ring-[#0169FE] focus:ring-1 md:focus:ring-0"
                />
                Remember me
              </label>

              <button
                type="button"
                className="text-[#0169FE] hover:underline md:hover:no-underline md:hover:text-white/80 transition tracking-wide"
              >
                Forgot password?
              </button>
            </div>

            {/* Sign In Button */}
            <button
              type="submit"
              disabled={loading}
              className="
                  w-full transition h-11 md:h-12 bg-[#0169FE] md:bg-white text-white md:text-[#0169FE]
                  rounded-none font-light text-[14px] md:text-[15px] tracking-wide
                  hover:bg-[#0156d8] md:hover:bg-gray-100
                "
            >
              {loading ? "Signing In..." : "Sign in"}
            </button>

            {/* --- MOBILE ONLY: Social Logins --- */}
            <div className="block md:hidden">
              <div className="flex items-center my-4">
                <hr className="grow border-gray-100" />
                <span className="px-4 text-[11px] text-gray-400 font-light tracking-wide">
                  Sign in with
                </span>
                <hr className="grow border-gray-100" />
              </div>
              <div className="flex justify-center gap-4">
                <button
                  type="button"
                  className="w-10 h-10 flex items-center justify-center rounded-full bg-white shadow-sm border border-gray-100 text-[#EA4335] hover:bg-gray-50 transition"
                >
                  <svg
                    className="w-4 h-4"
                    viewBox="0 0 24 24"
                    fill="currentColor"
                  >
                    <path d="M12.545,10.239v3.821h5.445c-0.712,2.315-2.647,3.972-5.445,3.972c-3.332,0-6.033-2.701-6.033-6.032s2.701-6.032,6.033-6.032c1.498,0,2.866,0.549,3.921,1.453l2.814-2.814C17.503,2.988,15.139,2,12.545,2C7.021,2,2.543,6.477,2.543,12s4.478,10,10.002,10c8.396,0,10.249-7.85,9.426-11.761H12.545z" />
                  </svg>
                </button>
                <button
                  type="button"
                  className="w-10 h-10 flex items-center justify-center rounded-full bg-black shadow-sm text-white hover:bg-gray-800 transition"
                >
                  <svg
                    className="w-4 h-4"
                    fill="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path d="M17.05 20.28c-.98.95-2.05.8-3.08.35-1.09-.46-2.09-.48-3.24 0-1.44.62-2.2.44-3.06-.35C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.8 1.18-.19 2.31-.88 3.5-.88 1.5.02 2.8.59 3.63 1.7-2.92 1.6-2.4 5.76.35 7.02-.68 1.69-1.58 3.29-2.56 4.33zM12.03 7.25c-.15-2.23 1.66-4.07 3.74-4.25.29 2.58-2.34 4.5-3.74 4.25z" />
                  </svg>
                </button>
              </div>
            </div>

            <p className="text-center md:text-left text-[11px] md:text-[13px] text-gray-500 md:text-white mt-4 md:mt-6 font-light tracking-wide pb-2 md:pb-0">
              Don't have an account?
              <Link
                to="/signup"
                className="ml-1.5 text-[#0169FE] md:text-white hover:underline font-light"
              >
                Register
              </Link>
            </p>
          </form>
        </div>
      </div>
    </>
  );
}

export default Login;
