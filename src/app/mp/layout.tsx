// ----------------------
// Imports
// ----------------------
import "./mp.css";
import "katex/dist/katex.min.css";
import { Poppins } from "next/font/google";
import Navbar from "./components/global/Navbar";
import { ToastProvider } from "./components/Toast";
import { QueryProvider } from "@/lib/queryClient";
const poppins = Poppins({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"], // Choose weights
  variable: "--font-poppins",
});

// ----------------------
// MP code starts here
// ----------------------
export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <QueryProvider>
      <ToastProvider>
        <div className="">
          <Navbar />
          <main className={`flex-1 relative `}>{children}</main>
        </div>
      </ToastProvider>
    </QueryProvider>
  );
}
