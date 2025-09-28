import "./mp.css";
import "katex/dist/katex.min.css";
import AppSidebar from "./components/global/AppSidebar";
import {ToastProvider} from "./components/Toast";
import {QueryProvider} from "@/lib/queryClient";
import Cookies from "js-cookie";
import {CVIProvider} from "@/components/cvi/components/cvi-provider";

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const locale = Cookies.get("locale") || "en";
  return (
    <QueryProvider>
      <CVIProvider>
        <ToastProvider>
          <div className={`flex min-h-screen md:flex-row flex-col`}>
            {locale === "en" && <AppSidebar />}
            <main className="flex-1 relative lg:overflow-y-auto lg:h-screen">{children}</main>
            {locale !== "en" && <AppSidebar />}
          </div>
        </ToastProvider>
      </CVIProvider>
    </QueryProvider>
  );
}
