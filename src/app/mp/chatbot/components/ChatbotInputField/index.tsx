"use client";
import { Tooltip } from "@mui/material";
import { GlobeIcon, Paperclip, Send, X, FileText, File as FileIcon } from "lucide-react";
import React, { memo, useCallback, useEffect, useMemo, useRef, useState } from "react";
import Cookies from "js-cookie";
import { socket } from "@/lib/socketClient";
import { useChatbotStore } from "../../../store/chatbotStore";
import HighlightedInput from "../../../components/global/HighlightedInput";
import { chatbotChat, visualizer } from "../../../mpHandler/chatbotChatHandler";
import GenericDropdown, { DropdownOption } from "../../../components/Dropdown/GenericDropdown";
import DropUp from "../../../components/Dropdown/dropUp";
import { dropUpOptions } from "../../../components/global/constants";
import { ChatbotMessageType } from "@/types";
import {
  TEXTAREA_MIN_HEIGHT,
  TEXTAREA_MAX_HEIGHT,
  THINKING_MESSAGE,
  VISUALIZING_MESSAGE,
  ERROR_MESSAGE,
  VISUALIZATION_ERROR_MESSAGE,
  ALLOWED_FILE_TYPES,
  ALLOWED_MIME_TYPES,
  MAX_FILE_COUNT,
  MAX_INDIVIDUAL_FILE_SIZE,
} from "./constants";
import { AttachmentWithStatus } from "./types";
import { useAttachments, useAutoResizeTextarea } from "./hooks";
import { randomSessionIdGenerator } from "../../../../../../util/func";
import AttachmentPreview from "./AttachmentPreview";
import { createMessage, countWords, parseAtCommand, uploadToCloudinary } from "./utils";

// utils moved to ./utils

