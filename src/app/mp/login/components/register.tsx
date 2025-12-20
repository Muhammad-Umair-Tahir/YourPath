"use client";
// -------------------------------
// Imports
// -------------------------------
import {useToast} from "../../components/Toast";
import {useRouter} from "next/navigation";
import {useState} from "react";
import {Formik, Form, Field, ErrorMessage} from "formik";
import {Eye, EyeOff, AlertCircle, X} from "lucide-react";
import stateStore from "@/store/zuStore";
import {UserRegisterHandler} from "../../mpHandler/regloHandler";
import * as Yup from "yup";
import Link from "next/link";
import {getUserLocation} from "@/data/constants";
import AuthLayout from "@/components/AuthLayout";
import {SocialIcons} from "@/components/SocialIcons";

// -------------------------------
// Register code starts here
// -------------------------------
const Register = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | undefined>("");
  const [persmission, setPermission] = useState(false);
  const setReglo = stateStore((state) => state.setReglo);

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
    <AuthLayout>
      <h2 className="text-2xl md:text-3xl font-bold text-gray-700 mb-6">Create Account</h2>
      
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
          setMessage(""); // Clear any existing errors
          try {
            const res = await getUserLocation();

            values.ipAddress = res.ip;
            values.city = res.city;
            values.country = res.country;

            const resp = await UserRegisterHandler(values);

            if (resp.status == 200) {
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
        {({errors, touched}) => (
          <Form className="space-y-4 md:space-y-5 max-w-md">
            {/* Error Display */}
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

            <div className="space-y-1.5">
              <label className="text-gray-500 text-[11px] font-bold uppercase tracking-widest ml-1">Full Name</label>
              <Field
                type="text"
                name="name"
                placeholder="Your full name here"
                className={`input-glass ${errors.name && touched.name ? 'border-red-500' : ''}`}
              />
              <ErrorMessage name="name" component="div" className="text-red-500 text-xs mt-1 ml-1" />
            </div>

            <div className="space-y-1.5">
              <label className="text-gray-500 text-[11px] font-bold uppercase tracking-widest ml-1">Email Address</label>
              <Field
                type="email"
                name="email"
                placeholder="help@yourpath.one"
                className={`input-glass ${errors.email && touched.email ? 'border-red-500' : ''}`}
              />
              <ErrorMessage name="email" component="div" className="text-red-500 text-xs mt-1 ml-1" />
            </div>

            <div className="space-y-1.5">
              <label className="text-gray-500 text-[11px] font-bold uppercase tracking-widest ml-1">Gender</label>
              <Field 
                as="select" 
                name="gender" 
                className={`input-glass ${errors.gender && touched.gender ? 'border-red-500' : ''}`}
              >
                <option value="" disabled>Select a Gender</option>
                <option value="male">Male</option>
                <option value="female">Female</option>
              </Field>
              <ErrorMessage name="gender" component="div" className="text-red-500 text-xs mt-1 ml-1" />
            </div>

            <div className="space-y-1.5">
              <label className="text-gray-500 text-[11px] font-bold uppercase tracking-widest ml-1">Password</label>
              <div className="relative">
                <Field
                  type={showPassword ? "text" : "password"}
                  name="password"
                  placeholder="••••••••"
                  className={`input-glass ${errors.password && touched.password ? 'border-red-500' : ''}`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-6 top-1/2 -translate-y-1/2 text-gray-400 hover:text-[#5d87c3] transition-colors"
                >
                  {showPassword ? (
                    <Eye className="h-5 w-5" />
                  ) : (
                    <EyeOff className="h-5 w-5" />
                  )}
                </button>
              </div>
              <ErrorMessage name="password" component="div" className="text-red-500 text-xs mt-1 ml-1" />
            </div>

            <div className="space-y-1.5">
              <label className="text-gray-500 text-[11px] font-bold uppercase tracking-widest ml-1">Confirm Password</label>
              <div className="relative">
                <Field
                  type={showPassword ? "text" : "password"}
                  name="cpassword"
                  placeholder="••••••••"
                  className={`input-glass ${errors.cpassword && touched.cpassword ? 'border-red-500' : ''}`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-6 top-1/2 -translate-y-1/2 text-gray-400 hover:text-[#5d87c3] transition-colors"
                >
                  {showPassword ? (
                    <Eye className="h-5 w-5" />
                  ) : (
                    <EyeOff className="h-5 w-5" />
                  )}
                </button>
              </div>
              <ErrorMessage name="cpassword" component="div" className="text-red-500 text-xs mt-1 ml-1" />
            </div>

            {/* Terms & Conditions */}
            <div className="flex items-start gap-2 py-1">
              <input
                type="checkbox"
                id="terms"
                checked={persmission}
                onChange={(e) => setPermission(e.target.checked)}
                className="mt-1 h-4 w-4 accent-[#5d87c3] rounded cursor-pointer"
              />
              <label htmlFor="terms" className="text-[11px] text-gray-500 cursor-pointer">
                By using YourPath you agree to our{" "}
                <Link href="/terms&Conditions" className="text-[#5d87c3] font-bold hover:underline">
                  Terms & Conditions
                </Link>{" "}
                and{" "}
                <Link href="/privacy-policy" className="text-[#5d87c3] font-bold hover:underline">
                  Privacy Policy
                </Link>
              </label>
            </div>

            <button
              type="submit"
              disabled={!persmission || loading}
              className={`w-full bg-gradient-to-r from-[#5d87c3] to-[#79a1da] text-white font-bold py-3 md:py-4 rounded-2xl shadow-xl uppercase text-sm tracking-widest mt-2 transition-all duration-300 ${
                (!persmission || loading) ? "opacity-50 cursor-not-allowed" : "hover:shadow-2xl hover:scale-[1.02]"
              }`}
            >
              {loading ? "Creating Account..." : "Create Account"}
            </button>
          </Form>
        )}
      </Formik>

      <SocialIcons />
    </AuthLayout>
  );
};

export default Register;
