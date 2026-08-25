import { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { signInWithEmailAndPassword } from "firebase/auth";
import { auth } from "../firebase";
import logo from "../assets/logo.png";
import logoblue from "../assets/logoblue.png";
import bgImage from "../assets/background.webp"; // UPDATE THIS PATH

function Login() {
  const navigate = useNavigate();
  const location = useLocation();

  // Find out where the user came from (defaults to dashboard "/")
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
      // Navigate the user back to the exact page they clicked on
      navigate(from, { replace: true });
    } catch (error) {
      alert(error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {/* Changed h-screen to h-[100dvh] for perfect mobile browser height adaptation */}
      <div className="fixed inset-0 h-dvh w-full flex items-end md:items-center justify-start overflow-hidden font-['futura-pt',sans-serif]">
        {/* Background Image with Dark Overlay for readability */}
        <img
          src={bgImage}
          alt="Background"
          className="absolute inset-0 w-full h-full object-cover z-0"
        />

        {/* Top Navbar Logo Position */}
        <div className="absolute top-0 left-0 p-6 w-full z-20 flex justify-center md:justify-start">
          {/* Mobile Top Logo */}
          <img
            src={logoblue}
            alt="Draftnaut"
            className="h-12 mt-2 object-contain block md:hidden"
          />
          {/* Desktop Top Logo */}
          <img
            src={logo}
            alt="Draftnaut"
            className="h-16 object-contain hidden md:block"
          />
        </div>

        {/* Login Card Container - Changed to h-auto to fit naturally without scrolling */}
        <div className="relative z-10 w-full h-auto md:max-w-xl ml-0 md:ml-20 px-0 md:px-15 pt-0 md:pt-7">
          <form
            onSubmit={handleLogin}
            className="
              bg-white md:bg-white/10 
              md:backdrop-blur-md 
              px-6 py-7 md:p-8 
              shadow-[0_-10px_40px_rgba(0,0,0,0.1)] md:shadow-2xl 
              rounded-t-[2.5rem] md:rounded-none 
              flex flex-col
              w-full
            "
          >
            {/* Logo at the TOP of the Form */}
            <div className="flex justify-center md:justify-start w-full mb-4 md:mb-6">
              <img
                src={logoblue}
                alt="Draftnaut"
                className="h-10 object-contain block md:hidden"
              />
              <img
                src={logo}
                alt="Draftnaut"
                className="h-12 object-contain hidden md:block"
              />
            </div>

            {/* Email */}
            <div className="mb-3 md:mb-4">
              <label className="block md:hidden text-[11px] text-[#0269FF] mb-1 ml-1">
                Email
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email Address"
                className="
                  w-full
                  px-4
                  outline-none
                  transition
                  h-10 md:h-12
                  bg-white
                  border
                  border-gray-200 md:border-[#0269FF]
                  rounded-none
                  text-[#0269FF]
                  font-['futura-pt',sans-serif]
                  text-sm md:text-base
                  placeholder:text-[#0269FF]/60 md:placeholder:text-[#0269FF]
                  focus:border-[#4361EE] md:focus:border-white/40
                "
              />
            </div>

            {/* Password */}
            <div className="mb-3 md:mb-4">
              <label className="block md:hidden text-[11px] text-[#0269FF] mb-1 ml-1">
                Password
              </label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Password"
                className="
                  w-full
                  px-4
                  outline-none
                  transition
                  h-10 md:h-12
                  bg-white
                  border
                  border-gray-200 md:border-[#0269FF]
                  rounded-none
                  text-[#0269FF]
                  font-['futura-pt',sans-serif]
                  text-sm md:text-base
                  placeholder:text-[#0269FF]/60 md:placeholder:text-[#0269FF]
                  focus:border-[#4361EE] md:focus:border-white/40
                "
              />
            </div>

            {/* Remember + Forgot */}
            <div className="flex justify-between items-center text-[11px] md:text-xs text-gray-700 md:text-[#0269FF] mb-4 md:mb-5 px-1 md:px-0">
              <label className="flex items-center gap-2 cursor-pointer md:font-normal">
                <input
                  type="checkbox"
                  checked={remember}
                  onChange={() => setRemember(!remember)}
                  className="w-3.5 h-3.5 md:w-3 md:h-3 rounded-none text-[#4361EE] md:text-blue-600 border-gray-300 focus:ring-[#4361EE] focus:ring-1 md:focus:ring-0"
                />
                Remember me
              </label>

              <button
                type="button"
                className="text-[#4361EE] md:font-normal md:text-[#0269FF] hover:underline md:hover:no-underline md:hover:text-white/80 transition"
              >
                Forgot password?
              </button>
            </div>

            {/* Sign In Button */}
            <button
              type="submit"
              disabled={loading}
              className="
                  w-full
                  font-bold md:font-semibold
                  transition
                  h-11 md:h-12
                  bg-[#4361EE] md:bg-white
                  text-white md:text-[#0269FF]
                  rounded-none
                  text-sm md:text-base
                  hover:bg-[#344ec7] md:hover:bg-gray-100
                "
            >
              {loading ? "Signing In..." : "Sign in"}
            </button>

            {/* --- MOBILE ONLY: Social Logins --- */}
            <div className="block md:hidden">
              {/* Divider */}
              <div className="flex items-center my-4">
                <hr className="grow border-gray-200" />
                <span className="px-3 text-[10px] text-gray-400 font-medium">
                  Sign in with
                </span>
                <hr className="grow border-gray-200" />
              </div>

              {/* Social Icons */}
              <div className="flex justify-center gap-4">
                {/* Google */}
                <button
                  type="button"
                  className="w-10 h-10 flex items-center justify-center rounded-full bg-white shadow-sm border border-gray-100 text-[#EA4335] hover:bg-gray-50 transition"
                >
                  <svg
                    className="w-5 h-5"
                    viewBox="0 0 24 24"
                    fill="currentColor"
                  >
                    <path d="M12.545,10.239v3.821h5.445c-0.712,2.315-2.647,3.972-5.445,3.972c-3.332,0-6.033-2.701-6.033-6.032s2.701-6.032,6.033-6.032c1.498,0,2.866,0.549,3.921,1.453l2.814-2.814C17.503,2.988,15.139,2,12.545,2C7.021,2,2.543,6.477,2.543,12s4.478,10,10.002,10c8.396,0,10.249-7.85,9.426-11.761H12.545z" />
                  </svg>
                </button>
                {/* Apple */}
                <button
                  type="button"
                  className="w-10 h-10 flex items-center justify-center rounded-full bg-black shadow-sm text-white hover:bg-gray-800 transition"
                >
                  <svg
                    className="w-5 h-5"
                    fill="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path d="M17.05 20.28c-.98.95-2.05.8-3.08.35-1.09-.46-2.09-.48-3.24 0-1.44.62-2.2.44-3.06-.35C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.8 1.18-.19 2.31-.88 3.5-.88 1.5.02 2.8.59 3.63 1.7-2.92 1.6-2.4 5.76.35 7.02-.68 1.69-1.58 3.29-2.56 4.33zM12.03 7.25c-.15-2.23 1.66-4.07 3.74-4.25.29 2.58-2.34 4.5-3.74 4.25z" />
                  </svg>
                </button>
              </div>
            </div>

            <p className="text-center md:text-left text-[11px] md:text-sm text-gray-500 md:text-white mt-5 md:mt-6 font-medium md:font-normal">
              Don't have an account?
              <Link
                to="/signup"
                className="ml-1 text-[#4361EE] md:text-white hover:underline font-bold md:font-semibold"
              >
                Register
              </Link>
            </p>

            {/* Logo at the BOTTOM of the Form */}
            <div className="flex justify-center md:justify-start w-full mt-3 opacity-50 pb-2 md:pb-0">
              <img
                src={logoblue}
                alt="Draftnaut"
                className="h-5 object-contain block md:hidden"
              />
              <img
                src={logo}
                alt="Draftnaut"
                className="h-6 object-contain hidden md:block"
              />
            </div>
          </form>
        </div>
      </div>
    </>
  );
}

export default Login;
