"use client";
import { useEffect, useState } from "react";
import { CheckCircle, ChevronLeft, BookOpen, GraduationCap, Lightbulb, PenTool } from "lucide-react";
import ForgotEmail from "./Forgot-Email";
import Link from "next/link";
import stateStore from "@/store/zuStore";
import { forgotPasswordEmail } from "../../mpHandler/forgotPasswordHandler";
import { useToast } from "../Toast";

const ForgotPassword = () => {
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [submittedEmail, setSubmittedEmail] = useState("");
  const [timer, setTimer] = useState<number>(0);
  const [resend, setResend] = useState<boolean>(false);
  const { email } = stateStore();
  const { showToast } = useToast();

  useEffect(() => {
    const countdown = () => {
      if (timer < 30 && resend) {
        setTimer(timer + 1);
      } else {
        setResend(false);
        setTimer(0);
      }
    };
    const interval = setInterval(countdown, 1000);
    return () => clearInterval(interval);
  });

  const handleResend = async () => {
    try {
      setResend(true);
      const res = await forgotPasswordEmail(email);
      showToast({
        message: res.data.message,
        status: "success",
        duration: 3000,
      });
    } catch (error: any) {
      showToast({
        message: error,
        status: "error",
        duration: 6000,
      });
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-amber-50 via-orange-50 to-yellow-50 p-4 relative overflow-hidden">
      <div className="absolute inset-0 opacity-20">
        <BookOpen className="absolute top-20 left-10 w-16 h-16 text-amber-600 animate-pulse transition-all duration-300" />
        <GraduationCap className="absolute top-40 right-20 w-12 h-12 text-slate-500 animate-bounce transition-all duration-300" />
        <Lightbulb className="absolute bottom-32 left-20 w-10 h-10 text-amber-500 animate-pulse transition-all duration-300" />
        <PenTool className="absolute bottom-20 right-10 w-14 h-14 text-slate-600 animate-bounce transition-all duration-300" />
      </div>

      <div className="w-full max-w-md relative z-10 animate-in slide-in-from-bottom-4 duration-700">
        <Link href="/" className="inline-flex items-center gap-2 text-slate-600 hover:text-slate-800 mb-6 transition-all duration-300 hover:translate-x-1">
          <ChevronLeft className="w-5 h-5" />
          Back to Home
        </Link>

        <div className="bg-white rounded-2xl shadow-xl border border-amber-200/60 p-10 relative hover:shadow-2xl transition-all duration-500 group overflow-hidden flex flex-col min-h-[420px]">
          <div className="absolute inset-0 opacity-40" style={{
            backgroundImage: 'repeating-linear-gradient(to bottom, transparent 0px, transparent 24px, rgba(0,0,0,0.12) 24px, rgba(0,0,0,0.12) 28px)',
            backgroundSize: '100% 28px'
          }}></div>
          <div className="absolute left-0 top-0 bottom-0 w-1 bg-red-400 opacity-60"></div>
          <div className="absolute inset-0 bg-gradient-to-br from-transparent via-amber-50/10 to-orange-50/10 rounded-2xl"></div>

          <div className="flex-1 relative z-10 space-y-4">
            <div className="text-center mt-2">
              <div className="flex justify-center mb-3">
                <div className="bg-gradient-to-br from-amber-400 to-orange-500 p-3 rounded-full shadow-md">
                  <GraduationCap className="w-7 h-7 text-white" />
                </div>
              </div>
              <h2 className="text-2xl font-bold bg-clip-text text-slate-800 font-[cursive]">Forgot Password</h2>
              <p className="text-slate-600 text-sm font-[cursive]">Enter your email and we&apos;ll send a reset link</p>
            </div>

            {!isSubmitted ? (
              <div className="mt-2">
                <ForgotEmail setIsSubmitted={setIsSubmitted} setSubmittedEmail={setSubmittedEmail} />
              </div>
            ) : (
              <div className="p-6 text-center">
                <div className="flex items-center justify-center w-16 h-16 bg-emerald-100 rounded-full mb-4 mx-auto">
                  <CheckCircle className="h-8 w-8 text-emerald-600" />
                </div>
                <h3 className="text-xl font-semibold text-slate-800 mb-2">Check your email</h3>
                <p className="text-slate-600 mb-4">We&apos;ve sent a password reset link to <span className="font-medium text-slate-800">{submittedEmail}</span></p>
                <div className="space-y-3">
                  <button onClick={() => setIsSubmitted(false)} className="w-full bg-gradient-to-r from-amber-500 to-orange-500 text-white py-3 rounded-lg font-medium transition-all">Back to reset password</button>
                  <p className="text-sm text-slate-600">Didn&apos;t receive the email? <button onClick={handleResend} disabled={resend} className={`${resend ? 'text-gray-400' : 'text-amber-600'} hover:underline`}>Try again {resend && `(${timer}s)`}</button></p>
                </div>
              </div>
            )}

            <p className="text-center text-sm text-slate-600 mt-2">Need help? <Link href="mailto:info2mypath@gmail.com" className="text-amber-600 hover:text-amber-800">Contact Support</Link></p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ForgotPassword;
