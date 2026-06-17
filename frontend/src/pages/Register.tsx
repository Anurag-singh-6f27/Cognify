import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { useState } from "react";
import { registerUser } from "../services/authService";

import registrationIllustration from "../assets/registration.png";
import logoText from "../assets/logotext.png";

export default function Register() {
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<"STUDENT" | "TEACHER">("STUDENT");

  const handleRegister = async () => {
    try {
      await registerUser({
        name,
        email,
        password,
        role,
      });

      alert("Registration successful");
      navigate("/");
    } catch (err) {
      console.error("Register failed", err);
      alert("Registration failed");
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="h-screen flex overflow-hidden bg-slate-950"
    >
      {/* LEFT SIDE */}
      <div className="w-full lg:w-1/2 flex items-center justify-center px-10 bg-slate-950">
        <div
          className="
            w-full
            max-w-md
            bg-slate-900/80
            backdrop-blur-xl
            border
            border-slate-800
            rounded-3xl
            shadow-2xl
            p-10
          "
        >
          <div className="text-center mb-8">
            <h2 className="text-5xl font-black text-white">
              Create Account
            </h2>

            <p className="text-slate-400 mt-3">
              Join Cognify and start learning smarter
            </p>
          </div>

          <div className="space-y-4">
            <input
              type="text"
              placeholder="Full Name"
              value={name}
              onChange={(e) => setName(e.target.value)}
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

            <div className="grid grid-cols-2 gap-4">
              <button
                type="button"
                onClick={() => setRole("STUDENT")}
                className={`p-4 rounded-xl border transition-all duration-300 ${
                  role === "STUDENT"
                    ? "border-cyan-500 bg-cyan-500/10 text-cyan-400"
                    : "border-slate-700 bg-slate-800 text-slate-300"
                }`}
              >
                Student
              </button>

              <button
                type="button"
                onClick={() => setRole("TEACHER")}
                className={`p-4 rounded-xl border transition-all duration-300 ${
                  role === "TEACHER"
                    ? "border-cyan-500 bg-cyan-500/10 text-cyan-400"
                    : "border-slate-700 bg-slate-800 text-slate-300"
                }`}
              >
                Teacher
              </button>
            </div>

            <button
              onClick={handleRegister}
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
              Create Account
            </button>
          </div>

          <p className="mt-8 text-center text-slate-400">
            Already have an account?{" "}
            <span
              onClick={() => navigate("/")}
              className="
                text-cyan-400
                font-semibold
                cursor-pointer
                hover:text-cyan-300
              "
            >
              Login
            </span>
          </p>
        </div>
      </div>

      {/* RIGHT SIDE */}
      <div className="hidden lg:flex w-1/2 relative overflow-hidden bg-gradient-to-br from-slate-950 via-indigo-950 to-slate-900">
        {/* Background Glow */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl" />
        <div className="absolute bottom-0 left-0 w-80 h-80 bg-indigo-500/10 rounded-full blur-3xl" />

        <div className="relative z-10 flex flex-col h-full w-full px-20">
          {/* LOGO */}
         <img
  src={logoText}
  alt="Cognify"
  className="w-[300px] h-auto mb-0 mt-10 -ml-12 translate-y-6"
/>

          {/* BADGE */}
          <div
    className="
      w-fit
      px-5
      py-2
      rounded-full
      bg-cyan-500/10
      border
      border-cyan-500/20
      text-cyan-300
      text-sm
      font-medium
    "
  >
            🚀 Join Thousands of Learners
          </div>

          {/* HEADING */}
          <h2 className="text-6xl font-black leading-tight mb-6">
            <span className="text-white">Start Your</span>
            <br />
            <span className="bg-gradient-to-r from-cyan-300 to-indigo-400 bg-clip-text text-transparent">
              Learning Journey
            </span>
          </h2>

          {/* ILLUSTRATION */}
          <img
            src={registrationIllustration}
            alt="Register Illustration"
            className="w-full max-w-[420px] h-auto object-contain self-center"
          />
        </div>
      </div>
    </motion.div>
  );
}