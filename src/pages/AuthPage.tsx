import { useEffect, useState } from "react";
import {
  Sparkles,
  Mail,
  Lock,
  UserRound,
  Eye,
  EyeOff,
  ArrowRight,
  CheckCircle2,
  ArrowLeft,
} from "lucide-react";
import { useSpendWise } from "../context/useSpendWise";
import { apiGoogleAuth } from "../lib/api";

export function AuthPage() {
  const { authView, setAuthView, login, signup, loginAsDemo } = useSpendWise();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [resetSent, setResetSent] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!email.trim() || !email.includes("@")) {
      setError("Please enter a valid email address.");
      return;
    }

    if (authView === "forgot-password") {
      setResetSent(true);
      return;
    }

    if (password.length < 4) {
      setError("Password must be at least 4 characters.");
      return;
    }

      if (authView === "signup") {
        if (!name.trim()) {
          setError("Please enter your full name.");
          return;
        }
        signup(name, email, password);
      } else {
        login(email, password);
      }
  };

  const [googleError, setGoogleError] = useState("");

  useEffect(() => {
    const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;
    if (!clientId) return;
    const script = document.createElement("script");
    script.src = "https://accounts.google.com/gsi/client";
    script.async = true;
    script.defer = true;
    script.onload = () => {
      const g = (window as any).google;
      if (!g) return;
      g.accounts.id.initialize({
        client_id: clientId,
        callback: async (response: { credential: string }) => {
          try {
            const payload = JSON.parse(
              atob(response.credential.split(".")[1].replace(/-/g, "+").replace(/_/g, "/"))
            );
            const email = payload.email;
            const name = payload.name || payload.given_name;
            if (!email) throw new Error("No email returned");
            await apiGoogleAuth({ email, name });
          } catch (err) {
            setGoogleError("Google sign-in failed. Please try again.");
          }
        },
      });
    };
    document.head.appendChild(script);
    return () => {
      script.remove();
    };
  }, [login]);

  const handleGoogleAuth = () => {
    setGoogleError("");
    const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;
    if (!clientId) {
      setGoogleError(
        "Google Sign-In is not configured. Set VITE_GOOGLE_CLIENT_ID."
      );
      return;
    }
    const g = (window as any).google;
    if (!g) {
      setGoogleError("Google script not loaded yet. Try again.");
      return;
    }
    g.accounts.id.prompt((notification: any) => {
      if (notification.isNotDisplayed() || notification.isSkippedMoment()) {
        g.accounts.id.renderButton(
          document.getElementById("google-btn-fallback"),
          { theme: "outline", size: "large" }
        );
      }
    });
  };

  return (
    <div className="grid min-h-screen bg-[#F8FAFC] lg:grid-cols-2 dark:bg-[#0B1120]">
      {/* Left Brand Showcase with Custom Fintech Illustration */}
      <div className="relative hidden flex-col justify-between overflow-hidden bg-gradient-to-br from-[#4F46E5] via-[#5E45E8] to-[#7C3AED] p-12 text-white lg:flex">
        <div className="absolute -left-20 -top-20 h-80 w-80 rounded-full bg-white/10 blur-3xl" />
        <div className="absolute -bottom-24 -right-24 h-96 w-96 rounded-full bg-violet-300/20 blur-3xl" />

        {/* Logo */}
        <div className="relative flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/15 backdrop-blur-xs">
            <Sparkles size={22} />
          </div>
          <div>
            <span className="text-xl font-extrabold tracking-tight">
              SpendWise
            </span>
            <p className="text-xs text-indigo-100">
              Smart Indian Personal Finance
            </p>
          </div>
        </div>

        {/* Custom Fintech SVG Illustration */}
        <div className="relative my-auto py-8">
          <svg
            viewBox="0 0 480 340"
            className="mx-auto w-full max-w-md drop-shadow-2xl"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
          >
            <rect
              x="28"
              y="32"
              width="424"
              height="268"
              rx="24"
              fill="rgba(255,255,255,0.12)"
              stroke="rgba(255,255,255,0.25)"
              strokeWidth="1.5"
            />
            <rect
              x="54"
              y="58"
              width="180"
              height="74"
              rx="16"
              fill="rgba(255,255,255,0.95)"
            />
            <text
              x="70"
              y="84"
              fill="#64748B"
              fontSize="11"
              fontWeight="600"
              fontFamily="sans-serif"
            >
              TOTAL BALANCE (INR)
            </text>
            <text
              x="70"
              y="113"
              fill="#0F172A"
              fontSize="22"
              fontWeight="800"
              fontFamily="sans-serif"
            >
              ₹1,25,000
            </text>

            <rect
              x="250"
              y="58"
              width="176"
              height="74"
              rx="16"
              fill="rgba(15,23,42,0.45)"
              stroke="rgba(255,255,255,0.2)"
            />
            <text
              x="266"
              y="84"
              fill="#C7D2FE"
              fontSize="11"
              fontWeight="600"
              fontFamily="sans-serif"
            >
              MONTHLY SAVINGS
            </text>
            <text
              x="266"
              y="113"
              fill="#4ADE80"
              fontSize="22"
              fontWeight="800"
              fontFamily="sans-serif"
            >
              ₹32,685
            </text>

            <rect
              x="54"
              y="150"
              width="372"
              height="124"
              rx="16"
              fill="rgba(255,255,255,0.1)"
            />
            <path
              d="M78 244 C122 230, 152 192, 194 202 C238 212, 268 172, 314 176 C352 180, 380 158, 404 166"
              stroke="#A5F3FC"
              strokeWidth="4"
              strokeLinecap="round"
            />
            <path
              d="M78 256 C126 248, 162 232, 206 238 C252 244, 288 214, 336 218 C368 220, 388 206, 404 208"
              stroke="#DDD6FE"
              strokeWidth="3"
              strokeLinecap="round"
              strokeDasharray="6 6"
            />
            <circle cx="314" cy="176" r="6" fill="#FFFFFF" />
            <circle cx="404" cy="166" r="6" fill="#4ADE80" />
          </svg>

          <div className="mt-8 max-w-md">
            <h2 className="text-3xl font-extrabold leading-tight">
              Clarity over every rupee, effortlessly.
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-indigo-100">
              Track UPI, Google Pay, PhonePe, and card expenses in real time,
              set category budgets in ₹, and grow your monthly savings.
            </p>
          </div>
        </div>

        <p className="relative text-xs text-indigo-200">
          SpendWise India · Personal Finance for Students, Professionals &
          Families
        </p>
      </div>

      {/* Right Auth Form Panel */}
      <div className="flex flex-col items-center justify-center p-6 sm:p-10">
        <div className="w-full max-w-md">
          {/* Mobile Brand Header */}
          <div className="mb-8 flex items-center gap-2.5 lg:hidden">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#4F46E5] to-[#7C3AED] text-white">
              <Sparkles size={20} />
            </div>
            <span className="text-xl font-extrabold text-[#0F172A] dark:text-white">
              SpendWise
            </span>
          </div>

          <div className="rounded-3xl border border-slate-200/80 bg-white p-7 shadow-xl shadow-slate-900/5 sm:p-8 dark:border-slate-800 dark:bg-slate-900">
            {authView === "forgot-password" ? (
              <>
                <button
                  type="button"
                  onClick={() => {
                    setResetSent(false);
                    setAuthView("login");
                  }}
                  className="mb-5 inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-[#4F46E5]"
                >
                  <ArrowLeft size={14} />
                  Back to Sign In
                </button>

                <h1 className="text-2xl font-extrabold text-[#0F172A] dark:text-white">
                  Reset Password
                </h1>
                <p className="mt-1.5 text-sm text-slate-500 dark:text-slate-400">
                  Enter your email and we will send a secure password reset
                  link.
                </p>

                {resetSent ? (
                  <div className="mt-6 rounded-2xl border border-emerald-200 bg-emerald-50 p-5 text-center dark:border-emerald-500/30 dark:bg-emerald-500/10">
                    <CheckCircle2
                      size={32}
                      className="mx-auto text-[#16A34A]"
                    />
                    <p className="mt-3 text-sm font-bold text-[#0F172A] dark:text-white">
                      Reset link sent!
                    </p>
                    <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                      Check <span className="font-semibold">{email}</span> for
                      recovery instructions.
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setResetSent(false);
                        setAuthView("login");
                      }}
                      className="mt-4 w-full rounded-xl bg-gradient-to-r from-[#4F46E5] to-[#7C3AED] py-2.5 text-xs font-semibold text-white"
                    >
                      Return to Login
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                    {error && (
                      <p className="rounded-xl bg-red-50 px-3 py-2 text-xs font-semibold text-[#EF4444]">
                        {error}
                      </p>
                    )}
                    <div>
                      <label className="mb-1.5 block text-xs font-semibold text-slate-600 dark:text-slate-300">
                        Email Address
                      </label>
                      <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 focus-within:border-[#4F46E5] focus-within:bg-white dark:border-slate-700 dark:bg-slate-800">
                        <Mail size={16} className="text-slate-400" />
                        <input
                          type="email"
                          required
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="you@example.com"
                          className="w-full bg-transparent py-3 text-sm outline-none"
                        />
                      </div>
                    </div>
                    <button
                      type="submit"
                      className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#4F46E5] to-[#7C3AED] py-3 text-sm font-semibold text-white shadow-md shadow-indigo-500/25 transition hover:opacity-95"
                    >
                      Send Reset Link
                      <ArrowRight size={16} />
                    </button>
                  </form>
                )}
              </>
            ) : (
              <>
                <div className="mb-6">
                  <h1 className="text-2xl font-extrabold text-[#0F172A] dark:text-white">
                    {authView === "login"
                      ? "Sign in to SpendWise"
                      : "Create your account"}
                  </h1>
                  <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                    {authView === "login"
                      ? "Welcome back! Sign in to view your personal ₹ ledger."
                      : "Start tracking Indian expenses, UPI spends, and budgets."}
                  </p>
                </div>

                {/* Google Sign-In Button */}
                <button
                  type="button"
                  onClick={handleGoogleAuth}
                  className="flex w-full items-center justify-center gap-3 rounded-xl border border-slate-200 bg-white py-2.5 text-sm font-semibold text-[#0F172A] shadow-xs transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-white dark:hover:bg-slate-700/70"
                >
                  <svg className="h-5 w-5" viewBox="0 0 24 24" aria-hidden="true">
                    <path
                      fill="#4285F4"
                      d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
                    />
                    <path
                      fill="#34A853"
                      d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
                    />
                    <path
                      fill="#EA4335"
                      d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
                    />
                  </svg>
                  Continue with Google
                </button>
                {googleError && (
                  <p className="mt-2 text-xs text-red-500">{googleError}</p>
                )}
                <div className="my-5 flex items-center gap-3">
                  <div className="h-px flex-1 bg-slate-200 dark:bg-slate-800" />
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                    or with email
                  </span>
                  <div className="h-px flex-1 bg-slate-200 dark:bg-slate-800" />
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                  {error && (
                    <div
                      role="alert"
                      className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-semibold text-[#EF4444] dark:border-red-500/30 dark:bg-red-500/10"
                    >
                      {error}
                    </div>
                  )}

                  {authView === "signup" && (
                    <div>
                      <label className="mb-1.5 block text-xs font-semibold text-slate-600 dark:text-slate-300">
                        Full Name
                      </label>
                      <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 focus-within:border-[#4F46E5] focus-within:bg-white dark:border-slate-700 dark:bg-slate-800">
                        <UserRound size={16} className="text-slate-400" />
                        <input
                          type="text"
                          required
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          placeholder="e.g. Rahul Verma"
                          className="w-full bg-transparent py-2.5 text-sm outline-none"
                        />
                      </div>
                    </div>
                  )}

                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-slate-600 dark:text-slate-300">
                      Email Address
                    </label>
                    <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 focus-within:border-[#4F46E5] focus-within:bg-white dark:border-slate-700 dark:bg-slate-800">
                      <Mail size={16} className="text-slate-400" />
                      <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@example.com"
                        className="w-full bg-transparent py-2.5 text-sm outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <div className="mb-1.5 flex items-center justify-between">
                      <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                        Password
                      </label>
                      {authView === "login" && (
                        <button
                          type="button"
                          onClick={() => setAuthView("forgot-password")}
                          className="text-xs font-semibold text-[#4F46E5] hover:underline dark:text-indigo-400"
                        >
                          Forgot password?
                        </button>
                      )}
                    </div>
                    <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 focus-within:border-[#4F46E5] focus-within:bg-white dark:border-slate-700 dark:bg-slate-800">
                      <Lock size={16} className="text-slate-400" />
                      <input
                        type={showPassword ? "text" : "password"}
                        required
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Enter password"
                        className="w-full bg-transparent py-2.5 text-sm outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((s) => !s)}
                        aria-label={
                          showPassword ? "Hide password" : "Show password"
                        }
                        className="text-slate-400 hover:text-slate-600"
                      >
                        {showPassword ? (
                          <EyeOff size={16} />
                        ) : (
                          <Eye size={16} />
                        )}
                      </button>
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#4F46E5] to-[#7C3AED] py-3 text-sm font-semibold text-white shadow-md shadow-indigo-500/25 transition hover:opacity-95"
                  >
                    {authView === "login" ? "Sign In" : "Create Account"}
                    <ArrowRight size={16} />
                  </button>
                </form>

                <button
                  type="button"
                  onClick={loginAsDemo}
                  className="mt-3 w-full rounded-xl border border-indigo-200/80 bg-indigo-50/50 py-2.5 text-xs font-semibold text-[#4F46E5] transition hover:bg-indigo-50 dark:border-indigo-500/30 dark:bg-indigo-950/30 dark:text-indigo-300"
                >
                  Try Demo Workspace (₹ INR Sample Data)
                </button>

                <p className="mt-5 text-center text-xs text-slate-500 dark:text-slate-400">
                  {authView === "login" ? (
                    <>
                      Don&apos;t have an account?{" "}
                      <button
                        type="button"
                        onClick={() => {
                          setError("");
                          setAuthView("signup");
                        }}
                        className="font-bold text-[#4F46E5] hover:underline dark:text-indigo-400"
                      >
                        Sign up free
                      </button>
                    </>
                  ) : (
                    <>
                      Already have an account?{" "}
                      <button
                        type="button"
                        onClick={() => {
                          setError("");
                          setAuthView("login");
                        }}
                        className="font-bold text-[#4F46E5] hover:underline dark:text-indigo-400"
                      >
                        Sign in
                      </button>
                    </>
                  )}
                </p>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
