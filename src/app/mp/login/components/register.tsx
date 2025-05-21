"use client";
// -------------------------------
// Imports
// -------------------------------
import toast from "react-hot-toast";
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
  ChevronDown,
} from "lucide-react";
import stateStore from "@/store/zuStore";
import {UserRegisterHandler} from "../../mpHandler/regloHandler";
// import GoogleAuth from "../../components/global/GoogleAuth";
import * as Yup from "yup";
import Link from "next/link";
import Image from "next/image";
import axios from "axios";

// -------------------------------
// Register code starts here
// -------------------------------
const Register = () => {
  // -------------------------------
  // Setting var
  // -------------------------------
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(false);
  const [message, setMessage] = useState<string | undefined>("");
  const [persmission, setPermission] = useState<boolean>(false);
  const setReglo = stateStore((state) => state.setReglo);

  const route = useRouter();
  // -------------------------------
  // Validation for user registeration form fields
  // -------------------------------
  const registerValidation = Yup.object().shape({
    ipAddress: Yup.string(),
    country: Yup.string(),
    city: Yup.string(),
    name: Yup.string()
      .required("Name is required")
      .min(3, "Name must be at least 3 characters")
      .max(50, "Name must not exceed 50 characters")
      .matches(
        /^[a-zA-Z\s]*$/,
        "Name must only contain alphabets and spaces. Special characters are not allowed.",
      ),
    email: Yup.string().email("Invalid email address").required("Email is required"),
    gender: Yup.string().required("Gender is required"),
    password: Yup.string()
      .required("Password is required")
      .min(8, "Password must be at least 8 characters")
      .matches(
        /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*#?&.])[A-Za-z\d@$!#%*?&.]{8,}$/,
        "Password must contain at least one uppercase letter, one lowercase letter, one number, and one special character. \nAllowed special characters: @, $, !, %, *, #, ?, &, .",
      ),
    cpassword: Yup.string()
      .required("Confirm password is required")
      .oneOf([Yup.ref("password"), ""], "Password & Confirm Password must match"),
  });

  return (
    <div className="flex gap-10 lg:gap-2 mx-2 lg:mx-0 h-screen items-center">
      <div className="img hidden lg:flex">
        <div className="box w-[51vw] h-screen bg-gradient-to-b from-dark-logo-primary-gradient to-dark-logo-primary">
          <Image
            src={"/assets/images/auth/register.jpg"}
            alt="login"
            width={1500}
            height={1500}
            className="w-full h-full"
          />
        </div>
      </div>
      <div className="register-form mx-auto lg:mx-5">
        <div className="details my-4">
          <Link
            href={"/"}
            className="my-2 text-dark-logo-primary flex items-center hover:underline"
          >
            <ChevronLeft /> &nbsp;Go to Home
          </Link>
          <h1 className="text-3xl font-bold text-dark-logo-primary">Create an Account</h1>
          <p className="text-sm text-dark-custom-dark-blue dark:text-light-light-white">
            Glad to have you on board. Please register to start your learning path!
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
            try {
              const res = await axios.get("https://ipinfo.io/json?token=5755adbf32fc7b");

              values.ipAddress = res.data.ip;
              values.city = res.data.city;
              values.country = res.data.country;
              const resp = await UserRegisterHandler(values);

              if (resp.status === 200) {
                toast.success("Let's Learn!", {
                  duration: 3000,
                  position: "top-center",
                });
                route.push("/mp/login/otp");
              } else if (resp.status === 401) {
                setMessage(resp?.message);
                setLoading(false);
              } else if (resp.status === 403) {
                toast.error(resp.message ?? "An error occurred", {
                  duration: 3000,
                  position: "top-center",
                });
                setLoading(false);
                route.push("/mp/login/otp");
              }
            } catch (error: any) {
              setMessage(error);
            }
          }}
        >
          {({errors, touched}) => (
            <Form className="space-y-4 reglo-form lg:my-10">
              <div className="relative">
                <Field
                  type="name"
                  name="name"
                  placeholder="Your full name here"
                  className="reglo-input-field"
                  required
                />
                <User2Icon className="absolute left-3 top-2.5 h-5 w-5 text-dark-custom-blue dark:text-light-light-white" />
              </div>
              <div className="relative">
                <Field
                  type="email"
                  name="email"
                  placeholder="info@mypath.one"
                  className="reglo-input-field"
                  required
                />
                <Mail className="absolute left-3 top-2.5 h-5 w-5 text-dark-custom-blue dark:text-light-light-white" />
              </div>

              {/* Gender Field */}
              <div className="space-y-2">
                <div className="relative">
                  <Field
                    as="select"
                    id="gender"
                    name="gender"
                    className={`w-full p-3 pr-10 rounded-lg border appearance-none ${
                      errors.gender && touched.gender
                        ? "border-rose-500 text-rose-500 dark:text-rose-400 focus:ring-rose-500 focus:border-rose-500"
                        : "border-gray-300 dark:border-gray-600 text-gray-900 dark:text-light-light-white focus:ring-blue-500 focus:border-blue-500"
                    } bg-transparent placeholder-gray-400 dark:placeholder-gray-500 focus:outline-none focus:ring-2 transition-all duration-200`}
                  >
                    <option disabled={true} value="" className="text-gray-500">
                      Select Gender
                    </option>
                    <option value="male" className="text-gray-900">
                      Male
                    </option>
                    <option value="female" className="text-gray-900">
                      Female
                    </option>
                  </Field>

                  {/* Custom dropdown icon */}
                  <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
                    <ChevronDown
                      className={`h-5 w-5 ${errors.gender && touched.gender ? "text-rose-500 dark:text-rose-400" : "text-gray-500 dark:text-gray-400"}`}
                    />
                  </div>
                  <div className="px-2"></div>
                  {errors.gender && touched.gender && (
                    <div className="absolute inset-y-0 right-0 flex items-center pr-7 pointer-events-none">
                      <svg
                        className="h-5 w-5 text-rose-500"
                        xmlns="http://www.w3.org/2000/svg"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <circle cx="12" cy="12" r="10"></circle>
                        <line x1="12" y1="8" x2="12" y2="12"></line>
                        <line x1="12" y1="16" x2="12.01" y2="16"></line>
                      </svg>
                    </div>
                  )}
                </div>
                <ErrorMessage name="gender" component="p" className="mt-1 text-sm text-rose-500" />
              </div>
              <div className="relative">
                <Field
                  type={showPassword ? "text" : "password"}
                  name="password"
                  placeholder="••••"
                  className="reglo-input-field"
                  required
                />
                <Lock className="absolute left-3 top-2.5 h-5 w-5 text-dark-custom-blue dark:text-light-light-white" />
                <ErrorMessage
                  name="password"
                  component="div"
                  className="text-red-500 text-sm mt-1"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-2.5 text-gray-400"
                >
                  {showPassword ? (
                    <Eye className="h-5 w-5 text-dark-custom-blue dark:text-light-light-white" />
                  ) : (
                    <EyeOff className="h-5 w-5 text-dark-custom-blue dark:text-light-light-white" />
                  )}
                </button>
              </div>
              <div className="relative">
                <Field
                  type={showPassword ? "text" : "password"}
                  name="cpassword"
                  placeholder="••••"
                  className="reglo-input-field"
                  required
                />
                <LockKeyhole className="absolute left-3 top-2.5 h-5 w-5 text-dark-custom-blue dark:text-light-light-white" />
                <ErrorMessage
                  name="cpassword"
                  component="div"
                  className="text-red-500 text-sm mt-1"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-2.5 text-gray-400"
                >
                  {showPassword ? (
                    <Eye className="h-5 w-5 text-dark-custom-blue dark:text-light-light-white" />
                  ) : (
                    <EyeOff className="h-5 w-5 text-dark-custom-blue dark:text-light-light-white" />
                  )}
                </button>
              </div>
              <div className="flex items-start gap-2">
                <input
                  type="checkbox"
                  id="terms"
                  checked={persmission}
                  onChange={(e) => setPermission(e.target.checked)}
                  className="mt-1 h-4 w-4 text-dark-logo-primary focus:ring-dark-logo-primary cursor-pointer border-gray-300 rounded"
                />
                <label
                  htmlFor="terms"
                  className="text-sm text-gray-700 dark:text-light-light-white"
                >
                  By using MyPath you agree to our{" "}
                  <Link href={"#"} className="underline text-dark-logo-primary">
                    Terms & Conditions
                  </Link>{" "}
                  and{" "}
                  <Link href={"#"} className="underline text-dark-logo-primary">
                    Privacy Policy
                  </Link>
                </label>
              </div>

              <button
                type="submit"
                disabled={!persmission || loading}
                className={`w-full bg-blue-600 text-white py-2 rounded-md transition duration-300 ${loading && "bg-gray-500"}`}
              >
                {loading ? "Registering..." : "Register"}
              </button>
            </Form>
          )}
        </Formik>

        {/* <GoogleAuth title={"Sign in"} /> */}

        {message && (
          <div className="bg-red-500 text-white text-center my-5 p-2">
            <p>{message}</p>
          </div>
        )}

        <p className="mt-4 text-center text-sm text-dark-custom-dark-blue dark:text-light-light-white">
          Already have an account?{" "}
          <button
            onClick={setReglo}
            className="text-dark-custom-dark-blue font-semibold hover:underline dark:text-light-light-white"
          >
            Login
          </button>
        </p>
      </div>
    </div>
  );
};

export default Register;
