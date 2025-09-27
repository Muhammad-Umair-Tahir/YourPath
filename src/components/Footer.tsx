"use client";

import {usePathname} from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import {quickLinks} from "@/data/constants";
import SocialCard from "./Footer/SocialCard";
import logo from "@/assets/images/Logo/logoWhite.svg";

export default function Footer() {
  const path = usePathname();

  if (path.includes("mp")) return null;

  const showSocialCard = path !== "/pricing";

  return (
    <footer className="bg-gradient-to-t from-amber-200 via-orange-100 to-yellow-50 md:mx-7 mt-[5rem] text-slate-800 md:mb-5 mb-0">
      {showSocialCard && (
        <div className="relative bottom-20">
          <SocialCard />
        </div>
      )}
      <div className="mx-0 px-7">
        <div className="flex md:flex-row flex-col gap-20">
          <div className="flex items-start justify-start w-auto flex-shrink-0">
            <span className="text-6xl md:text-7xl font-bold bg-gradient-to-r from-amber-600 to-orange-600 bg-clip-text text-transparent leading-none whitespace-nowrap">yp</span>
          </div>
          <div className="flex flex-col flex-1">
            <div className="flex flex-row items-start md:justify-start justify-between md:pb-0 pb-7 w-full h-full">
              <div className="space-y-4">
                <h3 className="text-xl font-medium">Quick Links</h3>
                <nav>
                  <ul className="space-y-2">
                    {quickLinks.map((link, index) => (
                      <li key={index}>
                        <Link
                          href={link.href}
                          className="text-md font-light text-slate-700 hover:underline hover:text-amber-800"
                        >
                          {link.title}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </nav>
              </div>
              <div className="space-y-4 lg:mx-auto">
                <h3 className="text-xl font-medium">Contact Us</h3>
                <p className="text-md text-slate-700 font-light">Issues? Email us at:</p>
                <a href="mailto:info2mypath@gmail.com" className="text-md text-amber-700 hover:text-amber-800">
                  support@yourpath.one
                </a>
              </div>
            </div>
            <div className="mt-2 pt-6 pb-3 border-t border-slate-400 w-full text-start text-sm text-slate-600 font-light">
              &copy; {new Date().getFullYear()} YourPath AI. All rights reserved.
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
