// ----------------------------
// Imports
// ----------------------------
"use client";
import Link from "next/link";
import {useRouter} from "next/navigation";
import {Formik, Form, Field} from "formik";
import {Eye, EyeOff, AlertCircle, X} from "lucide-react";
import {useState} from "react";
import {useMutation} from "@tanstack/react-query";
import stateStore from "@/store/zuStore";
import {loginUser} from "@/services/auth";
import type {LoginRequest} from "@/services/auth/interfaces";
import {useToast} from "../../components/Toast";
import AuthLayout from "@/components/AuthLayout";
import {SocialIcons} from "@/components/SocialIcons";
import Cookies from "js-cookie";
// ----------------------------
// Login code starts here
// ----------------------------
const Login = () => {
  // ----------------------------
  // Setting vars
  // ----------------------------
  const [showPassword, setShowPassword] = useState(false);
  const setReglo = stateStore((state) => state.setReglo);
  const router = useRouter();
  const {showToast} = useToast();

  // ----------------------------
  // React Query mutation for login
  // ----------------------------
  const loginMutation = useMutation({
    mutationFn: (credentials: LoginRequest) => loginUser(credentials),
    onSuccess: (response) => {
      if (response.status === 200 && response.data) {
        // Handle successful login - store token and update state
        if (response.data.token) {
          const {setUser, setUserName} = stateStore.getState();
          // Store token in cookies
          Cookies.set("serviceToken", response.data.token);

          // Update user state
          if (response.data.user) {
            setUser(response.data.user);
            setUserName(response.data.user.name);
          }

          // Emit login success event for other components to listen
          window.dispatchEvent(new CustomEvent("login-success"));
        }

        showToast({
          message: "Let's Learn!",
          status: "success",
          duration: 3000,
          position: "bottom-right",
        });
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

  // ----------------------------
  // Handle specific error cases from API response
  // ----------------------------
  const handleLoginResponse = (response: any, email: string) => {
    if (response.status === 401) {
      showToast({
        message: response.message || "Incorrect email or password!",
        status: "error",
        duration: 3000,
        position: "bottom-right",
      });
    } else if (response.status === 403) {
      // Email not verified - store email for OTP verification
      const {setEmail} = stateStore.getState();
      setEmail(email);

      showToast({
        message: response.message || "Please verify your email!",
        status: "error",
        duration: 3000,
        position: "bottom-right",
      });
      router.push("/mp/login/otp");
    } else {
      showToast({
        message: response.message || "Login failed",
        status: "error",
        duration: 3000,
        position: "bottom-right",
      });
    }
  };
  return (
    <AuthLayout>
      <h2 className="text-2xl md:text-3xl font-bold text-gray-700 mb-6">Welcome Back</h2>
      
      <Formik
        initialValues={{email: "", password: "", rememberMe: false}}
        onSubmit={async (values) => {
          try {
            const response = await loginMutation.mutateAsync({
              email: values.email,
              password: values.password,
            });

            // Handle non-success status codes that don't throw errors
            if (response.status !== 200) {
              handleLoginResponse(response, values.email);
            }
          } catch (error) {
            // Error handling is done in the mutation's onError callback
            console.error("Form submission error:", error);
          }
        }}
      >
        {() => (
          <Form className="space-y-4 md:space-y-5 max-w-md">
            {/* Error Message */}
            {loginMutation.isError && (
              <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg flex items-start gap-3 shadow-sm">
                <AlertCircle className="h-5 w-5 text-red-500 mt-0.5 flex-shrink-0" />
                <div className="flex-1">
                  <p className="text-sm text-red-700 font-medium">
                    {loginMutation.error?.message || "Login failed. Please try again."}
                  </p>
                </div>
                <button
                  onClick={() => loginMutation.reset()}
                  className="text-red-400 hover:text-red-600 transition-colors"
                  aria-label="Dismiss error"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            )}

            <div className="space-y-1.5">
              <label className="text-gray-500 text-[11px] font-bold uppercase tracking-widest ml-1">Email Address</label>
              <Field
                type="email"
                name="email"
                placeholder="help@yourpath.one"
                className="input-glass"
                required
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-gray-500 text-[11px] font-bold uppercase tracking-widest ml-1">Password</label>
              <div className="relative">
                <Field
                  type={showPassword ? "text" : "password"}
                  name="password"
                  placeholder="••••••••"
                  className="input-glass"
                  required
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
            </div>

            <div className="flex items-center justify-between py-1">
              <div className="flex items-center gap-2">
                <Field 
                  type="checkbox" 
                  name="rememberMe"
                  id="remember" 
                  className="w-4 h-4 accent-[#5d87c3] rounded cursor-pointer" 
                />
                <label htmlFor="remember" className="text-[11px] text-gray-500 font-medium cursor-pointer">Remember me</label>
              </div>
              <Link href="/mp/login/forgot_password" className="text-[11px] text-[#5d87c3] font-bold hover:underline">Forgot Password?</Link>
            </div>

            <button 
              type="submit"
              disabled={loginMutation.isPending}
              className={`w-full bg-gradient-to-r from-[#5d87c3] to-[#79a1da] text-white font-bold py-3 md:py-4 rounded-2xl shadow-xl uppercase text-sm tracking-widest mt-2 transition-all duration-300 ${
                loginMutation.isPending ? "opacity-50 cursor-not-allowed" : "hover:shadow-2xl hover:scale-[1.02]"
              }`}
            >
              {loginMutation.isPending ? "Signing In..." : "Sign In"}
            </button>
          </Form>
        )}
      </Formik>

      <SocialIcons />
    </AuthLayout>
  );
};

export default Login;
