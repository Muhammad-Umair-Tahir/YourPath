"use client";

import {useToast} from "../../components/Toast";
import {useRouter} from "next/navigation";
import {useState} from "react";
import {Formik, Form, Field, ErrorMessage} from "formik";
import {
  Eye,
  EyeOff,
  Mail,
  Lock,
  User2Icon,
  LockKeyhole,
  ChevronLeft,
  AlertCircle,
  X,
  BookOpen,
  GraduationCap,
  Lightbulb,
  PenTool,
} from "lucide-react";
import stateStore from "@/store/zuStore";
import * as Yup from "yup";
import Link from "next/link";
import {getUserLocation} from "@/data/constants";
import {UserRegisterHandler} from "@/services/auth";

const Register = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | undefined>("");
  const [persmission, setPermission] = useState(false);
  const setReglo = stateStore((state) => state.setReglo);
  const {setEmail} = stateStore();

  const route = useRouter();
  const {showToast} = useToast();

  const registerValidation = Yup.object().shape({
    ipAddress: Yup.string(),
    country: Yup.string(),
    city: Yup.string(),
    name: Yup.string()
      .required("Name is required")
      .min(3, "Name must be at least 3 characters")
      .max(50, "Name must not exceed 50 characters")
      .matches(/^[a-zA-Z\s]*$/, "Name must only contain alphabets and spaces."),
    email: Yup.string().email("Invalid email address").required("Email is required"),
    gender: Yup.string().required("Gender is required"),
    password: Yup.string()
      .required("Password is required")
      .min(8, "Password must be at least 8 characters")
      .matches(
        /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*#?&.])[A-Za-z\d@$!#%*?&.]{8,}$/,
        "Password must contain uppercase, lowercase, number, and special character.",
      ),
    cpassword: Yup.string()
      .required("Confirm password is required")
      .oneOf([Yup.ref("password"), ""], "Passwords must match"),
  });

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-amber-50 via-orange-50 to-yellow-50 p-4 relative overflow-hidden">
      {/* Floating Educational Elements */}
      <div className="absolute inset-0 opacity-20">
        <BookOpen className="absolute top-20 left-10 w-16 h-16 text-amber-600 animate-pulse transition-all duration-300" />
        <GraduationCap className="absolute top-40 right-20 w-12 h-12 text-slate-500 animate-bounce transition-all duration-300" />
        <Lightbulb className="absolute bottom-32 left-20 w-10 h-10 text-amber-500 animate-pulse transition-all duration-300" />
        <PenTool className="absolute bottom-20 right-10 w-14 h-14 text-slate-600 animate-bounce transition-all duration-300" />
      </div>

      <div className="w-full max-w-md relative z-10 animate-in slide-in-from-bottom-4 duration-700">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-slate-600 hover:text-slate-800 mb-8 transition-all duration-300 hover:translate-x-1"
        >
          <ChevronLeft className="w-5 h-5" />
          Back to Home
        </Link>

        <div className="bg-white rounded-2xl shadow-xl border border-amber-200/60 p-12 relative hover:shadow-2xl transition-all duration-500 group overflow-hidden flex flex-col min-h-[650px]">
          {/* Ruled lines pattern */}
          <div
            className="absolute inset-0 opacity-40"
            style={{
              backgroundImage:
                "repeating-linear-gradient(to bottom, transparent 0px, transparent 24px, rgba(0,0,0,0.12) 24px, rgba(0,0,0,0.12) 28px)",
              backgroundSize: "100% 28px",
            }}
          ></div>

          {/* Red margin */}
          <div className="absolute left-0 top-0 bottom-0 w-1 bg-red-400 opacity-60"></div>

          {/* Paper texture overlay */}
          <div className="absolute inset-0 bg-gradient-to-br from-transparent via-amber-50/10 to-orange-50/10 rounded-2xl"></div>

          <div className="flex-1 space-y-6 relative z-10">
            <div className="text-center space-y-2 mb-2">
              <div className="flex justify-center mb-4">
                <div className="bg-gradient-to-br from-amber-400 to-orange-500 p-3 rounded-full shadow-md hover:shadow-lg transition-all duration-300 hover:scale-105">
                  <GraduationCap className="w-8 h-8 text-white drop-shadow-sm" />
                </div>
              </div>
              <h1 className="text-3xl font-bold bg-gradient-to-r from-slate-800 via-amber-800 to-slate-800 bg-clip-text text-transparent animate-in fade-in slide-in-from-top-2 duration-1000">
                Create your account
              </h1>
              <p className="text-slate-600 animate-in fade-in slide-in-from-bottom-2 duration-1000 delay-200">
                Join YourPath and start learning today
              </p>
            </div>

            <Formik
              initialValues={{
                email: "",
                password: "",
                cpassword: "",
                name: "",
                gender: "",
                rememberMe: false,
                ipAddress: "",
                country: "",
                city: "",
              }}
              validationSchema={registerValidation}
              onSubmit={async (values) => {
                setLoading(true);
                setMessage("");
                try {
                  const res = await getUserLocation();
                  values.ipAddress = res.ip;
                  values.city = res.city;
                  values.country = res.country;
                  const resp = await UserRegisterHandler(values);
                  if (resp.status == 200) {
                    setEmail(values.email);
                    setMessage("Registration successful! Redirecting to OTP page...");
                    route.push("/mp/login/otp");
                  } else if (resp.status == 409) {
                    setMessage("Email already exists. Please try another one.");
                  }
                } catch (error: any) {
                  console.log(`error: ${JSON.stringify(error)}`);
                  setMessage(error.message || "An error occurred");
                } finally {
                  setLoading(false);
                }
              }}
            >
              {() => (
                <Form className="space-y-2 animate-in fade-in slide-in-from-left-4 duration-700 delay-300 mt-2 flex flex-col h-full">
                  {message && (
                    <div className="mb-4 flex items-start gap-3 p-3 bg-red-50/90 border border-red-200/70 rounded-lg backdrop-blur-sm">
                      <AlertCircle className="w-4 h-4 text-red-500 mt-0.5 flex-shrink-0 animate-pulse" />
                      <div className="text-sm text-red-700 flex-1">{message}</div>
                      <button
                        type="button"
                        onClick={() => setMessage("")}
                        className="text-red-500 hover:text-red-700 transition-colors"
                      >
                        {" "}
                        <X className="w-3 h-3" />{" "}
                      </button>
                    </div>
                  )}

                  <div className="relative group mt-4">
                    <User2Icon className="absolute left-3 top-3 w-5 h-5 text-slate-500 transition-colors duration-200 z-10" />
                    <Field
                      type="text"
                      name="name"
                      placeholder="Full name"
                      className="w-full pl-10 pr-4 border-0 bg-transparent text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-0 text-base leading-6 py-2"
                    />
                    <ErrorMessage
                      name="name"
                      component="div"
                      className="text-red-500 text-sm mt-1"
                    />
                  </div>

                  <div className="relative group mt-4">
                    <Mail className="absolute left-3 top-3 w-5 h-5 text-slate-500 transition-colors duration-200 z-10" />
                    <Field
                      type="email"
                      name="email"
                      placeholder="student@innovista.edu"
                      className="w-full pl-10 pr-4 border-0 bg-transparent text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-0 text-base leading-6 py-2"
                    />
                    <ErrorMessage
                      name="email"
                      component="div"
                      className="text-red-500 text-sm mt-1"
                    />
                  </div>

                  <div className="relative group mt-4">
                    <User2Icon className="absolute left-3 top-3 w-5 h-5 text-slate-500 transition-colors duration-200 z-10" />
                    <Field
                      as="select"
                      name="gender"
                      className="w-full pl-10 pr-8 border-0 bg-transparent text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-0 text-base leading-6 py-2 appearance-none"
                    >
                      <option value="" disabled>
                        Select a Gender
                      </option>
                      <option value="male">Male</option>
                      <option value="female">Female</option>
                    </Field>
                    <ErrorMessage
                      name="gender"
                      component="div"
                      className="text-red-500 text-sm mt-1"
                    />
                  </div>

                  <div className="relative group mt-4">
                    <Lock className="absolute left-3 top-3 w-5 h-5 text-slate-500 transition-colors duration-200 z-10" />
                    <Field
                      type={showPassword ? "text" : "password"}
                      name="password"
                      placeholder="••••"
                      className="w-full pl-10 pr-12 border-0 bg-transparent text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-0 text-base leading-6 py-2"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-3 text-slate-500 hover:text-slate-700 transition-all duration-200"
                    >
                      {showPassword ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                    </button>
                    <ErrorMessage
                      name="password"
                      component="div"
                      className="text-red-500 text-sm mt-1"
                    />
                  </div>

                  <div className="relative group mt-4">
                    <LockKeyhole className="absolute left-3 top-3 w-5 h-5 text-slate-500 transition-colors duration-200 z-10" />
                    <Field
                      type={showPassword ? "text" : "password"}
                      name="cpassword"
                      placeholder="••••"
                      className="w-full pl-10 pr-12 border-0 bg-transparent text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-0 text-base leading-6 py-2"
                    />
                    <ErrorMessage
                      name="cpassword"
                      component="div"
                      className="text-red-500 text-sm mt-1"
                    />
                  </div>

                  <div className="flex items-start gap-2 mt-3">
                    <input
                      type="checkbox"
                      id="terms"
                      checked={persmission}
                      onChange={(e) => setPermission(e.target.checked)}
                      className="mt-1 h-4 w-4 text-amber-600 border-gray-300 rounded"
                    />
                    <label htmlFor="terms" className="text-sm text-slate-600">
                      By using YourPath you agree to our{" "}
                      <Link href="/terms&Conditions" className="underline text-amber-600">
                        Terms & Conditions
                      </Link>{" "}
                      and{" "}
                      <Link href="/privacy-policy" className="underline text-amber-600">
                        Privacy Policy
                      </Link>
                    </label>
                  </div>

                  <button
                    type="submit"
                    disabled={!persmission || loading}
                    className="w-full bg-gradient-to-r from-amber-500 to-orange-500 text-white py-3 rounded-lg font-medium hover:from-amber-600 hover:to-orange-600 focus:ring-2 focus:ring-amber-400 focus:ring-offset-2 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed shadow-md mt-auto"
                  >
                    {loading ? "Registering..." : "Create Account"}
                  </button>
                </Form>
              )}
            </Formik>

            <div className="flex justify-center mt-6">
              <p className="text-center text-slate-600 animate-in fade-in slide-in-from-bottom-2 duration-700 delay-500">
                Already have an account?{" "}
                <button
                  type="button"
                  onClick={() => setReglo()}
                  className="text-amber-600 hover:text-amber-800 font-medium transition-all duration-200 hover:underline hover:scale-105 relative z-20"
                >
                  Login
                </button>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Register;
