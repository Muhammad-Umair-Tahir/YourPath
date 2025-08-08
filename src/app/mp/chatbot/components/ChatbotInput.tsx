"use client";
import {Tooltip} from "@mui/material";
import {GlobeIcon, Paperclip, Send, X, FileText, File as FileIcon, Loader2} from "lucide-react";
import {memo, useCallback, useEffect, useRef, useState, useMemo} from "react";
import {useChatbotStore} from "../../store/chatbotStore";
import {ChatbotMessageType} from "@/types";
import stateStore from "@/store/zuStore";
import {chatbotChat, visualizer} from "../../mpHandler/chatbotChatHandler";
import {dropUpOptions, oneChabotMessage} from "../../components/global/constants";
import DropUp from "../../components/Dropdown/dropUp";
import GenericDropdown, {DropdownOption} from "../../components/Dropdown/GenericDropdown";
import QuizModal from "../../components/Quiz/quiz";
import InlineQuiz from "../../components/Quiz/InlineQuiz";
import {socket} from "@/lib/socketClient";
import Cookies from "js-cookie";
import HighlightedInput from "../../components/global/HighlightedInput";
import {randomSessionIdGenerator} from "../../../../../util/func";

// Constants
const TEXTAREA_MAX_HEIGHT = 120;
const THINKING_MESSAGE = "Thinking";
const VISUALIZING_MESSAGE = "Visualizing";
const ERROR_MESSAGE = "Sorry, an error occurred. Please try again.";
const VISUALIZATION_ERROR_MESSAGE =
  "Sorry, an error occurred while trying to visualize. Please try again.";

// Attachment constants
const ALLOWED_FILE_TYPES = [".jpg", ".jpeg", ".png", ".pdf", ".docx"];
const ALLOWED_MIME_TYPES = [
  "image/jpeg",
  "image/png",
  "application/pdf",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
];

// File upload limits
const MAX_TOTAL_FILE_SIZE = 10 * 1024 * 1024; // 10MB in bytes
const MAX_FILE_COUNT = 7;
const MAX_INDIVIDUAL_FILE_SIZE = 5 * 1024 * 1024; // 5MB per file

// Helper functions
const createMessage = (
  baseProps: Partial<ChatbotMessageType>,
  overrides: Partial<ChatbotMessageType> = {},
): ChatbotMessageType => ({
  newChat: false,
  conversation_id: "",
  role: "user",
  agentName: "PathAI",
  category: "chat",
  content: "",
  ...baseProps,
  ...overrides,
});

const filterMessagesByContent = (messages: ChatbotMessageType[], excludeContent: string) =>
  messages.filter((msg) => msg.content !== excludeContent);

const filterMessagesByType = (messages: ChatbotMessageType[], excludeType: string) =>
  messages.filter((msg) => msg.type !== excludeType);

const detectMessageCategory = (message: string): "chat" | "visualize" | "quiz" => {
  if (message.startsWith("@visualize") || message === "visualize") return "visualize";
  if (message.startsWith("@quiz") || message === "quiz") return "quiz";
  return "chat";
};

const countWords = (text: string): number => text.trim().split(/\s+/).filter(Boolean).length;

const parseAtCommand = (value: string) => {
  const lastAtPos = value.lastIndexOf("@");
  const isAtStart = lastAtPos === 0;
  const isAfterSpace = lastAtPos > 0 && value[lastAtPos - 1] === " ";
  const isAtEnd = lastAtPos === value.length - 1;

  return {
    lastAtPos,
    shouldShowDropdown: (isAtStart || isAfterSpace) && isAtEnd,
  };
};

// Define a type for attachment with loading state
type AttachmentWithStatus = {
  file: File;
  status: "uploading" | "complete" | "error";
  url?: string; // Cloudinary URL when complete
  progress?: number; // Upload progress percentage
};

