// ----------------------------
// Imports
// ----------------------------
"use client";
import { useRouter } from "next/navigation";
import { Formik, Form, Field } from "formik";
import { Eye, EyeOff, Mail, Lock, ChevronLeft, AlertCircle, X } from "lucide-react";
import { useState } from "react";
import stateStore from "@/store/zuStore";
import { UserLoginHandler } from "../../mpHandler/regloHandler";
// import GoogleAuth from "../../components/global/GoogleAuth";
import { useToast } from "../../components/Toast";
import Link from "next/link";
import Image from "next/image";
// ----------------------------
// Login code starts here
// ----------------------------
const Login = () => {
  // ----------------------------
  // Setting vars
  // ----------------------------
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | undefined>("");
  const setReglo = stateStore((state) => state.setReglo);
  const route = useRouter();
  const { showToast } = useToast();
  return (
    <div className="flex gap-10 lg:gap-2 md:mx-2 mx-4 lg:mx-0 h-screen items-center justify-between bg-white text-black">
      <div className="img hidden lg:flex">
        <div className="box w-[51vw] h-screen flex items-center justify-center">
          <div className="relative w-[70%] h-[70%]">
            <Image
              src={"/assets/images/auth/login.png"}
              alt="login"
              fill
              className="object-contain"
            />
          </div>
        </div>
      </div>
      <div className="login-form w-full max-w-[500px] lg:max-w-[600px] xl:max-w-[700px] mx-auto md:pr-4 lg:mx-5 xl:mx-auto">
        <div className="details my-4">
          <Link href={"/"} className="my-2 text-[#1D68FF] text-sm md:text-base flex items-center hover:underline">
            <ChevronLeft className="size-5 md:size-6" />&nbsp;Go to Home
          </Link>
          <h1 className="md:text-3xl text-2xl font-medium text-[#1D68FF] my-2">Welcome back!</h1>
          <p className="text-sm text-dark-custom-dark-blue dark:text-[#1D68FF]/80">
            Glad to have you back. Please login to continue your learning path!
          </p>
        </div>

        <Formik
          initialValues={{ email: "", password: "", rememberMe: false }}
          onSubmit={async (values) => {
            setLoading(true);
            setMessage(""); // Clear any existing errors
            try {
              const resp = await UserLoginHandler(values);

              if (resp.status === 200) {
                showToast({
                  message: "Let's Learn!",
                  status: "success",
                  duration: 3000,
                  position: "bottom-right",
                });
                route.push("/mp/chatbot");
              } else if (resp.status === 401) {
                setMessage(resp?.message);
                setLoading(false);
              } else if (resp.status === 403) {
                showToast({
                  message: resp?.message,
                  status: "error",
                  duration: 3000,
                  position: "bottom-right",
                });
                setLoading(false);
                route.push("/mp/login/otp");
              }
            } catch (error: any) {
              setMessage(error);
            }
          }}
        >
          {() => (
            <Form className="space-y-4 reglo-form lg:my-10">
              {/* Error Message */}
              {message && (
                <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg flex items-start gap-3 shadow-sm">
                  <AlertCircle className="h-5 w-5 text-red-500 mt-0.5 flex-shrink-0" />
                  <div className="flex-1">
                    <p className="text-sm text-red-700 font-medium">{message}</p>
                  </div>
                  <button
                    onClick={() => setMessage("")}
                    className="text-red-400 hover:text-red-600 transition-colors"
                    aria-label="Dismiss error"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              )}

              <div className="relative">
                <Field
                  type="email"
                  name="email"
                  placeholder="info@mypath.one"
                  className="reglo-input-field"
                  required
                />
                <Mail className="absolute left-3 top-2.5 h-5 w-5 text-dark-custom-blue dark:text-[#1D68FF]" />
              </div>

              <div className="relative">
                <Field
                  type={showPassword ? "text" : "password"}
                  name="password"
                  placeholder="••••"
                  className="reglo-input-field"
                  required
                />
                <Lock className="absolute left-3 top-2.5 h-5 w-5 text-dark-custom-blue dark:text-[#1D68FF]" />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-2.5 text-gray-400"
                >
                  {showPassword ? (
                    <Eye className="h-5 w-5 text-text-blue" />
                  ) : (
                    <EyeOff className="h-5 w-5 text-text-blue" />
                  )}
                </button>
              </div>

              <div className="flex items-center justify-end">
                {/* <label className="flex items-center">
                  <Field type="checkbox" name="rememberMe" className="mr-2" />
                  <span className="text-sm text-gray-600">Keep me sign in</span>
                </label> */}
                <Link
                  href="/mp/login/forgot_password"
                  className="text-sm text-[#1D68FF] hover:underline"
                >
                  Forgot Password?
                </Link>
              </div>

              <button
                type="submit"
                disabled={loading}
                className={`w-full bg-blue-600 text-white py-2 rounded-md transition duration-300 ${loading && "bg-gray-500"}`}
              >
                {loading ? "Logging in..." : "Login"}
              </button>
            </Form>
          )}
        </Formik>

        {/* <GoogleAuth title={"Sign in"} /> */}

        <p className="text-center text-sm mt-4 text-dark-custom-dark-blue lg:mt-5 xl:-ml-20">
          Don&apos;t have an account?{" "}
          <button
            onClick={setReglo}
            className="text-dark-custom-dark-blue dark:text-[#1D68FF] font-medium hover:underline"
          >
            Register
          </button>
        </p>
      </div>
    </div>
  );
};

export default Login;
