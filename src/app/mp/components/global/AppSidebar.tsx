"use client";

import {useCallback, useEffect, useMemo, useState} from "react";
import Image from "next/image";
import {Menu, Plus, Search, PanelLeft, History as HistoryIcon, VenetianMask} from "lucide-react";
import {motion, AnimatePresence} from "framer-motion";
import ProfileDropdown from "../../components/Profile/ProfileDropdown";
import stateStore from "@/store/zuStore";
import {useChatbotStore} from "../../store/chatbotStore";
import ChatHistoryModal from "../../components/Modal/ChatHistoryModal";
import {usePathname, useRouter, useSearchParams} from "next/navigation";
import {getChats, type ChatListItem, handleNewChat} from "@/services/llmChat";
import {useQuery} from "@tanstack/react-query";
import {useTranslations} from "next-intl";
import Cookies from "js-cookie";
import Link from "next/link";

type AppSidebarProps = {
  onNewChat?: () => void;
  onSearch?: () => void;
  className?: string;
};

const AppSidebar = ({onNewChat, onSearch, className}: AppSidebarProps) => {
  const pathname = usePathname();
  const hideSidebar =
    pathname?.startsWith("/mp/login") ||
    pathname?.startsWith("/mp/register") ||
    pathname === "/mp/profile" ||
    pathname === "/mp/settings";
  const {user, userName, isCollapsed, setIsCollapsed} = stateStore();
  const router = useRouter();
  const searchParams = useSearchParams();
  const activeChatParam = searchParams?.get("chat");
  const setSessionID = useChatbotStore((s) => s.setSessionID);
  const setNewChat = useChatbotStore((s) => s.setNewChat);
  const setMessages = useChatbotStore((s) => s.setMessages);
  const setMode = useChatbotStore((s) => s.setMode);
  const [showChatHistory, setShowChatHistory] = useState(false);
  // Dropdown open for user profile
  const [open, setOpen] = useState(false);
  // Layout state
  const [isHovering, setIsHovering] = useState<boolean>(false);
  const locale = Cookies.get("locale") || "en";
  const isRTL = locale === "ur" || locale === "pa"; // RTL languages

  const t = useTranslations("mp/chat.sidebar");

  // Mobile drawer state
  const [mobileOpen, setMobileOpen] = useState<boolean>(false);
  const [historyOpen, setHistoryOpen] = useState<boolean>(false);

  // Prefer collapsed by default on small screens
  useEffect(() => {
    const mq = window.matchMedia("(max-width: 1024px)");
    setIsCollapsed(mq.matches);
    const handler = (e: MediaQueryListEvent) => setIsCollapsed(e.matches);
    try {
      mq.addEventListener("change", handler);
      return () => mq.removeEventListener("change", handler);
    } catch {
      // Safari fallback
      mq.addListener(handler);
      return () => mq.removeListener(handler);
    }
  }, []);

  // Ensure consistent SSR/CSR by deferring auth detection to client
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const [hasToken, setHasToken] = useState(false);

  // Check for token changes reactively
  useEffect(() => {
    if (!mounted) return;

    const checkToken = () => {
      const token = Boolean(Cookies.get("serviceToken"));
      setHasToken(token);
    };

    // Check immediately
    checkToken();

    // Listen for custom login events
    const handleLogin = () => {
      setTimeout(checkToken, 100); // Small delay to ensure cookie is set
    };

    // Listen for storage changes (in case token is set in another tab)
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === "serviceToken") {
        checkToken();
      }
    };

    // Set up listeners
    window.addEventListener("login-success", handleLogin);
    window.addEventListener("storage", handleStorageChange);

    // Fallback interval check (less frequent)
    const interval = setInterval(checkToken, 5000);

    return () => {
      window.removeEventListener("login-success", handleLogin);
      window.removeEventListener("storage", handleStorageChange);
      clearInterval(interval);
    };
  }, [mounted]);

  const {
    data: chats = [],
    isLoading: loadingChats,
    error: chatsError,
  } = useQuery<ChatListItem[], any, ChatListItem[], [string, boolean]>({
    queryKey: ["llm-chats", hasToken],
    queryFn: getChats,
    enabled: hasToken,
    staleTime: 60_000,
    retry: (failureCount, error: any) => {
      // Avoid spamming retries on 401; retry a couple times otherwise
      const status = error?.response?.status;
      if (status === 401) return false;
      return failureCount < 2;
    },
  });
  const chatError = chatsError ? (chatsError as Error).message : null;

  const groupedChats = useMemo((): Array<[string, ChatListItem[]]> => {
    // Sort chats by last_updated desc if available
    const sorted = [...chats].sort((a, b) => {
      const ta = a.last_updated ? new Date(a.last_updated).getTime() : 0;
      const tb = b.last_updated ? new Date(b.last_updated).getTime() : 0;
      return tb - ta;
    });

    const groups = new Map<string, ChatListItem[]>();
    const todayStr = new Date().toDateString();

    for (const c of sorted) {
      const d = c.last_updated ? new Date(c.last_updated) : null;
      const key =
        d && d.toDateString() === todayStr
          ? "Today"
          : d
            ? d.toLocaleString(undefined, {month: "long", year: "numeric"})
            : "Other";
      if (!groups.has(key)) groups.set(key, [] as any);
      groups.get(key)!.push(c);
    }

    // Preserve order: Today first, then the rest in insertion order
    const entries: Array<[string, ChatListItem[]]> = [];
    if (groups.has("Today")) entries.push(["Today", groups.get("Today")!]);
    for (const [k, v] of groups.entries()) if (k !== "Today") entries.push([k, v]);
    return entries;
  }, [chats]);

  const handleNewChatClick = useCallback(async () => {
    if (onNewChat) return onNewChat();

    await handleNewChat().then((session: string) => {
      setSessionID(session);
      setMode("chat");
      setNewChat(false);
      setMessages([]);
      router.push("/mp/chatbot");
    });
  }, [onNewChat, setNewChat, setSessionID, setMessages, router]);

  const handleSearch = useCallback(() => {
    if (onSearch) return onSearch();
    setShowChatHistory(true);
  }, [onSearch]);

  const userDisplayName = useMemo(() => userName || "User", [userName]);

  // Shared button styles (Material-like)
  const baseBtn =
    "flex items-center gap-3 rounded-md px-2 py-2 text-sm transition-all duration-150 hover:bg-white/20 text-slate-900";
  const iconBtn =
    "flex items-center justify-center rounded-full p-2 transition-all duration-150 hover:scale-105";

  const toggleCollapsed = useCallback(
    () => setIsCollapsed(!isCollapsed),
    [isCollapsed, setIsCollapsed],
  );

  const CollapsedLogo = (
    <button
      onMouseEnter={() => setIsHovering(true)}
      onMouseLeave={() => setIsHovering(false)}
      onClick={toggleCollapsed}
      aria-label={isCollapsed ? t("expandSidebar") : t("collapseSidebar")}
      className="flex h-12 w-full items-center justify-center"
    >
      {isHovering ? (
        <PanelLeft className={`h-5 w-5 text-gray-500 ${isRTL ? "rotate-180" : ""}`} />
      ) : (
        <p className="text-amber-600 font-medium text-2xl">yp</p>
      )}
    </button>
  );

  const ExpandedLogo = (
    <div
      className={`flex h-12 w-full items-center px-3 justify-between ${isRTL ? "flex-row-reverse" : ""}`}
    >
      <div className="flex items-center gap-3">
        <p className="text-amber-600 font-medium text-2xl">yp</p>
      </div>
      {/* Collapse button sits adjacent to logo when expanded */}
      <button
        onClick={toggleCollapsed}
        className={`${isRTL ? "mr-auto" : "ml-auto"} rounded-md p-1.5 hover:bg-gray-100`}
        aria-label={t("collapseSidebar")}
      >
        <PanelLeft className={`h-5 w-5 text-gray-500 ${isRTL ? "rotate-180" : ""}`} />
      </button>
    </div>
  );

  if (hideSidebar) {
    return null;
  }

  return (
    <>
      {/* Mobile Top Bar */}
      <div
        className={`lg:hidden fixed top-0 left-0 right-0 z-30 flex items-center justify-between bg-white/80 backdrop-blur px-3 py-2 ${isRTL ? "flex-row-reverse" : ""}`}
      >
        <button
          className={iconBtn}
          aria-label={t("openSidebar")}
          onClick={() => setMobileOpen(true)}
        >
          <Menu className="h-5 w-5 text-gray-700" />
        </button>
        <button className={iconBtn} aria-label={t("newChat")} onClick={handleNewChatClick}>
          <Plus className="h-5 w-5 text-gray-700" />
        </button>
      </div>

      {/* Desktop/Tablet Sidebar */}
      <motion.aside
        onMouseEnter={() => isCollapsed && setIsHovering(true)}
        onMouseLeave={() => setIsHovering(false)}
        initial={false}
        animate={{width: isCollapsed ? 80 : 288}}
        transition={{type: "spring", stiffness: 300, damping: 30}}
        style={{width: isCollapsed ? 80 : 288}}
        className={[
          "hidden lg:flex lg:flex-col bg-gradient-to-br from-amber-50 via-orange-50 to-yellow-50 shadow-md lg:sticky lg:top-6 lg:h-[calc(100vh-48px)] overflow-hidden z-[80] rounded-lg m-3",
          isRTL ? "lg:order-last" : "",
          className || "",
        ].join(" ")}
      >
        {/* Header / Logo */}
        <div className="h-14 flex items-center border-b border-gray-100/60 px-3">
          <AnimatePresence mode="wait">
            {isCollapsed ? (
              <motion.div
                key="collapsed-logo"
                initial={{opacity: 0, x: -8}}
                animate={{opacity: 1, x: 0}}
                exit={{opacity: 0, x: -8}}
                transition={{duration: 0.18}}
                className="w-full"
              >
                {CollapsedLogo}
              </motion.div>
            ) : (
              <motion.div
                key="expanded-logo"
                initial={{opacity: 0, x: 8}}
                animate={{opacity: 1, x: 0}}
                exit={{opacity: 0, x: 8}}
                transition={{duration: 0.18}}
                className="w-full"
              >
                {ExpandedLogo}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Actions and chat list (sidebar body)*/}
        <div className="flex-1 px-2 py-3 space-y-1 overflow-hidden">
          <AnimatePresence initial={false} mode="wait">
            {isCollapsed ? (
              <motion.div
                key="collapsed-actions"
                initial={{opacity: 0, y: -6}}
                animate={{opacity: 1, y: 0}}
                exit={{opacity: 0, y: -6}}
                transition={{duration: 0.18}}
                className="flex flex-col items-center gap-3 py-4"
              >
                <button
                  className={iconBtn}
                  aria-label={t("newChat")}
                  onClick={handleNewChatClick}
                  title={t("newChat")}
                >
                  <div className="w-11 h-11 bg-white/90 rounded-full flex items-center justify-center shadow-sm ring-1 ring-white/50">
                    <Plus className="h-5 w-5 text-amber-700" />
                  </div>
                </button>
                <button
                  className={iconBtn}
                  aria-label={t("searchChats")}
                  onClick={handleSearch}
                  title={t("searchChats")}
                >
                  <div className="w-11 h-11 bg-white/90 rounded-full flex items-center justify-center shadow-sm ring-1 ring-white/50">
                    <Search className="h-5 w-5 text-slate-800" />
                  </div>
                </button>
                <button
                  className={iconBtn}
                  aria-label={t("history")}
                  onClick={() => setShowChatHistory(true)}
                  title={t("history")}
                >
                  <div className="w-11 h-11 bg-white/90 rounded-full flex items-center justify-center shadow-sm ring-1 ring-white/50">
                    <HistoryIcon className="h-5 w-5 text-slate-800" />
                  </div>
                </button>
                <Link href={"/mp/tutor"} className={`inline-flex items-center`}>
                  <div className="w-11 h-11 bg-white/90 rounded-full flex items-center justify-center shadow-sm ring-1 ring-white/50">
                    <VenetianMask className="h-5 w-5 text-amber-700" />
                  </div>
                </Link>
              </motion.div>
            ) : (
              <motion.div
                key="expanded-actions"
                initial={{opacity: 0, y: -6}}
                animate={{opacity: 1, y: 0}}
                exit={{opacity: 0, y: -6}}
                transition={{duration: 0.18}}
                className="flex flex-col gap-2"
              >
                <button
                  className={`${baseBtn} ${isRTL ? "flex-row-reverse" : ""}`}
                  onClick={handleNewChatClick}
                >
                  <div className="p-2 bg-gradient-to-tr from-amber-500 to-orange-500 rounded-md">
                    <Plus className="h-4 w-4 text-white" />
                  </div>
                  <span className="text-slate-900">{t("newChat")}</span>
                </button>
                <button
                  className={`${baseBtn} ${isRTL ? "flex-row-reverse" : ""}`}
                  onClick={handleSearch}
                >
                  <div className="p-2 bg-white/20 rounded-md">
                    <Search className="h-4 w-4 text-amber-700" />
                  </div>
                  <span className="text-slate-900">{t("searchChats")}</span>
                </button>

                <Link
                  href={"/mp/tutor"}
                  className={`${baseBtn} ${isRTL ? "flex-row-reverse" : ""}`}
                >
                  <div className="p-2 bg-white/20 rounded-md">
                    <VenetianMask className="h-4 w-4 text-amber-700" />
                  </div>
                  <span className="text-slate-900">{t("persona")}</span>
                </Link>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Collapsible History with timeline (hidden when sidebar is collapsed) */}
          {!isCollapsed && (
            <div className="px-1.5">
              <button
                className={`${baseBtn} gap-4 w-full ${isRTL ? "flex-row-reverse" : ""}`}
                onClick={() => setHistoryOpen((o) => !o)}
                aria-expanded={historyOpen}
              >
                <HistoryIcon className="h-5 w-5 text-amber-700" />
                <span className="text-slate-900">{t("history")}</span>
              </button>

              {historyOpen && (
                <div className="relative">
                  <span
                    aria-hidden
                    className={`absolute ${isRTL ? "right-[22px]" : "left-[22px]"} top-0 bottom-1 w-px bg-transparent`}
                  />

                  <div
                    className={`${isRTL ? "pr-6 pl-1" : "pl-6 pr-1"} overflow-y-auto`}
                    style={{maxHeight: "calc(100vh - 260px)"}}
                  >
                    {(!mounted || loadingChats) && (
                      <div className="text-xs text-gray-500 px-3 py-2">{t("loadingChats")}</div>
                    )}

                    {mounted && !loadingChats && chatError && (
                      <div className="text-xs text-red-500 px-3 py-2">{chatError}</div>
                    )}

                    {mounted && !loadingChats && !chatError && chats.length === 0 && (
                      <div className="text-xs text-gray-400 px-3 py-2">{t("noChatsYet")}</div>
                    )}

                    {mounted && !loadingChats && (
                      <div className="space-y-4">
                        {groupedChats.map(([group, items], groupIndex) => (
                          <div key={group}>
                            <div
                              className={`text-[11px] uppercase tracking-wide text-gray-400 px-2 py-1 ${groupIndex > 0 ? "border-t border-gray-200 pt-3" : ""}`}
                            >
                              {group}
                            </div>
                            <ul className="mt-1 space-y-2">
                              {items.map((c) => {
                                const isActive = activeChatParam === c.chat_id;
                                return (
                                  <li
                                    key={c.chat_id}
                                    className="animate-in fade-in slide-in-from-left-1 duration-200"
                                  >
                                    <button
                                      className={`w-full flex items-center text-left px-3 py-2 rounded-md transition-colors ${isActive ? "bg-indigo-50 ring-1 ring-indigo-100" : "hover:bg-slate-50"}`}
                                      onClick={() =>
                                        router.push(
                                          `/mp/chatbot?chat=${encodeURIComponent(c.chat_id)}`,
                                        )
                                      }
                                    >
                                      <div className="min-w-0">
                                        <span
                                          className={`truncate text-sm ${isActive ? "text-amber-800" : "text-slate-800"}`}
                                        >
                                          {c.title || c.chat_id}
                                        </span>
                                      </div>
                                    </button>
                                  </li>
                                );
                              })}
                            </ul>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer / Profile */}
        <div className="mt-auto p-3">
          <AnimatePresence initial={false} mode="wait">
            {isCollapsed ? (
              <motion.div
                key="footer-collapsed"
                initial={{opacity: 0, y: 8}}
                animate={{opacity: 1, y: 0}}
                exit={{opacity: 0, y: 8}}
                transition={{duration: 0.18}}
                onClick={() => setOpen(!open)}
                className="flex items-center justify-center cursor-pointer"
              >
                <ProfileDropdown placement="top-right" open={open} setOpen={setOpen} />
              </motion.div>
            ) : (
              <motion.div
                key="footer-expanded"
                initial={{opacity: 0, y: 8}}
                animate={{opacity: 1, y: 0}}
                exit={{opacity: 0, y: 8}}
                transition={{duration: 0.18}}
                onClick={() => setOpen(!open)}
                className="flex items-center gap-3 cursor-pointer"
              >
                <ProfileDropdown placement="top-right" open={open} setOpen={setOpen} />
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-gray-800">{userDisplayName}</p>
                  {user?.email && <p className="truncate text-xs text-gray-500">{user.email}</p>}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.aside>

      {/* Mobile Drawer */}
      <div
        className={[
          "fixed inset-0 z-[60] lg:hidden transition-opacity",
          mobileOpen ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none",
        ].join(" ")}
        onClick={() => setMobileOpen(false)}
      >
        <div className="absolute inset-0 bg-black/30" />
        <div
          className={[
            "absolute left-0 top-0 h-full w-72 bg-back-white border-r border-gray-200 shadow-xl",
            "transition-transform duration-200 ease-out flex flex-col",
            mobileOpen ? "translate-x-0" : "-translate-x-full",
          ].join(" ")}
          onClick={(e) => e.stopPropagation()}
        >
          {/* Drawer header */}
          <div className="h-14 flex items-center border-b border-gray-100 px-3">
            <Image src="/assets/images/yellowLogo.png" alt="MyPath" width={40} height={40} />
          </div>
          {/* Drawer actions same as expanded */}
          <div className="p-3 space-y-1 flex-1 overflow-hidden">
            <button
              className={baseBtn}
              onClick={() => {
                handleNewChatClick();
                setMobileOpen(false);
              }}
            >
              <Plus className="h-5 w-5 text-gray-700" />
              <span className="text-gray-800">{t("newChat")}</span>
            </button>
            <button
              className={baseBtn}
              onClick={() => {
                handleSearch();
                setMobileOpen(false);
              }}
            >
              <Search className="h-5 w-5 text-gray-700" />
              <span className="text-gray-800">{t("searchChats")}</span>
            </button>

            <Link href={"/mp/tutor"} onClick={() => setMobileOpen(false)} className={`${baseBtn} ${isRTL ? "flex-row-reverse" : ""}`}>
              <div className="bg-white/20 rounded-md">
                <VenetianMask className="h-5 w-5 text-slate-800" />
              </div>
              <span className="text-slate-900">{t("persona")}</span>
            </Link>

            {/* Mobile History Dropdown */}
            <div className="">
              <button
                className={`${baseBtn} w-full`}
                onClick={() => setHistoryOpen((o) => !o)}
                aria-expanded={historyOpen}
              >
                <HistoryIcon className="h-5 w-5 text-gray-700" />
                <span className="text-gray-800">History</span>
              </button>

              {historyOpen && (
                <div className="relative">
                  {/* vertical thread line under the history icon, centered beneath it */}
                  <span
                    aria-hidden
                    className="absolute left-[22px] top-0 bottom-1 w-px bg-gray-200"
                  />

                  <div
                    className="pl-6 overflow-y-auto pr-1"
                    style={{maxHeight: "calc(100vh - 300px)"}}
                  >
                    {(!mounted || loadingChats) && (
                      <div className="text-xs text-gray-500 px-3 py-2">Loading chats...</div>
                    )}
                    {mounted && !loadingChats && chatError && (
                      <div className="text-xs text-red-500 px-3 py-2">{chatError}</div>
                    )}
                    {mounted && !loadingChats && !chatError && chats.length === 0 && (
                      <div className="text-xs text-gray-400 px-3 py-2">No chats yet</div>
                    )}

                    {mounted && !loadingChats && (
                      <div className="space-y-4">
                        {groupedChats.map(([group, items], groupIndex) => (
                          <div key={group}>
                            <div
                              className={`text-[11px] uppercase tracking-wide text-gray-400 px-2 py-1 ${groupIndex > 0 ? "border-t border-gray-200 pt-3" : ""}`}
                            >
                              {group}
                            </div>
                            <ul className="mt-1 space-y-2">
                              {items.map((c) => {
                                const isActive = activeChatParam === c.chat_id;
                                return (
                                  <li
                                    key={c.chat_id}
                                    className="animate-in fade-in slide-in-from-left-1 duration-200"
                                  >
                                    <button
                                      className={`w-full flex items-center text-left px-3 py-2 rounded-md transition-colors ${isActive ? "bg-indigo-50 ring-1 ring-indigo-100" : "hover:bg-slate-50"}`}
                                      onClick={() => {
                                        router.push(
                                          `/mp/chatbot?chat=${encodeURIComponent(c.chat_id)}`,
                                        );
                                        setMobileOpen(false);
                                      }}
                                    >
                                      <div className="min-w-0">
                                        <span
                                          className={`truncate text-sm ${isActive ? "text-indigo-800" : "text-slate-800"}`}
                                        >
                                          {c.title || c.chat_id}
                                        </span>
                                      </div>
                                    </button>
                                  </li>
                                );
                              })}
                            </ul>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
          <div className="mt-auto border-t border-gray-100 p-3">
            <div onClick={() => setOpen(!open)} className="flex items-center gap-3 cursor-pointer">
              <ProfileDropdown placement="top-right" open={open} setOpen={setOpen} />
              <div className="min-w-0">
                <p className="truncate text-sm font-medium text-gray-800">{userDisplayName}</p>
                {user?.email && <p className="truncate text-xs text-gray-500">{user.email}</p>}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Chat History Modal */}
      {showChatHistory && <ChatHistoryModal setShowChatHistory={setShowChatHistory} />}
    </>
  );
};

export default AppSidebar;
