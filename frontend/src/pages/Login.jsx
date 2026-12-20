import { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { signInWithEmailAndPassword } from "firebase/auth";
import { auth } from "../firebase";
import whiteLogo from "../assets/wlogo.png";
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
  const [errorMsg, setErrorMsg] = useState("");

  const handleLogin = async (e) => {
    e.preventDefault();
    setErrorMsg("");
    try {
      setLoading(true);
      await signInWithEmailAndPassword(auth, email, password);
      navigate(from, { replace: true });
    } catch (error) {
      setErrorMsg(error.message || "Unable to sign in. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Questrial&display=swap');

        .font-questrial {
          font-family: "Questrial", system-ui, -apple-system, sans-serif;
          font-weight: 400;
        }
        * {
          -webkit-font-smoothing: antialiased;
          -moz-osx-font-smoothing: grayscale;
        }
        ::-webkit-scrollbar {
          display: none !important;
          width: 0 !important;
          height: 0 !important;
        }
        html, body {
          overflow: hidden !important;
        }

        @keyframes fadeSlideUp {
          from { opacity: 0; transform: translateY(12px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-enter {
          animation: fadeSlideUp 0.45s cubic-bezier(0.16, 1, 0.3, 1) both;
        }

        .glass-card {
          background: linear-gradient(
            145deg,
            rgba(255, 255, 255, 0.16) 0%,
            rgba(255, 255, 255, 0.06) 100%
          );
          backdrop-filter: blur(24px) saturate(150%);
          -webkit-backdrop-filter: blur(24px) saturate(150%);
          border: 1px solid rgba(255, 255, 255, 0.24);
          box-shadow:
            inset 0 1px 0 rgba(255, 255, 255, 0.35),
            0 24px 60px rgba(0, 0, 0, 0.38);
        }

        .glass-input {
          background: rgba(255, 255, 255, 0.09);
          border: 1px solid rgba(255, 255, 255, 0.2);
          color: #ffffff;
        }
        .glass-input::placeholder {
          color: rgba(255, 255, 255, 0.55);
        }
        .glass-input:focus {
          background: rgba(255, 255, 255, 0.15);
          border-color: rgba(255, 255, 255, 0.55);
          box-shadow: 0 0 0 3px rgba(255, 255, 255, 0.12);
        }

        .btn-premium {
          position: relative;
          overflow: hidden;
          background: linear-gradient(180deg, #162238 0%, #0b1221 100%);
          box-shadow:
            inset 0 1px 0 rgba(255, 255, 255, 0.18),
            0 1px 2px rgba(0, 0, 0, 0.22),
            0 8px 20px -4px rgba(0, 0, 0, 0.35);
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
            rgba(255, 255, 255, 0.14) 50%,
            transparent 75%
          );
          transform: translateX(-120%);
          transition: transform 0.65s cubic-bezier(0.16, 1, 0.3, 1);
        }
        .btn-premium:hover:not(:disabled) {
          background: linear-gradient(180deg, #1d2d4a 0%, #0f1a2e 100%);
          box-shadow:
            inset 0 1px 0 rgba(255, 255, 255, 0.22),
            0 12px 24px -6px rgba(0, 0, 0, 0.45);
          transform: translateY(-1px);
        }
        .btn-premium:hover:not(:disabled)::after {
          transform: translateX(120%);
        }
        .btn-premium:active:not(:disabled) {
          transform: translateY(0) scale(0.98);
        }
      `}</style>

      {/* Main Container - Fixed 100dvh */}
      <div className="fixed inset-0 h-dvh w-full overflow-hidden font-questrial bg-black flex flex-col md:block">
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
        <div
          className="absolute inset-0 z-0 pointer-events-none"
          style={{
            background:
              "radial-gradient(circle at 70% 45%, rgba(255,255,255,0.03) 0%, rgba(0,0,0,0.34) 100%)",
          }}
        />

        {/* Top Logo Header */}
        <div className="relative md:absolute top-0 left-0 px-5 py-4 md:p-8 w-full z-30 flex justify-between items-center pointer-events-none shrink-0">
          <button
            type="button"
            onClick={() => navigate("/")}
            className="pointer-events-auto cursor-pointer hover:opacity-85 transition-opacity"
          >
            <img
              src={whiteLogo}
              alt="Draftonaut"
              className="h-10 sm:h-11 object-contain block md:hidden"
            />
            <img
              src={whiteLogo}
              alt="Draftonaut"
              className="h-12 lg:h-14 md:ml-10 lg:ml-16 object-contain hidden md:block"
            />
          </button>
        </div>

        {/* Hero Copy (Right on Desktop, Stacked above Card on Mobile) */}
        <div
          className="flex-1 flex flex-col justify-end pb-6 px-6 z-10 pointer-events-none md:absolute md:top-1/2 md:-translate-y-1/2 md:justify-center md:pb-0 md:px-0 md:right-[7%] lg:right-[11%] md:w-auto animate-enter"
          style={{ animationDelay: "0.08s" }}
        >
          <div className="flex flex-col items-start md:items-end text-left md:text-right text-white">
            <h1 className="text-[2.6rem] sm:text-[4.5rem] md:text-[6.5rem] lg:text-[6rem] leading-[0.9] tracking-tight drop-shadow-[0_4px_24px_rgba(0,0,0,0.28)]">
              FAST.
            </h1>
            <h1 className="text-[2.6rem] sm:text-[4.5rem] md:text-[6.5rem] lg:text-[6rem] leading-[0.9] tracking-tight mt-1 drop-shadow-[0_4px_24px_rgba(0,0,0,0.28)]">
              RELIABLE.
            </h1>
            <h1 className="text-[2.6rem] sm:text-[4.5rem] md:text-[6.5rem] lg:text-[6rem] leading-[0.9] tracking-tight mt-1 drop-shadow-[0_4px_24px_rgba(0,0,0,0.28)]">
              ACCURATE.
            </h1>

            <p className="text-xs sm:text-sm md:text-base lg:text-lg leading-relaxed mt-3.5 md:mt-5 text-white/85 max-w-xs md:max-w-md">
              Built for CIDCO. Drafted in seconds.
            </p>
          </div>
        </div>

        {/* Glass Login Card (Bottom Sheet on Mobile, Floating Card on Desktop) */}
        <div
          className="shrink-0 w-full z-20 pointer-events-auto md:absolute md:top-1/2 md:-translate-y-1/2 md:left-[7%] lg:left-[11%] md:w-96 lg:w-105 animate-enter"
          style={{ animationDelay: "0.14s" }}
        >
          <form
            onSubmit={handleLogin}
            className="
              glass-card
              px-6 py-6 pb-7 md:p-8 lg:p-10
              rounded-t-3xl md:rounded-2xl
              flex flex-col w-full
            "
          >
            <div className="mb-5">
              <h2 className="text-xl md:text-2xl text-white tracking-tight">
                Welcome back
              </h2>
              <p className="text-xs md:text-[13px] text-white/70 mt-0.5">
                Sign in to access your drafts and client workspace.
              </p>
            </div>

            {/* Email */}
            <div className="mb-3.5">
              <label className="block text-[11px] text-white/75 uppercase tracking-wider mb-1">
                Email Address
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@company.com"
                className="glass-input w-full px-3.5 outline-none transition-all h-11 md:h-12 rounded-xl text-[14px] md:text-[15px]"
              />
            </div>

            {/* Password */}
            <div className="mb-4">
              <label className="block text-[11px] text-white/75 uppercase tracking-wider mb-1">
                Password
              </label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="glass-input w-full px-3.5 outline-none transition-all h-11 md:h-12 rounded-xl text-[14px] md:text-[15px]"
              />
            </div>

            {errorMsg && (
              <div className="mb-4 px-3.5 py-2.5 rounded-xl bg-red-500/20 border border-red-300/40 text-xs text-red-100 backdrop-blur-sm">
                {errorMsg}
              </div>
            )}

            {/* Remember + Forgot */}
            <div className="flex justify-between items-center text-xs text-white/75 mb-5">
              <label className="flex items-center gap-2 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={remember}
                  onChange={() => setRemember(!remember)}
                  className="w-3.5 h-3.5 rounded accent-white cursor-pointer"
                />
                <span>Remember me</span>
              </label>

              <button
                type="button"
                className="text-white/90 hover:text-white hover:underline transition cursor-pointer"
              >
                Forgot password?
              </button>
            </div>

            {/* Sign In Button */}
            <button
              type="submit"
              disabled={loading}
              className="btn-premium group w-full h-11 md:h-12 rounded-xl border border-white/20 text-white text-sm tracking-wide flex items-center justify-center gap-2 cursor-pointer select-none disabled:opacity-70"
            >
              <span className="relative z-10">
                {loading ? "Signing In..." : "Sign in"}
              </span>
              {!loading && (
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

            {/* Mobile Social Logins */}
            <div className="block md:hidden">
              <div className="flex items-center my-4">
                <hr className="grow border-white/20" />
                <span className="px-3 text-[11px] text-white/60">
                  Or continue with
                </span>
                <hr className="grow border-white/20" />
              </div>
              <div className="flex justify-center gap-3.5">
                <button
                  type="button"
                  aria-label="Sign in with Google"
                  className="w-10 h-10 flex items-center justify-center rounded-xl bg-white/12 border border-white/25 text-white hover:bg-white/20 transition cursor-pointer backdrop-blur-md"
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
                  aria-label="Sign in with Apple"
                  className="w-10 h-10 flex items-center justify-center rounded-xl bg-white/12 border border-white/25 text-white hover:bg-white/20 transition cursor-pointer backdrop-blur-md"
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

            <p className="text-center md:text-left text-xs md:text-[13px] text-white/75 mt-5">
              Don&apos;t have an account?
              <Link
                to="/signup"
                className="ml-1.5 text-white hover:underline font-medium"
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
