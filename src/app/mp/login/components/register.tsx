"use client";

import {useToast} from "../../components/Toast";
import {useRouter} from "next/navigation";
import React, {useState} from 'react';
import AuthLayout from '@/components/AuthLayout';
import { Calendar, Eye, EyeOff } from 'lucide-react';
import { SocialIcons } from '@/components/SocialIcons';
import {Formik, Form, Field, ErrorMessage} from 'formik';
import * as Yup from 'yup';
import stateStore from '@/store/zuStore';
import Link from 'next/link';
import {getUserLocation} from '@/data/constants';
import {UserRegisterHandler} from '@/services/auth';

export default function SignUp() {
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | undefined>("");
  const [permission, setPermission] = useState(false);
  const setReglo = stateStore((state) => state.setReglo);
  const {setEmail} = stateStore();
  const route = useRouter();
  const {showToast} = useToast();

  const registerValidation = Yup.object().shape({
    ipAddress: Yup.string(),
    country: Yup.string(),
    city: Yup.string(),
    deviceInfo: Yup.string(),
    name: Yup.string()
      .required("Name is required")
      .min(3, "Name must be at least 3 characters")
      .max(50, "Name must not exceed 50 characters")
      .matches(/^[a-zA-Z\s]*$/, "Name must only contain alphabets and spaces."),
    lastName: Yup.string()
      .required("Last name is required")
      .min(2, "Last name must be at least 2 characters")
      .max(50, "Last name must not exceed 50 characters")
      .matches(/^[a-zA-Z\s]*$/, "Last name must only contain alphabets and spaces."),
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
          lastName: "",
          gender: "",
          rememberMe: false,
          ipAddress: "",
          country: "",
          city: "",
          deviceInfo: "",
        }}
        validationSchema={registerValidation}
        onSubmit={async (values) => {
          setLoading(true);
          setMessage("");
          try {
            // Get location info
            const res = await getUserLocation();
            values.ipAddress = res.ip;
            values.city = res.city;
            values.country = res.country;
            
            // Get device info
            values.deviceInfo = navigator.userAgent;
            
            const resp = await UserRegisterHandler(values);
            if (resp.status == 200) {
              // Store token in localStorage if provided
              if (resp.data?.token) {
                localStorage.setItem('token', resp.data.token);
              }
              
              setEmail(values.email);
              showToast?.({ message: 'Registration successful', status: 'success' })
              route.push("/mp/login/otp");
            } else if (resp.status == 409) {
              setMessage("Email already exists. Please try another one.");
            } else {
              setMessage(resp.message || "Registration failed");
            }
          } catch (error: any) {
            console.error(error);
            setMessage(error.message || "An error occurred");
          } finally {
            setLoading(false);
          }
        }}
      >
        {() => (
          <Form className="space-y-4 md:space-y-5 max-w-md">
            {message && (
              <div className="mb-4 flex items-start gap-3 p-3 bg-red-50/90 border border-red-200/70 rounded-lg">
                <div className="text-sm text-red-700 flex-1">{message}</div>
                <button type="button" onClick={() => setMessage("")} className="text-red-500">✕</button>
              </div>
            )}

            <div className="space-y-1.5">
              <label className="text-gray-500 text-[11px] font-bold uppercase tracking-widest ml-1">First Name</label>
              <Field name="name" type="text" placeholder="Olga" className="input-glass" />
              <ErrorMessage name="name" component="div" className="text-red-500 text-sm mt-1" />
            </div>

            <div className="space-y-1.5">
              <label className="text-gray-500 text-[11px] font-bold uppercase tracking-widest ml-1">Last Name</label>
              <Field name="lastName" type="text" placeholder="Furmanchuk" className="input-glass" />
              <ErrorMessage name="lastName" component="div" className="text-red-500 text-sm mt-1" />
            </div>

            <div className="space-y-1.5">
              <label className="text-gray-500 text-[11px] font-bold uppercase tracking-widest ml-1">Email Address</label>
              <Field name="email" type="email" placeholder="olofurmanchuk@gmail.com" className="input-glass" />
              <ErrorMessage name="email" component="div" className="text-red-500 text-sm mt-1" />
            </div>

            <div className="space-y-1.5">
              <label className="text-gray-500 text-[11px] font-bold uppercase tracking-widest ml-1">Date of Birth</label>
              <div className="relative group">
                <input name="dob" type="date" className="input-glass appearance-none cursor-pointer block" style={{ colorScheme: 'light' }} />
                <Calendar className="absolute right-6 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5 pointer-events-none group-focus-within:text-[#5d87c3]" />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-gray-500 text-[11px] font-bold uppercase tracking-widest ml-1">Gender</label>
              <Field as="select" name="gender" className="input-glass">
                <option value="" disabled>Select a Gender</option>
                <option value="male">Male</option>
                <option value="female">Female</option>
              </Field>
              <ErrorMessage name="gender" component="div" className="text-red-500 text-sm mt-1" />
            </div>

            <div className="space-y-1.5 relative">
              <label className="text-gray-500 text-[11px] font-bold uppercase tracking-widest ml-1">Password</label>
              <div className="relative">
                <Field name="password" type={showPassword ? 'text' : 'password'} placeholder="••••••••" className="input-glass pr-12" />
                <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-3 text-gray-500">
                  {showPassword ? <Eye className="w-5 h-5" /> : <EyeOff className="w-5 h-5" />}
                </button>
              </div>
              <ErrorMessage name="password" component="div" className="text-red-500 text-sm mt-1" />
            </div>

            <div className="space-y-1.5">
              <label className="text-gray-500 text-[11px] font-bold uppercase tracking-widest ml-1">Confirm Password</label>
              <Field name="cpassword" type={showPassword ? 'text' : 'password'} placeholder="••••••••" className="input-glass" />
              <ErrorMessage name="cpassword" component="div" className="text-red-500 text-sm mt-1" />
            </div>

            <div className="flex items-center gap-2 mt-3">
              <Field type="checkbox" id="terms" name="terms" className="mt-1 h-4 w-4 text-amber-600 border-gray-300 rounded" onClick={() => setPermission(!permission)} />
              <label htmlFor="terms" className="text-sm text-slate-600">By using YourPath you agree to our <Link href="/terms&Conditions" className="underline text-amber-600">Terms & Conditions</Link> and <Link href="/privacy-policy" className="underline text-amber-600">Privacy Policy</Link></label>
            </div>

            <button type="submit" disabled={!permission || loading} className="w-full bg-gradient-to-r from-[#5d87c3] to-[#79a1da] text-white font-bold py-3 md:py-4 rounded-2xl shadow-xl uppercase text-sm tracking-widest mt-2">
              {loading ? 'Registering...' : 'Create Account'}
            </button>

            <div className="flex justify-center mt-6">
              <p className="text-center text-slate-600">Already have an account? <button type="button" onClick={() => setReglo()} className="text-amber-600 font-medium hover:underline">Login</button></p>
            </div>
          </Form>
        )}
      </Formik>

      <div className="mt-6">
        <SocialIcons />
      </div>
    </AuthLayout>
  );
}
