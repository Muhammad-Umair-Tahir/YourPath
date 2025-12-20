"use client";

import React from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { quickLinks } from "@/data/constants";
import SocialCard from "./Footer/SocialCard";

export default function Footer() {
  const path = usePathname();

  // Hide footer on specific pages
  if (path?.includes("mp")) return null;

  const showSocialCard = path !== "/pricing";

  return (
    // Changed: Clean light-grey background instead of orange/amber gradients
    <footer className="relative mt-20 bg-[#f8faff] px-7 pb-10 pt-16 text-slate-800">
      
      {showSocialCard && (
        <div className="absolute left-1/2 top-0 w-[60%] max-w-5xl -translate-x-1/2 -translate-y-1/2">
          <SocialCard />
        </div>
      )}

      <div className="mx-auto max-w-7xl">
        <div className="flex flex-col gap-16 md:flex-row md:justify-between">
          
          {/* Brand Column */}
          <div className="flex flex-col space-y-4">
            <Link href="/" className="inline-block transition-transform active:scale-95">
              <span className="text-5xl font-extrabold tracking-tight text-[#7aa2d6]">
                yp
              </span>
            </Link>
            <p className="max-w-xs text-sm leading-relaxed text-slate-500">
              Building the next generation of digital paths with soft-UI design and 
              powerful user experiences.
            </p>
          </div>

          {/* Links and Contact Section */}
          <div className="grid flex-1 grid-cols-2 gap-10 md:max-w-2xl">
            
            {/* Quick Links */}
            <div className="space-y-6">
              <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400">
                Quick Links
              </h3>
              <nav>
                <ul className="space-y-3">
                  {quickLinks.map((link, index) => (
                    <li key={index}>
                      <Link
                        href={link.href}
                        className="text-md font-medium text-slate-600 transition-colors hover:text-[#7aa2d6]"
                      >
                        {link.title}
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>
            </div>

            {/* Contact Section */}
            <div className="space-y-6">
              <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400">
                Support
              </h3>
              <div className="space-y-3">
                <p className="text-md font-medium text-slate-600">Have questions?</p>
                <a 
                  href="mailto:support@yourpath.one" 
                  className="inline-block text-md font-semibold text-[#7aa2d6] transition-colors hover:text-[#6a92c6]"
                >
                  support@yourpath.one
                </a>
              </div>
            </div>

          </div>
        </div>

        {/* Bottom Bar */}
        <div className="mt-16 border-t border-slate-200 pt-8">
          <div className="flex flex-col items-center justify-between gap-4 md:flex-row">
            <p className="text-sm text-slate-400">
              &copy; {new Date().getFullYear()} YourPath AI. All rights reserved.
            </p>
            <div className="flex gap-6">
              <Link href="/privacy" className="text-xs text-slate-400 hover:text-[#7aa2d6]">Privacy Policy</Link>
              <Link href="/terms" className="text-xs text-slate-400 hover:text-[#7aa2d6]">Terms of Service</Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}