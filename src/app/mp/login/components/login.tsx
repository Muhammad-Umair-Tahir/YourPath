

"use client";

import {useRouter} from "next/navigation";
import {Formik, Form, Field} from "formik";
import {Eye, EyeOff, Mail, Lock} from "lucide-react";
import {useState} from "react";
import {useMutation} from "@tanstack/react-query";
import stateStore from "@/store/zuStore";
import {loginUser} from "@/services/auth";
import type {LoginRequest} from "@/services/auth/interfaces";
import {useToast} from "../../components/Toast";
import Link from "next/link";
import Cookies from "js-cookie";
import React from 'react';
import AuthLayout from '@/components/AuthLayout';
import { SocialIcons } from '@/components/SocialIcons';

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
    <AuthLayout>
      <h2 className="text-2xl md:text-3xl font-bold text-gray-700 mb-6">Welcome Back</h2>

      <Formik
        initialValues={{email: "", password: "", rememberMe: false}}
        onSubmit={async (values) => {
          try {
            const response = await loginMutation.mutateAsync({email: values.email, password: values.password});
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
        {({}) => (
          <Form className="space-y-4 md:space-y-5 max-w-md">
            <div className="space-y-1.5">
              <label className="text-gray-500 text-[11px] font-bold uppercase tracking-widest ml-1">Email Address</label>
              <Field name="email" type="email" placeholder="olofurmanchuk@gmail.com" className="input-glass" required />
            </div>

            <div className="space-y-1.5">
              <label className="text-gray-500 text-[11px] font-bold uppercase tracking-widest ml-1">Password</label>
              <div className="relative">
                <Field name="password" type={showPassword ? 'text' : 'password'} placeholder="••••••••" className="input-glass pr-12" required />
                <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-3 text-gray-500">
                  {showPassword ? <Eye className="w-5 h-5" /> : <EyeOff className="w-5 h-5" />}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between py-1">
              <div className="flex items-center gap-2">
                <Field type="checkbox" id="remember" name="rememberMe" className="w-4 h-4 accent-[#5d87c3] rounded cursor-pointer" />
                <label htmlFor="remember" className="text-[11px] text-gray-500 font-medium cursor-pointer">Remember me</label>
              </div>
              <Link href="/mp/login/forgot_password" className="text-[11px] text-[#5d87c3] font-bold hover:underline">Forgot Password?</Link>
            </div>

            <button type="submit" disabled={loginMutation.isPending} className="w-full bg-gradient-to-r from-[#5d87c3] to-[#79a1da] text-white font-bold py-3 md:py-4 rounded-2xl shadow-xl uppercase text-sm tracking-widest mt-2">
              {loginMutation.isPending ? 'Signing in...' : 'Sign In'}
            </button>
          </Form>
        )}
      </Formik>

      <SocialIcons />
    </AuthLayout>
  );
};

export default Login;
