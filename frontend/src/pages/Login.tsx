import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { useState, useEffect } from "react";
import { loginUser } from "../services/authService";
import loginIllustration from "../assets/login-illustration.svg";
import logoText from "../assets/logotext.png";

export default function Login() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  useEffect(() => {
    const role = localStorage.getItem("role");

    if (role === "TEACHER") {
      navigate("/teacher/dashboard");
    } else if (role === "STUDENT") {
      navigate("/courses");
    }
  }, [navigate]);

  const handleLogin = async () => {
    try {
      const res = await loginUser({ email, password });

      const token = res.token || res.accessToken;
      const role = res.role;

      if (!token || !role) {
        throw new Error("Invalid response from server");
      }

      localStorage.setItem("token", token);
      localStorage.setItem("role", role);

      localStorage.setItem("userId", res.userId);
      localStorage.setItem("name", res.name);

      if (role === "TEACHER") {
        navigate("/teacher/dashboard");
      } else {
        navigate("/courses");
      }
    } catch (err) {
      console.error(err);
      alert("Login failed");
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="h-screen flex overflow-hidden bg-slate-950"
    >
      {/* LEFT SIDE */}
      <div className="hidden lg:flex w-1/2 relative overflow-hidden bg-gradient-to-br from-slate-950 via-indigo-950 to-slate-900">

        {/* Background Effects */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl" />
        <div className="absolute bottom-0 left-0 w-80 h-80 bg-indigo-500/10 rounded-full blur-3xl" />

        <div
          className="
            relative
            z-10
            flex
            flex-col
            items-center
            justify-center
            h-full
            w-full
            px-12
            text-white
          "
        >
          <div className="w-full flex mb-8">
              <img
                src={logoText}
                alt="Cognify"
                className="w-[650px] max-w-full h-auto -mt-16"
              />
            </div>


          {/* Illustration */}
          <img
            src={loginIllustration}
            alt="Learning Illustration"
            className="
              w-full
              max-w-[550px]
              h-auto
              object-contain
              -mt-20
            "
          />
        </div>
      </div>

      {/* RIGHT SIDE */}
      <div className="w-full lg:w-1/2 flex items-center justify-center px-12 bg-slate-950">

        <div
          className="
            w-full
            max-w-lg
            bg-slate-900/80
            backdrop-blur-xl
            border
            border-slate-800
            rounded-3xl
            shadow-2xl
            p-12
          "
        >
          <div className="text-center mb-8">
            <h2 className="text-5xl font-black text-white">
              Welcome Back
            </h2>

            <p className="text-slate-400 mt-3">
              Sign in to continue
            </p>
          </div>

          <div className="space-y-5">
            <input
              type="email"
              placeholder="Email Address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="
                w-full
                p-4
                rounded-xl
                bg-slate-800
                border
                border-slate-700
                text-white
                placeholder-slate-400
                focus:outline-none
                focus:ring-2
                focus:ring-cyan-500
              "
            />

            <input
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="
                w-full
                p-4
                rounded-xl
                bg-slate-800
                border
                border-slate-700
                text-white
                placeholder-slate-400
                focus:outline-none
                focus:ring-2
                focus:ring-cyan-500
              "
            />

            <button
              onClick={handleLogin}
              className="
                w-full
                py-4
                rounded-xl
                bg-gradient-to-r
                from-indigo-600
                to-cyan-500
                hover:from-indigo-500
                hover:to-cyan-400
                text-white
                font-semibold
                transition-all
                duration-300
                shadow-lg
              "
            >
              Sign In
            </button>
          </div>

          <p className="mt-8 text-center text-slate-400">
            Don't have an account?{" "}
            <span
              onClick={() => navigate("/register")}
              className="text-cyan-400 font-semibold cursor-pointer hover:text-cyan-300"
            >
              Register
            </span>
          </p>
        </div>

      </div>
    </motion.div>
  );
}