const ChatbotInputField = memo(() => {
  const store = stateStore();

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

  // Refs and local state
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [internet, setInternet] = useState(false);
  const [attachmentsWithStatus, setAttachmentsWithStatus] = useState<AttachmentWithStatus[]>([]);
  const [atDropdown, setAtDropdown] = useState(false);
  const [attachmentDropdown, setAttachmentDropdown] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState<number>(0);
  const [attachmentSelectedIndex, setAttachmentSelectedIndex] = useState<number>(0);

  // Computed values
  const isQuizMode = mode === "quiz";
  const isInputDisabled = thinking || isQuizMode;
  const isWordLimitExceeded = remainingWords < 0;
  const canSendMessage = inputMessage.trim() !== "" && remainingWords >= 0;

  // Derived attachment states
  const attachments = useMemo(
    () => attachmentsWithStatus.filter((a) => a.status === "complete").map((a) => a.file),
    [attachmentsWithStatus],
  );
  const isUploading = useMemo(
    () => attachmentsWithStatus.some((a) => a.status === "uploading"),
    [attachmentsWithStatus],
  );

  // Format file size helper
  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + " " + sizes[i];
  };

  const calculateTotalSize = (files: File[]): number => {
    return files.reduce((total, file) => total + file.size, 0);
  };

  // Computed values for attachments
  const totalAttachmentSize = useMemo(() => calculateTotalSize(attachments), [attachments]);
  const hasAttachments = attachmentsWithStatus.length > 0;
  const canAddMoreFiles = attachmentsWithStatus.length < MAX_FILE_COUNT;
  const remainingSize = MAX_TOTAL_FILE_SIZE - totalAttachmentSize;

  // Attachment options with icons
  const attachmentOptions: DropdownOption[] = [
    {
      title: "Upload a file",
      desc: `JPG, PNG, PDF, DOCX`,
      icon: <Paperclip className="w-4 h-4" />,
    },
  ];

  useEffect(() => {
    // Initialize thinking state and focus input in chat mode
    setThinking(false);
    if (!isQuizMode) {
      textareaRef.current?.focus();
    }
  }, [mode, setThinking, isQuizMode]);

  useEffect(() => {
    // Re-focus input after bot responds in chat mode
    if (!thinking && !isQuizMode) {
      textareaRef.current?.focus();
    }
  }, [thinking, isQuizMode]);

  // Dynamic textarea height management
  useEffect(() => {
    const textarea = textareaRef.current;
    if (!textarea) return;

    const adjustHeight = () => {
      textarea.style.height = "auto";

      if (textarea.scrollHeight > TEXTAREA_MAX_HEIGHT) {
        textarea.style.height = `${TEXTAREA_MAX_HEIGHT}px`;
        textarea.style.overflowY = "auto";
      } else {
        textarea.style.height = `${textarea.scrollHeight}px`;
        textarea.style.overflowY = "hidden";
      }
    };

    const handleResize = () => requestAnimationFrame(adjustHeight);
    handleResize();
  }, [inputMessage]);

  // Close dropdowns when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Element;
      if (!target.closest(".dropdown-container") && !target.closest(".chatIconButton")) {
        setAtDropdown(false);
        setAttachmentDropdown(false);
      }
    };

    if (atDropdown || attachmentDropdown) {
      document.addEventListener("mousedown", handleClickOutside);
      return () => {
        document.removeEventListener("mousedown", handleClickOutside);
      };
    }
  }, [atDropdown, attachmentDropdown]);

  // File validation helpers
  const validateFile = (file: File): boolean => {
    const fileExtension = "." + file.name.split(".").pop()?.toLowerCase();
    return ALLOWED_FILE_TYPES.includes(fileExtension) && ALLOWED_MIME_TYPES.includes(file.type);
  };

  const validateFileUpload = (
    newFiles: FileList | File[],
    existingFiles: AttachmentWithStatus[],
  ): {valid: boolean; message?: string} => {
    const filesToAdd = Array.from(newFiles);
    const allFiles = [...existingFiles.map((e) => e.file), ...filesToAdd];

    // Check file count
    if (allFiles.length > MAX_FILE_COUNT) {
      return {valid: false, message: `Maximum ${MAX_FILE_COUNT} files allowed`};
    }

    // Check individual file size
    for (const file of filesToAdd) {
      if (file.size > MAX_INDIVIDUAL_FILE_SIZE) {
        return {valid: false, message: `File "${file.name}" exceeds 5MB limit`};
      }
      if (!validateFile(file)) {
        return {
          valid: false,
          message: `Invalid file type: ${file.name}. Allowed: ${ALLOWED_FILE_TYPES.join(", ")}`,
        };
      }
    }

    // Check total size
    const totalSize = calculateTotalSize(allFiles);
    if (totalSize > MAX_TOTAL_FILE_SIZE) {
      return {valid: false, message: `Total file size exceeds 10MB limit`};
    }

    return {valid: true};
  };

  // Upload file to Cloudinary
  const uploadToCloudinary = async (file: File): Promise<string> => {
    const formData = new FormData();
    formData.append("file", file);
    formData.append("upload_preset", "ml_default");

    const response = await fetch(`https://api.cloudinary.com/v1_1/dzkmz7m4a/upload`, {
      method: "POST",
      body: formData,
    });

    if (!response.ok) {
      throw new Error("Failed to upload file to Cloudinary");
    }

    const data = await response.json();
    return data.secure_url;
  };

  // Clipboard paste handler for images
  useEffect(() => {
    const handlePaste = async (e: ClipboardEvent) => {
      if (isQuizMode || thinking) return;

      const clipboardItems = e.clipboardData?.items;
      if (!clipboardItems) return;

      // Check if we can add more files
      if (!canAddMoreFiles) {
        alert(`Maximum ${MAX_FILE_COUNT} files allowed`);
        return;
      }

      // Look for image items in clipboard
      const imageItems = Array.from(clipboardItems).filter((item) =>
        item.type.startsWith("image/"),
      );

      if (imageItems.length === 0) return;

      // Process only the first image (most common case for pasting)
      const imageItem = imageItems[0];
      const imageBlob = imageItem.getAsFile();

      if (!imageBlob) return;

      // Check file size
      if (imageBlob.size > MAX_INDIVIDUAL_FILE_SIZE) {
        alert(`Image exceeds 5MB limit`);
        return;
      }

      // Generate a filename with timestamp
      const timestamp = new Date().toISOString().replace(/[:.]/g, "-");
      const fileExtension = imageItem.type.split("/")[1] || "png";
      const pastedFileName = `pasted-image-${timestamp}.${fileExtension}`;

      // Create a File object from the Blob
      const pastedFile = new window.File([imageBlob], pastedFileName, {
        type: imageItem.type,
        lastModified: Date.now(),
      });

      const newMessage = createMessage({
        newChat,
        conversation_id: sessionID,
        role: "PathAI",
        category: "chat",
        type: "thinking",
        content: "Thinking",
      });

      setMessages((prevMessages) => [
        ...prevMessages.filter((msg) => msg.type !== "thinking"),
        newMessage,
      ]);
      const botResponse = await chatbotChat(newMessage);
      console.log("botresponse", botResponse);

      if(botResponse.category === "quiz" && typeof botResponse.content === "object" && "detail" in botResponse.content){
        console.log("running quiz handleer");
        setMessages((prevMessages) => [
          ...prevMessages.filter((msg) => msg.content !== "Thinking"),
          {
            newChat: newChat,
            conversation_id: sessionID,
            role: "PathAI",
            category: "chat",
            // @ts-ignore
            content: botResponse.content?.detail ?? "There was not enough content to generate a quiz. Please try again.",
          },
        ]);
      }

      // Add to attachments with uploading status
      const newAttachment: AttachmentWithStatus = {
        file: pastedFile,
        status: "uploading",
        progress: 0,
      };

      setAttachmentsWithStatus((prev) => [...prev, newAttachment]);

      try {
        // Upload to Cloudinary
        const url = await uploadToCloudinary(pastedFile);

        setAttachmentsWithStatus((current) =>
          current.map((item) => {
            if (item.file === pastedFile) {
              return {...item, status: "complete" as const, url};
            }
            return item;
          }),
        );
      } catch (error) {
        console.error(`Error uploading pasted image:`, error);

        setAttachmentsWithStatus((current) =>
          current.map((item) => {
            if (item.file === pastedFile) {
              return {...item, status: "error" as const};
            }
            return item;
          }),
        );
      }
    };

    // Add paste event listener to document
    document.addEventListener("paste", handlePaste);

    // Cleanup on unmount
    return () => {
      document.removeEventListener("paste", handlePaste);
    };
  }, [isQuizMode, thinking, canAddMoreFiles, setAttachmentsWithStatus]);

  // Handle drag and drop files from ChatBotChat
  useEffect(() => {
    const handleDragDropFiles = async (e: Event) => {
      if (isQuizMode || thinking) return;

      const customEvent = e as CustomEvent<{files: File[]}>;
      const files = customEvent.detail.files;

      if (!files || files.length === 0) return;

      // Validate total file count
      if (attachmentsWithStatus.length + files.length > MAX_FILE_COUNT) {
        alert(
          `Maximum ${MAX_FILE_COUNT} files allowed. You can add ${MAX_FILE_COUNT - attachmentsWithStatus.length} more file(s).`,
        );
        return;
      }

      // Add files with uploading status
      const newAttachments = files.map((file) => ({
        file,
        status: "uploading" as const,
        progress: 0,
      }));

      setAttachmentsWithStatus((prev) => [...prev, ...newAttachments]);

      // Upload each file to Cloudinary
      files.forEach(async (file) => {
        try {
          // Additional size validation
          if (file.size > MAX_INDIVIDUAL_FILE_SIZE) {
            setAttachmentsWithStatus((current) =>
              current.map((item) => {
                if (item.file === file) {
                  return {...item, status: "error" as const};
                }
                return item;
              }),
            );
            alert(`File "${file.name}" exceeds 5MB limit`);
            return;
          }

          const url = await uploadToCloudinary(file);

          setAttachmentsWithStatus((current) =>
            current.map((item) => {
              if (item.file === file) {
                return {...item, status: "complete" as const, url};
              }
              return item;
            }),
          );
        } catch (error) {
          console.error(`Error uploading dragged file ${file.name}:`, error);

          setAttachmentsWithStatus((current) =>
            current.map((item) => {
              if (item.file === file) {
                return {...item, status: "error" as const};
              }
              return item;
            }),
          );
        }
      });
    };

    // Listen for drag and drop files event
    window.addEventListener("dragDropFiles", handleDragDropFiles);

    return () => {
      window.removeEventListener("dragDropFiles", handleDragDropFiles);
    };
  }, [isQuizMode, thinking, attachmentsWithStatus.length, setAttachmentsWithStatus]);

  // File upload handlers
  const handleAttachment = useCallback(
    async (e: React.ChangeEvent<HTMLInputElement>) => {
      const files = e.target.files;
      if (files && files.length > 0) {
        const validation = validateFileUpload(files, attachmentsWithStatus);

        if (validation.valid) {
          // Add files with uploading status
          const newAttachments = Array.from(files).map((file) => ({
            file,
            status: "uploading" as const,
            progress: 0,
          }));

          setAttachmentsWithStatus((prev) => [...prev, ...newAttachments]);
          setAttachmentDropdown(false);

          // Upload each file to Cloudinary
          Array.from(files).forEach(async (file, index) => {
            try {
              const url = await uploadToCloudinary(file);

              setAttachmentsWithStatus((current) =>
                current.map((item, i) => {
                  // Find the matching uploading file by comparing with the original file
                  if (item.file === file) {
                    return {...item, status: "complete" as const, url};
                  }
                  return item;
                }),
              );
            } catch (error) {
              console.error(`Error uploading file ${file.name}:`, error);

              setAttachmentsWithStatus((current) =>
                current.map((item) => {
                  if (item.file === file) {
                    return {...item, status: "error" as const};
                  }
                  return item;
                }),
              );
            }
          });
        } else {
          alert(validation.message);
        }
      }

      // Reset file input
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    },
    [attachmentsWithStatus],
  );

  const handleAttachmentClick = useCallback(() => {
    if (isQuizMode) return;
    setAttachmentDropdown(!attachmentDropdown);
    setAttachmentSelectedIndex(0);
  }, [isQuizMode, attachmentDropdown]);

  const handleAttachmentOption = useCallback((option: DropdownOption, index: number) => {
    setAttachmentDropdown(false);
    if (option.title === "Upload a file") {
      fileInputRef.current?.click();
    }
  }, []);

  const removeAttachment = useCallback((index: number) => {
    setAttachmentsWithStatus((prev) => prev.filter((_, i) => i !== index));
  }, []);

  // Get file type icon
  const getFileIcon = (file: File) => {
    const fileType = file.type.toLowerCase();
    const fileName = file.name.toLowerCase();

    if (fileType.startsWith("image/")) {
      return null; // Will show image preview instead
    } else if (fileType === "application/pdf" || fileName.endsWith(".pdf")) {
      return <FileText className="w-8 h-8 text-red-500" />;
    } else if (
      fileType.includes("document") ||
      fileName.endsWith(".docx") ||
      fileName.endsWith(".doc")
    ) {
      return <FileText className="w-8 h-8 text-blue-500" />;
    } else {
      return <FileIcon className="w-8 h-8 text-gray-500" />;
    }
  };

  // Generate file preview URL for images
  const getFilePreviewUrl = useCallback((attachment: AttachmentWithStatus) => {
    if (
      attachment.status === "complete" &&
      attachment.url &&
      attachment.file.type.startsWith("image/")
    ) {
      return attachment.url;
    } else if (attachment.file.type.startsWith("image/")) {
      return URL.createObjectURL(attachment.file);
    }
    return null;
  }, []);

  // Cleanup preview URLs when attachments change
  useEffect(() => {
    return () => {
      attachmentsWithStatus.forEach((attachment) => {
        if (attachment.file.type.startsWith("image/")) {
          const url = getFilePreviewUrl(attachment);
          if (url && !attachment.url) {
            // Only revoke object URLs that were created locally, not Cloudinary URLs
            URL.revokeObjectURL(url);
          }
        }
      });
    };
  }, [attachmentsWithStatus, getFilePreviewUrl]);

  // Message operations
  const addThinkingMessage = useCallback(
    (content: string, category: ChatbotMessageType["category"] = "chat") => {
      const thinkingMessage = createMessage({
        newChat,
        conversation_id: sessionID,
        type: "thinking",
        role: "PathAI",
        category,
        content,
      });

      setMessages((prevMessages) => [
        ...filterMessagesByType(prevMessages, "thinking"),
        thinkingMessage,
      ]);
    },
    [newChat, sessionID, setMessages],
  );

  const addErrorMessage = useCallback(
    (content: string) => {
      const errorMessage = createMessage({
        newChat,
        conversation_id: sessionID,
        content,
      });

      setMessages((prevMessages) => [
        ...filterMessagesByContent(prevMessages, THINKING_MESSAGE),
        errorMessage,
      ]);
    },
    [newChat, sessionID, setMessages],
  );

  // Session management
  const ensureSession = useCallback(async () => {
    if (newChat) {
      const session = randomSessionIdGenerator();
      setNewChat(false);
      setSessionID(session);
      return session;
    }
    return sessionID;
  }, [newChat, sessionID, setNewChat, setSessionID]);

  const joinSocketRoom = useCallback(async (chatId: string) => {
    return new Promise<void>((resolve) => {
      socket.emit("join_room", {chat_id: chatId}, () => {
        // user_id: token, will add this later, current api docs doesn't include it
        resolve();
      });
    });
  }, []);

  // Main message sending logic
  const handleSendMessage = useCallback(async () => {
    if (isQuizMode) return;
    if (isUploading) {
      alert("Please wait for all files to finish uploading");
      return;
    }

    const trimmedMessage = inputMessage.trim();
    if (!trimmedMessage && !hasAttachments) return; // Allow sending if there are attachments even without text

    try {
      // Get Cloudinary URLs for completed uploads
      const fileUrls = attachmentsWithStatus
        .filter((a) => a.status === "complete" && a.url)
        .map((a) => ({
          name: a.file.name,
          type: a.file.type,
          size: a.file.size,
          url: a.url!,
        }));

      // Create and add user message
      const userMessage = createMessage({
        // newChat,
        conversation_id: sessionID,
        // role: store.user?.role,
        category: detectMessageCategory(trimmedMessage),
        // internet,
        agentName: "PathAI",
        content: trimmedMessage,
        attachments: fileUrls.length > 0 ? fileUrls : undefined, // Add Cloudinary URLs
      });

      setMessages((prevMessages) => [...prevMessages, userMessage]);

      // Reset input state
      setThinking(true);
      setInputMessage("");
      setRemainingWords(allowedWords);
      setAttachmentsWithStatus([]); // Clear attachments after sending
      // Ensure we have a valid session
      const currentSessionId = await ensureSession();
      // userMessage.conversation_id = currentSessionId;
      await socket.connect();
      // Join socket room
      await socket.emit("join_room", {chat_id: currentSessionId});
      console.log(`sessionId`, currentSessionId);
      // Add thinking indicator
      addThinkingMessage(THINKING_MESSAGE);
      await socket.emit("user_message", userMessage);

      // Send message and handle response (now with Cloudinary URLs)
      // const botResponse = await chatbotChat(userMessage);
    } catch (error) {
      console.error(`Error sending message: ${error}`);
      addErrorMessage(ERROR_MESSAGE);
    } finally {
      setThinking(false);
    }
  }, [
    isQuizMode,
    inputMessage,
    newChat,
    sessionID,
    store.user?.role,
    internet,
    agentName,
    setMessages,
    setThinking,
    setInputMessage,
    setRemainingWords,
    allowedWords,
    ensureSession,
    joinSocketRoom,
    addThinkingMessage,
    addErrorMessage,

    hasAttachments,
    attachments,
    attachmentsWithStatus,
    isUploading,
  ]);

  // Input change handler
  const handleInputMessage = useCallback(
    (e: React.ChangeEvent<HTMLTextAreaElement>) => {
      if (isQuizMode) return;

      const value = e.target.value;
      setInputMessage(value);

      // Handle @ command dropdown
      const {shouldShowDropdown} = parseAtCommand(value);
      setAtDropdown(shouldShowDropdown);
      setSelectedIndex(0);

      // Update word count
      const wordCount = countWords(value);
      setRemainingWords(allowedWords - wordCount);
    },
    [allowedWords, isQuizMode, setInputMessage, setRemainingWords],
  );

  // Dropdown option handler
  const handleDropupOption = useCallback(
    (option: string) => {
      setAtDropdown(false);

      const cursorPos = textareaRef.current?.selectionStart || 0;
      const beforeCursor = inputMessage.substring(0, cursorPos);
      const afterCursor = inputMessage.substring(cursorPos);

      const {lastAtPos} = parseAtCommand(beforeCursor);

      if (lastAtPos !== -1) {
        const newValue = beforeCursor.substring(0, lastAtPos) + "@" + option + " " + afterCursor;
        setInputMessage(newValue);
      } else {
        setInputMessage("@" + option + " " + afterCursor);
      }

      textareaRef.current?.focus();
    },
    [inputMessage, setInputMessage],
  );

  // Keyboard event handler
  const handleKeyPress = useCallback(
    (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
      if (isQuizMode) return;

      if (e.key === "Enter" && !e.shiftKey) {
        e.preventDefault();
        if (atDropdown) {
          handleDropupOption(dropUpOptions[selectedIndex].title);
        } else if (attachmentDropdown) {
          handleAttachmentOption(
            attachmentOptions[attachmentSelectedIndex],
            attachmentSelectedIndex,
          );
        } else if (canSendMessage) {
          handleSendMessage();
        }
      } else if (atDropdown) {
        if (e.key === "ArrowDown") {
          e.preventDefault();
          setSelectedIndex((prev) => (prev + 1) % dropUpOptions.length);
        } else if (e.key === "ArrowUp") {
          e.preventDefault();
          setSelectedIndex((prev) => (prev - 1 + dropUpOptions.length) % dropUpOptions.length);
        } else if (e.key === "Escape") {
          e.preventDefault();
          setAtDropdown(false);
        }
      } else if (attachmentDropdown) {
        if (e.key === "ArrowDown") {
          e.preventDefault();
          setAttachmentSelectedIndex((prev) => (prev + 1) % attachmentOptions.length);
        } else if (e.key === "ArrowUp") {
          e.preventDefault();
          setAttachmentSelectedIndex(
            (prev) => (prev - 1 + attachmentOptions.length) % attachmentOptions.length,
          );
        } else if (e.key === "Escape") {
          e.preventDefault();
          setAttachmentDropdown(false);
        }
      }
    },
    [
      isQuizMode,
      atDropdown,
      attachmentDropdown,
      selectedIndex,
      attachmentSelectedIndex,
      canSendMessage,
      handleSendMessage,
      handleDropupOption,
      handleAttachmentOption,
    ],
  );

  // Visualization handler
  const handleVisualizer = async () => {
    if (isQuizMode) return;

    try {
      addThinkingMessage(VISUALIZING_MESSAGE, "visualization");
      setThinking(true);

      const visualizationResponse = await visualizer(sessionID);

      setMessages((prevMessages) => [
        ...filterMessagesByContent(prevMessages, VISUALIZING_MESSAGE),
        visualizationResponse,
      ]);
    } catch (error) {
      console.error(`Error visualizing: ${error}`);
      const errorMessage = oneChabotMessage({
        newChat,
        conversation_id: sessionID,
        role: "PathAI",
        category: "visualize",
        content: VISUALIZATION_ERROR_MESSAGE,
      });

      setMessages((prevMessages) => [
        ...filterMessagesByContent(prevMessages, VISUALIZING_MESSAGE),
        errorMessage,
      ]);
    } finally {
      setThinking(false);
    }
  };

  // Internet toggle handler
  const handleSetInternet = useCallback(() => {
    if (isQuizMode) return;
    setInternet(!internet);
  }, [isQuizMode, internet]);

  // Highlight patterns for input commands
  const getHighlightPatterns = useMemo(() => {
    if (!inputMessage.startsWith("@")) return [];

    const commandMatch = inputMessage.match(/^(@[a-zA-Z]+)/);
    if (commandMatch && commandMatch[1]) {
      const escapedCommand = commandMatch[1].replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      return [
        {
          pattern: new RegExp(`^${escapedCommand}\\b`, "g"),
          className: "text-blue-500 font-semibold",
        },
      ];
    }
    return [];
  }, [inputMessage]);

  // Render helpers
  const renderButton = (
    icon: React.ReactNode,
    onClick: () => void,
    ariaLabel: string,
    additionalClasses = "",
    tooltip?: string,
  ) => (
    <Tooltip title={tooltip ? tooltip : null} placement="top">
      <button
        disabled={isInputDisabled}
        onClick={onClick}
        className={`chatIconButton group ${additionalClasses} ${
          isQuizMode ? "opacity-50 cursor-not-allowed" : ""
        }`}
        aria-label={ariaLabel}
      >
        {icon}
      </button>
    </Tooltip>
  );

  return (
    <>
      {/* Quiz Mode Overlay */}
      {/* {isQuizMode && showQuiz && (
        <div className="fixed inset-0 bg-white z-40 flex items-center justify-center overflow-y-auto">
          <InlineQuiz sessionId={sessionID} />
        </div>
      )} */}

      {/* Chat Input Container */}
      <div
        className={`fixed bottom-0 left-0 right-0 max-w-xl md:max-w-2xl lg:max-w-3xl mx-auto md:px-4 pb-2 lg:pb-6 ${
          isQuizMode ? "z-50" : ""
        }`}
      >
        <div className="flex flex-col relative border rounded-xl shadow-sm shadow-neutral-100 border-neutral-300 bg-white p-1 lg:p-2">
          {/* File Preview */}
          {hasAttachments && (
            <div className="mb-2 flex flex-row gap-2 flex-wrap">
              {attachmentsWithStatus.map((attachment, index) => (
                <div
                  key={index}
                  className="flex w-fit relative h-full group items-center gap-1 p-1 bg-gray-50 hover:bg-gray-100 rounded-lg border transition-all duration-300 ease-in-out animate-in slide-in-from-top-2 fade-in zoom-in-95"
                >
                  {/* File Preview/Icon */}
                  <div className="flex-shrink-0">
                    {attachment.status === "uploading" ? (
                      <div className="w-12 h-12 flex items-center justify-center">
                        <Loader2 className="w-6 h-6 animate-spin text-blue-500" />
                      </div>
                    ) : attachment.file.type.startsWith("image/") ? (
                      <img
                        src={getFilePreviewUrl(attachment) || ""}
                        alt={attachment.file.name}
                        className="w-12 h-12 object-cover rounded-md"
                      />
                    ) : (
                      <div className="w-12 h-12 flex items-center justify-center">
                        {getFileIcon(attachment.file)}
                      </div>
                    )}
                  </div>

                  {/* File Info */}
                  {attachment.status === "uploading" ? (
                    <div className="flex flex-col justify-center text-xs text-neutral-700 max-w-[80px]">
                      <div className="font-normal truncate" title={attachment.file.name}>
                        {attachment.file.name}
                      </div>
                      <div className="text-gray-500">{formatFileSize(attachment.file.size)}</div>
                    </div>
                  ) : (
                    attachment.status === "error" && (
                      <div className="text-red-500">Upload failed</div>
                    )
                  )}

                  {/* Remove Button */}
                  <button
                    onClick={() => removeAttachment(index)}
                    className="flex-shrink-0 p-1 text-neutral-900 bg-white rounded-full absolute -right-2 -top-2 opacity-0 group-hover:opacity-100 transform scale-90 group-hover:scale-100 translate-x-1 group-hover:translate-x-0 transition-all duration-200 ease-in-out shadow-sm hover:shadow-md hover:bg-gray-50"
                    aria-label="Remove attachment"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              ))}
            </div>
          )}

          {/* Main Input Field */}
          <HighlightedInput
            textareaRef={textareaRef}
            value={inputMessage}
            onChange={handleInputMessage}
            onKeyDown={handleKeyPress}
            disabled={isInputDisabled}
            className="bg-white min-h-10 w-full p-3 outline-none resize-none max-h-[60px]"
            placeholder={isQuizMode ? "Chat is disabled in quiz mode" : "Message PathAI"}
            highlightPatterns={getHighlightPatterns}
          />

          {/* Word Limit Warning */}
          {isWordLimitExceeded && (
            <div className="text-sm text-red-500 absolute bottom-2 right-14 sm:right-20">
              Token limit reached: {remainingWords}/{allowedWords}
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex justify-between items-center pt-2">
            <div className="left flex">
              <div className="relative">
                {renderButton(
                  <Paperclip
                    className={`chatIcon hover:text-logo-primary ${hasAttachments || attachmentDropdown ? "text-logo-primary" : "text-neutral-400"}`}
                  />,
                  handleAttachmentClick,
                  "Upload a file",
                  `${hasAttachments || attachmentDropdown ? "bg-blue-50 hover:bg-blue-100" : "hover:bg-logo-primary/10"}`,
                  undefined,
                )}
                {/* Attachment Dropdown */}
                <GenericDropdown
                  options={attachmentOptions}
                  selectedIndex={attachmentSelectedIndex}
                  onOptionSelect={handleAttachmentOption}
                  position="top"
                  isVisible={attachmentDropdown && !isQuizMode}
                />
              </div>
              {renderButton(
                <GlobeIcon
                  className={`chatIcon hover:text-logo-primary ${internet ? "text-logo-primary" : "text-neutral-400"}`}
                />,
                handleSetInternet,
                "Search the Internet",
                "hover:bg-logo-primary/10",
                "Search the internet",
              )}
            </div>
            {/* <div className="left flex">
              <Tooltip title="Search the Internet" placement="top">
                <button
                  disabled={thinking || mode === "quiz"}
                  onClick={handleVisualizer}
                  className={` chatIconButton group ${internet ? "bg-neutral-700 hover:bg-neutral-700" : "hover:bg-slate-100"} ${mode === "quiz" ? "opacity-50 cursor-not-allowed" : ""
                    }`}
                  aria-label="Visualize"
                >
                  <Wand2 className={`chatIcon ${internet ? "text-white" : "text-neutral-400"}`} />
                </button>
              </Tooltip>
            </div> */}
            <div className="right">
              {renderButton(
                <Send className="chatIcon text-neutral-700" />,
                handleSendMessage,
                "Send Message",
                canSendMessage && !isUploading ? "" : "opacity-50 cursor-not-allowed",
                isUploading ? "Files are uploading..." : "Send message",
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Hidden File Input */}
      <input
        ref={fileInputRef}
        type="file"
        accept={ALLOWED_FILE_TYPES.join(",")}
        onChange={handleAttachment}
        style={{display: "none"}}
        multiple
      />

      {/* Modals and Dropdowns */}
      {/* {showQuiz && !isQuizMode && <QuizModal sessionId={sessionID} />} */}
      {atDropdown && !isQuizMode && (
        <DropUp
          dropUpOptions={dropUpOptions}
          selectedIndex={selectedIndex}
          setSelectedIndex={setSelectedIndex}
          handleDropUpOption={handleDropupOption}
        />
      )}
    </>
  );
});

ChatbotInputField.displayName = "ChatbotInputField";

export default ChatbotInputField;