const ChatbotInputField = memo(() => {
  const {
    sessionID,
    thinking,
    remainingWords,
    allowedWords,
    agentName,
    inputMessage,
    newChat,
    mode,
    setSessionID,
    setNewChat,
    setMode,
    setInputMessage,
    setRemainingWords,
    setMessages,
    setThinking,
  } = useChatbotStore();

  const token = Cookies.get("serviceToken");

  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [internet, setInternet] = useState(false);
  const [attachmentsWithStatus, setAttachmentsWithStatus] = useState<AttachmentWithStatus[]>([]);
  const [atDropdown, setAtDropdown] = useState(false);
  const [attachmentDropdown, setAttachmentDropdown] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState<number>(0);
  const [attachmentSelectedIndex, setAttachmentSelectedIndex] = useState<number>(0);

  const isQuizMode = mode === "quiz";
  // Input should remain enabled during thinking (per document requirements)
  const isInputDisabled = isQuizMode; // Only disable in quiz mode, not during thinking
  const isWordLimitExceeded = remainingWords < 0;
  const canSendMessage = inputMessage.trim() !== "" && remainingWords >= 0;

  const attachments = useMemo(
    () => attachmentsWithStatus.filter((a) => a.status === "complete").map((a) => a.file),
    [attachmentsWithStatus],
  );

  const { isUploading } = useAttachments(attachmentsWithStatus);

  useEffect(() => {
    setThinking(false);
    if (!isQuizMode) textareaRef.current?.focus();
  }, [mode, setThinking, isQuizMode]);

  useEffect(() => {
    if (!thinking && !isQuizMode) textareaRef.current?.focus();
  }, [thinking, isQuizMode]);

  useAutoResizeTextarea(textareaRef, inputMessage);

  const calculateTotalSize = (files: File[]): number => files.reduce((t, f) => t + f.size, 0);
  const totalAttachmentSize = useMemo(() => calculateTotalSize(attachments), [attachments]);
  const canAddMoreFiles = attachmentsWithStatus.length < MAX_FILE_COUNT;

  const attachmentOptions: DropdownOption[] = [
    { title: "Upload a file", desc: `JPG, PNG, PDF, DOCX`, icon: <Paperclip className="w-4 h-4" /> },
  ];

  const ensureSession = useCallback(async () => {
    if (newChat) {
      const session = randomSessionIdGenerator();
      setNewChat(false);
      setSessionID(session);
      return session;
    }
    return sessionID;
  }, [newChat, sessionID, setNewChat, setSessionID]);


  const addErrorMessage = useCallback(
    (content: string) => {
      // Use current sessionID from store, which should be properly set by ensureSession
      const currentSessionId = sessionID || "error-session";
      setMessages((prev: any[]) => [...prev.filter((m: any) => m.content !== THINKING_MESSAGE), createMessage({ newChat: false, conversation_id: currentSessionId, content })]);
    },
    [sessionID, setMessages],
  );

  const handleSendMessage = useCallback(async () => {
    if (isQuizMode) return;
    if (isUploading) {
      alert("Please wait for all files to finish uploading");
      return;
    }
    const trimmedMessage = inputMessage.trim();
    if (!trimmedMessage && attachmentsWithStatus.length === 0) return;

    try {
      // Only create new session ID if we don't have one (truly new chat)
      let currentSessionId = sessionID;
      if (!currentSessionId) {
        currentSessionId = await ensureSession();
      }

      const fileUrls = attachmentsWithStatus
        .filter((a) => a.status === "complete" && a.url)
        .map((a) => ({ name: a.file.name, type: a.file.type, size: a.file.size, url: a.url! }));

      // Create message with the correct session ID
      const userMessage = createMessage({
        conversation_id: currentSessionId,
        category: trimmedMessage.startsWith("@visualize") || trimmedMessage === "visualize" ? "visualize" : trimmedMessage.startsWith("@quiz") || trimmedMessage === "quiz" ? "quiz" : "chat",
        agentName: "PathAI",
        content: trimmedMessage,
        attachments: fileUrls.length > 0 ? fileUrls : undefined,
      });

      setMessages((prev: any[]) => [...prev, userMessage]);
      setInputMessage("");
      setRemainingWords(allowedWords);
      setAttachmentsWithStatus([]);

      await socket.connect();
      await socket.emit("join_room", { chat_id: currentSessionId });

      // Add fallback thinking message with correct session ID
      const thinkingMessage = createMessage({
        newChat: false, // Already handled by ensureSession
        conversation_id: currentSessionId,
        type: "thinking",
        role: "PathAI",
        category: "chat",
        content: THINKING_MESSAGE
      });
      setMessages((prev: any[]) => [...prev.filter((m: any) => m.type !== "thinking"), thinkingMessage]);

      await socket.emit("user_message", userMessage);
    } catch (error) {
      console.error(`Error sending message: ${error}`);
      addErrorMessage(ERROR_MESSAGE);
    }
  }, [isQuizMode, isUploading, inputMessage, attachmentsWithStatus, sessionID, setMessages, setInputMessage, setRemainingWords, allowedWords, ensureSession, addErrorMessage]);

  const handleInputMessage = useCallback((e: React.ChangeEvent<HTMLTextAreaElement>) => {
    if (isQuizMode) return;
    const value = e.target.value;
    setInputMessage(value);
    const { shouldShowDropdown } = parseAtCommand(value);
    setAtDropdown(shouldShowDropdown);
    setSelectedIndex(0);
    const wordCount = countWords(value);
    setRemainingWords(allowedWords - wordCount);
  }, [allowedWords, isQuizMode, setInputMessage, setRemainingWords]);

  const handleDropupOption = useCallback((option: string) => {
    setAtDropdown(false);
    const cursorPos = textareaRef.current?.selectionStart || 0;
    const beforeCursor = inputMessage.substring(0, cursorPos);
    const afterCursor = inputMessage.substring(cursorPos);
    const { lastAtPos } = parseAtCommand(beforeCursor);
    if (lastAtPos !== -1) setInputMessage(beforeCursor.substring(0, lastAtPos) + "@" + option + " " + afterCursor);
    else setInputMessage("@" + option + " " + afterCursor);
    textareaRef.current?.focus();
  }, [inputMessage, setInputMessage]);

  const handleKeyPress = useCallback((e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (isQuizMode) return;
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      if (atDropdown) handleDropupOption(dropUpOptions[selectedIndex].title);
      else if (attachmentDropdown) {
        // handled by click
      } else if (canSendMessage) handleSendMessage();
    } else if (atDropdown) {
      if (e.key === "ArrowDown") { e.preventDefault(); setSelectedIndex((p) => (p + 1) % dropUpOptions.length); }
      else if (e.key === "ArrowUp") { e.preventDefault(); setSelectedIndex((p) => (p - 1 + dropUpOptions.length) % dropUpOptions.length); }
      else if (e.key === "Escape") { e.preventDefault(); setAtDropdown(false); }
    } else if (attachmentDropdown) {
      if (e.key === "Escape") { e.preventDefault(); setAttachmentDropdown(false); }
    }
  }, [isQuizMode, atDropdown, attachmentDropdown, selectedIndex, canSendMessage, handleSendMessage, handleDropupOption]);

  // uploadToCloudinary imported from ./utils

  // Clipboard paste of images -> upload flow
  useEffect(() => {
    const handlePaste = async (e: ClipboardEvent) => {
      if (isQuizMode || thinking) return;
      const clipboardItems = e.clipboardData?.items;
      if (!clipboardItems) return;
      if (!canAddMoreFiles) { alert(`Maximum ${MAX_FILE_COUNT} files allowed`); return; }
      const imageItems = Array.from(clipboardItems).filter((item) => item.type.startsWith("image/"));
      if (imageItems.length === 0) return;
      const imageItem = imageItems[0];
      const imageBlob = imageItem.getAsFile();
      if (!imageBlob) return;
      if (imageBlob.size > MAX_INDIVIDUAL_FILE_SIZE) { alert(`Image exceeds 5MB limit`); return; }
      const timestamp = new Date().toISOString().replace(/[:.]/g, "-");
      const fileExtension = imageItem.type.split("/")[1] || "png";
      const pastedFileName = `pasted-image-${timestamp}.${fileExtension}`;
      const pastedFile = new window.File([imageBlob], pastedFileName, { type: imageItem.type, lastModified: Date.now() });

      // This appears to be old HTTP-based chat flow - should probably be removed or updated to use sockets
      // For now, ensuring consistent sessionID usage
      const currentSessionId = sessionID || await ensureSession();
      const newMessage = createMessage({ newChat: false, conversation_id: currentSessionId, role: "PathAI", category: "chat", type: "thinking", content: "Thinking" });
      setMessages((prev: any[]) => [...prev.filter((m: any) => m.type !== "thinking"), newMessage]);
      const botResponse = await chatbotChat(newMessage);
      if (botResponse.category === "quiz" && typeof botResponse.content === "object" && "detail" in botResponse.content) {
        setMessages((prev: any[]) => [
          ...prev.filter((m: any) => m.content !== "Thinking"),
          { newChat: false, conversation_id: currentSessionId, role: "PathAI", category: "chat", content: (botResponse.content as any)?.detail ?? "There was not enough content to generate a quiz. Please try again." },
        ] as any);
      }

      const newAttachment: AttachmentWithStatus = { file: pastedFile, status: "uploading", progress: 0 };
      setAttachmentsWithStatus((prev) => [...prev, newAttachment]);
      try {
        const url = await uploadToCloudinary(pastedFile);
        setAttachmentsWithStatus((current) => current.map((item) => (item.file === pastedFile ? { ...item, status: "complete" as const, url } : item)));
      } catch (error) {
        console.error(`Error uploading pasted image:`, error);
        setAttachmentsWithStatus((current) => current.map((item) => (item.file === pastedFile ? { ...item, status: "error" as const } : item)));
      }
    };
    document.addEventListener("paste", handlePaste);
    return () => document.removeEventListener("paste", handlePaste);
  }, [isQuizMode, thinking, setAttachmentsWithStatus, newChat, sessionID, setMessages]);

  // Drag & drop files from ChatBotChat
  useEffect(() => {
    const handleDragDropFiles = async (e: Event) => {
      if (isQuizMode || thinking) return;
      const customEvent = e as CustomEvent<{ files: File[] }>;
      const files = customEvent.detail.files;
      if (!files || files.length === 0) return;
      if (attachmentsWithStatus.length + files.length > MAX_FILE_COUNT) { alert(`Maximum ${MAX_FILE_COUNT} files allowed. You can add ${MAX_FILE_COUNT - attachmentsWithStatus.length} more file(s).`); return; }
      const newAttachments = files.map((file) => ({ file, status: "uploading" as const, progress: 0 }));
      setAttachmentsWithStatus((prev) => [...prev, ...newAttachments]);
      files.forEach(async (file) => {
        try {
          if (file.size > MAX_INDIVIDUAL_FILE_SIZE) {
            setAttachmentsWithStatus((current) => current.map((item) => (item.file === file ? { ...item, status: "error" as const } : item)));
            alert(`File "${file.name}" exceeds 5MB limit`);
            return;
          }
          const url = await uploadToCloudinary(file);
          setAttachmentsWithStatus((current) => current.map((item) => (item.file === file ? { ...item, status: "complete" as const, url } : item)));
        } catch (error) {
          console.error(`Error uploading dragged file ${file.name}:`, error);
          setAttachmentsWithStatus((current) => current.map((item) => (item.file === file ? { ...item, status: "error" as const } : item)));
        }
      });
    };
    window.addEventListener("dragDropFiles", handleDragDropFiles);
    return () => window.removeEventListener("dragDropFiles", handleDragDropFiles);
  }, [isQuizMode, thinking, attachmentsWithStatus.length, setAttachmentsWithStatus]);

  const handleAttachment = useCallback(async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      const newAttachments = Array.from(files).map((file) => ({ file, status: "uploading" as const, progress: 0 }));
      setAttachmentsWithStatus((prev) => [...prev, ...newAttachments]);
      Array.from(files).forEach(async (file) => {
        try {
          const url = await uploadToCloudinary(file);
          setAttachmentsWithStatus((current) => current.map((item) => (item.file === file ? { ...item, status: "complete" as const, url } : item)));
        } catch (error) {
          console.error(`Error uploading file ${file.name}:`, error);
          setAttachmentsWithStatus((current) => current.map((item) => (item.file === file ? { ...item, status: "error" as const } : item)));
        }
      });
    }
    if (fileInputRef.current) fileInputRef.current.value = "";
  }, []);

  const handleAttachmentClick = useCallback(() => {
    if (isQuizMode) return;
    setAttachmentDropdown(!attachmentDropdown);
    setAttachmentSelectedIndex(0);
  }, [isQuizMode, attachmentDropdown]);

  const handleAttachmentOption = useCallback((option: DropdownOption) => {
    setAttachmentDropdown(false);
    if (option.title === "Upload a file") fileInputRef.current?.click();
  }, []);

  const removeAttachment = useCallback((index: number) => {
    setAttachmentsWithStatus((prev) => prev.filter((_, i) => i !== index));
  }, []);

  const getFileIcon = (file: File) => {
    const fileType = file.type.toLowerCase();
    const fileName = file.name.toLowerCase();
    if (fileType.startsWith("image/")) return null;
    if (fileType === "application/pdf" || fileName.endsWith(".pdf")) return <FileText className="w-8 h-8 text-red-500" />;
    if (fileType.includes("document") || fileName.endsWith(".docx") || fileName.endsWith(".doc")) return <FileText className="w-8 h-8 text-blue-500" />;
    return <FileIcon className="w-8 h-8 text-gray-500" />;
  };

  const getFilePreviewUrl = useCallback((attachment: AttachmentWithStatus) => {
    if (attachment.status === "complete" && attachment.url && attachment.file.type.startsWith("image/")) return attachment.url;
    else if (attachment.file.type.startsWith("image/")) return URL.createObjectURL(attachment.file);
    return null;
  }, []);

  useEffect(() => () => {
    attachmentsWithStatus.forEach((attachment) => {
      if (attachment.file.type.startsWith("image/")) {
        const url = getFilePreviewUrl(attachment);
        if (url && !attachment.url) URL.revokeObjectURL(url);
      }
    });
  }, [attachmentsWithStatus, getFilePreviewUrl]);

  const getHighlightPatterns = useMemo(() => {
    if (!inputMessage.startsWith("@")) return [] as { pattern: RegExp; className: string }[];
    const commandMatch = inputMessage.match(/^(@[a-zA-Z]+)/);
    if (commandMatch && commandMatch[1]) {
      const escaped = commandMatch[1].replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      return [{ pattern: new RegExp(`^${escaped}\\b`, "g"), className: "text-blue-500 font-semibold" }];
    }
    return [];
  }, [inputMessage]);

  return (
    <div className={`fixed bottom-0 left-0 right-0 max-w-xl md:max-w-2xl lg:max-w-3xl mx-auto md:px-4 pb-2 lg:pb-6 ${isQuizMode ? "z-50" : ""}`}>
      <div className="flex flex-col relative border rounded-xl shadow-sm shadow-neutral-100 border-neutral-300 bg-white p-1 lg:p-2">
        {attachmentsWithStatus.length > 0 && (
          <AttachmentPreview
            attachments={attachmentsWithStatus}
            getFilePreviewUrl={getFilePreviewUrl}
            getFileIcon={getFileIcon}
            formatFileSize={(b) => `${(b / 1024 / 1024).toFixed(1)} MB`}
            removeAttachment={removeAttachment}
          />
        )}

        <HighlightedInput
          textareaRef={textareaRef}
          value={inputMessage}
          onChange={handleInputMessage}
          onKeyDown={handleKeyPress}
          disabled={isInputDisabled}
          className="bg-white w-full px-3 py-2 outline-none resize-none max-h-[200px] rounded-xl"
          placeholder={isQuizMode ? "Chat is disabled in quiz mode" : "Message PathAI"}
          highlightPatterns={getHighlightPatterns}
        />

        {isWordLimitExceeded && (
          <div className="text-sm text-red-500 absolute bottom-2 right-14 sm:right-20">Token limit reached: {remainingWords}/{allowedWords}</div>
        )}

        <div className="flex justify-between items-center pt-2">
          <div className="left flex">
            <div className="relative">
              <Tooltip title={null} placement="top">
                <button
                  disabled={isInputDisabled}
                  onClick={handleAttachmentClick}
                  className={`chatIconButton group ${attachmentsWithStatus.length > 0 || attachmentDropdown ? "bg-blue-50 hover:bg-blue-100" : "hover:bg-logo-primary/10"} ${isQuizMode ? "opacity-50 cursor-not-allowed" : ""}`}
                  aria-label="Upload a file"
                >
                  <Paperclip className={`chatIcon hover:text-logo-primary ${attachmentsWithStatus.length > 0 || attachmentDropdown ? "text-logo-primary" : "text-neutral-400"}`} />
                </button>
              </Tooltip>
              <GenericDropdown options={[{ title: "Upload a file", desc: `JPG, PNG, PDF, DOCX`, icon: <Paperclip className="w-4 h-4" /> }]} selectedIndex={attachmentSelectedIndex} onOptionSelect={handleAttachmentOption} position="top" isVisible={attachmentDropdown && !isQuizMode} />
            </div>
            <Tooltip title="Search the internet" placement="top">
              <button disabled={isInputDisabled} onClick={() => setInternet(!internet)} className={`chatIconButton group hover:bg-logo-primary/10 ${isQuizMode ? "opacity-50 cursor-not-allowed" : ""}`} aria-label="Search the Internet">
                <GlobeIcon className={`chatIcon hover:text-logo-primary ${internet ? "text-logo-primary" : "text-neutral-400"}`} />
              </button>
            </Tooltip>
          </div>
          <div className="right">
            <Tooltip title={isUploading ? "Files are uploading..." : "Send message"} placement="top">
              <button disabled={isInputDisabled} onClick={handleSendMessage} className={`chatIconButton group ${canSendMessage && !isUploading ? "" : "opacity-50 cursor-not-allowed"}`} aria-label="Send Message">
                <Send className="chatIcon text-neutral-700" />
              </button>
            </Tooltip>
          </div>
        </div>
      </div>

      <input ref={fileInputRef} type="file" accept={ALLOWED_FILE_TYPES.join(",")} onChange={handleAttachment} style={{ display: "none" }} multiple />
      {atDropdown && !isQuizMode && (
        <DropUp dropUpOptions={dropUpOptions} selectedIndex={selectedIndex} setSelectedIndex={setSelectedIndex} handleDropUpOption={handleDropupOption} />
      )}
    </div>
  );
});

ChatbotInputField.displayName = "ChatbotInputField";
export default ChatbotInputField;


