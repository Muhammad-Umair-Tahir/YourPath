"use client";
import React from 'react';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import Image from 'next/image';
import characterImg from '@/assets/images/character.png';
import stateStore from '@/store/zuStore';

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const inMpLogin = pathname?.startsWith('/mp/login');
  const reglo = stateStore((s) => s.reglo);
  const setReglo = stateStore((s) => s.setReglo);

  // If we're inside /mp/login the Reglo component controls which view shows (registro state).
  // `reglo === true` shows Login, so `isSignUp` should be the inverse when in that flow.
  const isSignUp = inMpLogin ? !reglo : pathname === '/signup';

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-[#dee4f4] relative overflow-hidden font-sans p-4 md:p-8">
      {/* BACKGROUND ELEMENTS */}
      <div className="absolute top-[5%] right-[10%] w-32 h-32 md:w-48 md:h-48 border-[10px] md:border-[15px] border-[#a1e3c9]/40 rounded-xl rotate-[35deg] blur-[2px]" />
      <div className="absolute bottom-[-5%] right-[5%] w-48 h-48 md:w-64 md:h-64 border-[20px] md:border-[35px] border-[#c0c7ff]/40 rounded-full blur-[2px]" />
      <div className="absolute bottom-[10%] left-[2%] w-24 h-24 md:w-32 md:h-32 bg-[#70e0af]/30 rounded-3xl rotate-[25deg] blur-[1px]" />

      <main className="relative z-10 w-full max-w-5xl">
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-white/25 backdrop-blur-[40px] border border-white/50 rounded-[32px] md:rounded-[48px] shadow-[0_32px_64px_rgba(0,0,0,0.08)] flex flex-col md:flex-row items-stretch overflow-hidden min-h-[600px] md:min-h-[720px]"
        >
          {/* LEFT SIDE: CONTENT */}
          <div className="flex-1 p-6 sm:p-10 lg:p-16 flex flex-col justify-center z-20 bg-white/10">
            {/* LINKED TOGGLE SWITCH */}
            <div className="bg-white/40 w-fit rounded-full p-1 flex mb-8 md:mb-10 shadow-inner border border-white/30 self-center md:self-start">
              {inMpLogin ? (
                <>
                  <button onClick={() => setReglo()} className={`px-6 md:px-8 py-2 md:py-2.5 rounded-full text-sm font-bold transition-all duration-300 ${!isSignUp ? 'bg-[#5d87c3] text-white shadow-lg' : 'text-gray-400 hover:text-gray-600'}`}>
                    Sign in
                  </button>
                  <button onClick={() => setReglo()} className={`px-6 md:px-8 py-2 md:py-2.5 rounded-full text-sm font-bold transition-all duration-300 ${isSignUp ? 'bg-[#5d87c3] text-white shadow-lg' : 'text-gray-400 hover:text-gray-600'}`}>
                    Sign up
                  </button>
                </>
              ) : (
                <>
                  <Link href="/login">
                    <button className={`px-6 md:px-8 py-2 md:py-2.5 rounded-full text-sm font-bold transition-all duration-300 ${!isSignUp ? 'bg-[#5d87c3] text-white shadow-lg' : 'text-gray-400 hover:text-gray-600'}`}>
                      Sign in
                    </button>
                  </Link>
                  <Link href="/signup">
                    <button className={`px-6 md:px-8 py-2 md:py-2.5 rounded-full text-sm font-bold transition-all duration-300 ${isSignUp ? 'bg-[#5d87c3] text-white shadow-lg' : 'text-gray-400 hover:text-gray-600'}`}>
                      Sign up
                    </button>
                  </Link>
                </>
              )}
            </div>

            {children}
          </div>

          {/* RIGHT SIDE: ILLUSTRATION */}
          <div className="hidden md:flex flex-1 items-center justify-center relative p-8 lg:p-12 bg-white/5 border-l border-white/20">
             <motion.div animate={{ y: [0, -15, 0] }} transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }} className="relative z-10 w-full flex items-center justify-center">
                <Image src={characterImg} alt="Auth Illustration" width={720} height={720} className="w-[90%] lg:w-[105%] object-contain drop-shadow-[0_25px_45px_rgba(0,0,0,0.12)] z-20" priority />
                <div className="absolute top-10 right-4 w-12 h-12 bg-pink-400/20 rounded-xl rotate-12 blur-[1px] z-10" />
                <div className="absolute bottom-10 left-4 w-10 h-10 border-4 border-yellow-400/20 rounded-full z-10" />
             </motion.div>
          </div>
        </motion.div>
      </main>
    </div>
  );
}