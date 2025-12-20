"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import MobileNavbar from "./MobileDrawer";
import { NavItems } from "@/data/constants";
import Image from "next/image";
import Button from "./Button/button";

export default function Navbar() {
  const path = usePathname();

  if (path.includes("mp")) return null;

  return (
    /* Updated Container: Added a subtle border and floating effect to match the login card */
    <nav className="sticky top-0 left-0 right-0 z-50 w-full transition-all duration-300">
      <div className="mx-auto mt-4 w-[95%] max-w-7xl backdrop-blur-xl bg-white/70 border border-white/40 shadow-sm rounded-[2rem] md:px-10 px-6 py-3 md:py-4">
        <div className="flex justify-between items-center">
          
          {/* Logo Section: Changed from orange gradient to theme's Periwinkle Blue */}
          <Link href="/" className="hover:opacity-80 transition-opacity">
            <div className="flex items-center">
              <span className="text-3xl font-extrabold text-[#7aa2d6] tracking-tight">
                yp
              </span>
            </div>
          </Link>

          {/* Desktop Navigation: Used Deep Slate color for text and soft blue for hover */}
          <div className="hidden md:flex items-center gap-6">
            {NavItems.map((item) => (
              <Link 
                href={item.href} 
                className="group relative py-2" 
                key={item.label}
              >
                <div className="text-[#3d4756] font-semibold text-sm transition-colors group-hover:text-[#7aa2d6]">
                  {item.label}
                </div>
                {/* Subtle active/hover indicator */}
                <div className="absolute bottom-0 left-0 w-0 h-0.5 bg-[#7aa2d6] transition-all duration-300 group-hover:w-full" />
              </Link>
            ))}
          </div>

          {/* Action Section: Styled the "Try MyPath" area to be clean and premium */}
          <div className="hidden md:flex items-center">
  <Button 
    title={"Get Started"} 
    place={"Navbar"} 
    /* The specific theme styles */
    className="bg-[#7aa2d6] text-white rounded-2xl px-8 py-2.5 font-bold shadow-lg shadow-blue-100 transition-all hover:bg-[#6a92c6] active:scale-95"
  />
</div>

          {/* Mobile Navigation */}
          <div className="md:hidden">
            <MobileNavbar />
          </div>
        </div>
      </div>
    </nav>
  );
}