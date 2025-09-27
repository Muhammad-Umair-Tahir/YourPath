"use client";

import {useRouter} from "next/navigation";
import {Formik, Form, Field} from "formik";
import {Eye, EyeOff, Mail, Lock, ChevronLeft, AlertCircle, X, BookOpen, GraduationCap, Lightbulb, PenTool} from "lucide-react";
import {useState} from "react";
import {useMutation} from "@tanstack/react-query";
import stateStore from "@/store/zuStore";
import {loginUser} from "@/services/auth";
import type {LoginRequest} from "@/services/auth/interfaces";
import {useToast} from "../../components/Toast";
import Link from "next/link";
import Cookies from "js-cookie";

const Login = () => {
  const [showPassword, setShowPassword] = useState(false);
  const setReglo = stateStore((s) => s.setReglo);
  const router = useRouter();
  const {showToast} = useToast();

  const loginMutation = useMutation({
    mutationFn: (credentials: LoginRequest) => loginUser(credentials),
    onSuccess: (response) => {
      if (response.status === 200 && response.data) {
        if (response.data.token) {
          const {setUser, setUserName} = stateStore.getState();
          Cookies.set("serviceToken", response.data.token);
          if (response.data.user) {
            setUser(response.data.user);
            setUserName(response.data.user.name);
          }
          if (typeof window !== "undefined") {
            window.dispatchEvent(new CustomEvent("login-success"));
          }
        }
        showToast({message: "Let's Learn!", status: "success", duration: 3000, position: "bottom-right"});
        router.push("/mp/chatbot");
      }
    },
    onError: (error: any) => {
      console.error("Login error:", error);
      showToast({
        message: error.message || "An unexpected error occurred",
        status: "error",
        duration: 3000,
        position: "bottom-right",
      });
    },
  });

  const handleLoginResponse = (response: any, email: string) => {
    if (response.status === 401) {
      showToast({message: response.message || "Incorrect email or password!", status: "error", duration: 3000, position: "bottom-right"});
    } else if (response.status === 403) {
      const {setEmail} = stateStore.getState();
      setEmail(email);
      showToast({message: response.message || "Please verify your email!", status: "error", duration: 3000, position: "bottom-right"});
      router.push("/mp/login/otp");
    } else {
      showToast({message: response.message || "Login failed", status: "error", duration: 3000, position: "bottom-right"});
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-amber-50 via-orange-50 to-yellow-50 p-4 relative overflow-hidden">
      {/* Floating Educational Elements - Interactive */}
      <div className="absolute inset-0 opacity-20">
        <BookOpen className="absolute top-20 left-10 w-16 h-16 text-amber-600 animate-pulse hover:scale-110 hover:text-amber-700 transition-all duration-300 cursor-pointer" />
        <GraduationCap className="absolute top-40 right-20 w-12 h-12 text-slate-500 animate-bounce hover:scale-110 hover:text-slate-600 transition-all duration-300 cursor-pointer animate-delay-[1000ms]" />
        <Lightbulb className="absolute bottom-32 left-20 w-10 h-10 text-amber-500 animate-pulse hover:scale-110 hover:text-amber-600 transition-all duration-300 cursor-pointer animate-delay-[2000ms]" />
        <PenTool className="absolute bottom-20 right-10 w-14 h-14 text-slate-600 animate-bounce hover:scale-110 hover:text-slate-700 transition-all duration-300 cursor-pointer animate-delay-[500ms]" />
        <BookOpen className="absolute top-1/2 left-1/4 w-8 h-8 text-orange-400 animate-pulse hover:scale-110 hover:text-orange-500 transition-all duration-300 cursor-pointer animate-delay-[3000ms]" />
        <GraduationCap className="absolute bottom-1/3 right-1/3 w-10 h-10 text-stone-500 animate-bounce hover:scale-110 hover:text-stone-600 transition-all duration-300 cursor-pointer animate-delay-[1500ms]" />
      </div>

      <div className="w-full max-w-md relative z-10 animate-in slide-in-from-bottom-4 duration-700">
        {/* Back to Home Link */}
        <Link href="/" className="inline-flex items-center gap-2 text-slate-600 hover:text-slate-800 mb-8 transition-all duration-300 hover:translate-x-1">
          <ChevronLeft className="w-5 h-5" />
          Back to Home
        </Link>

        {/* Main Card with Notebook Lines */}
        <div className="bg-white rounded-2xl shadow-xl border border-amber-200/60 p-12 relative hover:shadow-2xl transition-all duration-500 group overflow-hidden flex flex-col min-h-[550px]">
          {/* Ruled lines pattern inside the card - More Visible */}
          <div className="absolute inset-0 opacity-40" style={{
            backgroundImage: 'repeating-linear-gradient(to bottom, transparent 0px, transparent 24px, rgba(0,0,0,0.15) 24px, rgba(0,0,0,0.15) 28px)',
            backgroundSize: '100% 28px'
          }}></div>

          {/* Red margin line like a real notebook */}
          <div className="absolute left-0 top-0 bottom-0 w-1 bg-red-400 opacity-60"></div>

          {/* Paper texture overlay */}
          <div className="absolute inset-0 bg-gradient-to-br from-transparent via-amber-50/10 to-orange-50/10 rounded-2xl"></div>

          {/* Main content container - takes available space */}
          <div className="flex-1 space-y-8 relative z-10">
            {/* Header positioned above the ruled lines */}
            <div className="text-center space-y-2 mb-6">
              <div className="flex justify-center mb-4">
                <div className="bg-gradient-to-br from-amber-400 to-orange-500 p-3 rounded-full shadow-md hover:shadow-lg transition-all duration-300 hover:scale-105 group-hover:from-amber-500 group-hover:to-orange-600">
                  <GraduationCap className="w-8 h-8 text-white drop-shadow-sm" />
                </div>
              </div>
              <h1 className="text-3xl font-bold bg-gradient-to-r from-slate-800 via-amber-800 to-slate-800 bg-clip-text text-transparent animate-in fade-in slide-in-from-top-2 duration-1000 font-[cursive]">
                Welcome back!
              </h1>
              <p className="text-slate-600 animate-in fade-in slide-in-from-bottom-2 duration-1000 delay-200 font-[cursive]">
                Continue your learning journey with YourPath
              </p>
            </div>

            {/* Form positioned on the lines */}
            <Formik
              initialValues={{email: "", password: "", rememberMe: false}}
              onSubmit={async (values) => {
                  try {
                    const response = await loginMutation.mutateAsync({email: values.email, password: values.password});
                    // If the API returns a 200 status, navigate to chatbot (explicit guard in addition to mutation onSuccess)
                    if (response && response.status === 200) {
                      router.push("/mp/chatbot");
                    } else if (response) {
                      handleLoginResponse(response, values.email);
                    }
                  } catch (e) {
                    console.error("Form submission error:", e);
                  }
                }}
            >
              {() => (
                <Form className="space-y-2 animate-in fade-in slide-in-from-left-4 duration-700 delay-300 mt-5 flex flex-col h-full">
                  {/* Error Message - positioned above first line */}
                  {loginMutation.isError && (
                    <div className="mb-4 flex items-start gap-3 p-3 bg-red-50/90 border border-red-200/70 rounded-lg backdrop-blur-sm animate-in slide-in-from-top-2 duration-300 -mt-2.5">
                      <AlertCircle className="w-4 h-4 text-red-500 mt-0.5 flex-shrink-0 animate-pulse" />
                      <div className="text-sm text-red-700 flex-1">
                        {(loginMutation as any).error?.message || "Login failed. Please try again."}
                      </div>
                      <button
                        type="button"
                        onClick={() => loginMutation.reset()}
                        className="text-red-500 hover:text-red-700 transition-colors hover:scale-110"
                        aria-label="Dismiss error"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  )}

                  {/* Email Field - positioned between ruled lines */}
                  <div className="relative group mt-2 h-6, relative transform translate-y-5">
                    <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-slate-500 group-focus-within:text-amber-600 transition-colors duration-200 z-10" />
                    <Field
                      type="email"
                      name="email"
                      placeholder="student@innovista.edu"
                      className="w-full pl-10 pr-4 border-0 bg-transparent text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-0 relative z-10 text-base font-[cursive] leading-6 h-6 pt-1.5 pb-0"
                      required
                    />
                  </div>

                  {/* Password Field - positioned between ruled lines */}
                  <div className="relative group mt-1 h-6 relative transform translate-y-4">
                    <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-slate-500 group-focus-within:text-amber-600 transition-colors duration-200 z-10" />
                    <Field
                      type={showPassword ? "text" : "password"}
                      name="password"
                      placeholder="••••"
                      className="w-full pl-10 pr-12 border-0 bg-transparent text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-0 relative z-10 text-base font-[cursive] leading-6 h-6 pt-1.5 pb-0"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 transform -translate-y-1/2 text-slate-500 hover:text-slate-700 transition-all duration-200 hover:scale-110 z-10"
                      aria-label={showPassword ? "Hide password" : "Show password"}
                    >
                      {showPassword ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                    </button>
                  </div>

                  {/* Forgot Password - positioned on third line */}
                  <div className="flex justify-end mt-6 relative transform translate-y-11">
                    <Link href="/mp/login/forgot_password" className="text-sm text-slate-600 hover:text-amber-700 transition-colors duration-200 hover:underline font-[cursive]">
                      Forgot Password?
                    </Link>
                  </div>

                  {/* Submit Button - positioned below the lines */}
                  <button
                    type="submit"
                    disabled={loginMutation.isPending}
                    className="w-full bg-gradient-to-r from-amber-500 to-orange-500 text-white py-3 rounded-lg font-medium hover:from-amber-600 hover:to-orange-600 focus:ring-2 focus:ring-amber-400 focus:ring-offset-2 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed shadow-md hover:shadow-lg group-hover:shadow-xl relative transform translate-y-14 font-[cursive]"
                  >
                    <span className="flex items-center justify-center gap-2">
                      {loginMutation.isPending ? (
                        <>
                          <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                          Logging in...
                        </>
                      ) : (
                        <>
                          Start Learning
                          <div className="w-0 group-hover:w-4 transition-all duration-300 overflow-hidden">
                            <span className="ml-1">📚</span>
                          </div>
                        </>
                      )}
                    </span>
                  </button>
                </Form>
              )}
            </Formik>
          </div>

          {/* Register Link - now at the bottom */}
          <div className="flex justify-center mt-16">
            <p className="text-center text-slate-600 animate-in fade-in slide-in-from-bottom-2 duration-700 delay-500">
              New to YourPath?{" "}
              <button type="button" onClick={() => setReglo()} className="text-amber-600 hover:text-amber-800 font-medium transition-all duration-200 hover:underline hover:scale-105 relative z-20">
                Join Now
              </button>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
