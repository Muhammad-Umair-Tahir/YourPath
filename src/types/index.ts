// Updated this
type Role = "admin" | "user" | "moderator" | "PathAI"; // Roles we are going to assign
// Updated till this

type UserType = {
  id: string;
  appwriteId?: string;
  name: string;
  lastName?: string;
  email: string;
  password: string;
  profilePicture?: string;
  bio?: string;
  department?: string;
  hobbies?: string[];
  role: Role;
  country: string;
  language: string;
  gender: string;
  plan: string;
  degree?: string;
  totalFriends: number;
  institution: string;
  userProfile: string;
  // Updated this
  madeTextRequests: number;
  allowedTextRequests: number;
  madeVisualRequests: number;
  allowedVisualRequests: number;
  // Updated till this
  isVerified: boolean;
  createdAt: Date;
  updatedAt: Date;
};

type FriendType = {
  id: string;
  user_id: string;
  friend_id: UserType;
  isBlocked: boolean;
  createdAt: Date;
  updatedAt: Date;
};

type ChatHistoryType = {
  friendId: string;
  friendName: string;
  friendProfileImage: string;
  lastMessage: string;
  unreadCount: number;
  lastMessageTime: Date;
};

type MessageType = {
  id: string;
  fromId: string;
  toId: string;
  content: string;
  createdAt: Date;
  read: boolean;
};

type FriendRequestType = {
  id: string;
  requestedToUser: UserType;
  requestedFromUser: UserType;
  createdAt: Date;
  updatedAt: Date;
};

type StateType = {
  user: UserType | null;
  userName: string;
  email: string;
  open: boolean;
  reglo: boolean;
  department: string;
  offset: number;
  totalData: number;
  isLoading: boolean;
  error: string | null;
  messages: MessageType[];
  selectedChat: ChatHistoryType | null;
  friendProfile: boolean;
  chats: ChatHistoryType[];
  setChats: (chats: ChatHistoryType[]) => void;
  setUser: (user: UserType) => void;
  setUserName: (name: string) => void;
  setEmail: (email: string) => void;
  setTotalData: (total: number) => void;
  setDepartment: (dept: string) => void;
  setOffset: () => void;
  setOpen: () => void;
  setReglo: () => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  setMessages: (newMessages: MessageType[] | ((prev: MessageType[]) => MessageType[])) => void;
  setSelectedChat: (selectedChat: ChatHistoryType | null) => void;
  setFriendProfile: (settingfriendProfile: boolean) => void;
};

type FriendRequestCardProps = {
  friendRequest: FriendRequestType;
  handleAccept: (requestId: string, setLoading: (loading: boolean) => void) => void;
  handleReject: (requestId: string, setLoading: (loading: boolean) => void) => void;
};

type InterestCardProps = {
  user: UserType;
  sendFriendRequest: (userId: string, setLoading: (loading: boolean) => void) => void;
};
type ChatHistoryCardProps = {
  chat: ChatHistoryType;
  setSelectedChat?: (chat: ChatHistoryType) => void;
};
type ChatMessagesProps = {
  messages: MessageType[];
};

type SupportType = {
  category: string;
  subject: string;
  description: string;
};

// Define the Message interface for chatbot and user messages
type ChatbotMessageType = {
  role?: Role;
  content?: string;
  prompt?: string;
  visualization?: string;
};

type ChatbotChatType = {
  thinking: boolean;
  remainingWords: number;
  messages: ChatbotMessageType[];
  inputMessage: string;
  allowedWords: number;
  setThinking: (thinking: boolean) => void;
  setRemainingWords: (remainingWords: number) => void;
  // This line is the key change - allowing messages to be either an array or a function
  setMessages: (
    messages: ChatbotMessageType[] | ((prevMessages: ChatbotMessageType[]) => ChatbotMessageType[]),
  ) => void;
  setInputMessage: (inputMessage: string) => void;
};

type MainChatProps = {
  updateLastMessage: (chatId: string, lastMessage: string, lastMessageTime: Date) => void;
};

type Card = {
  id: number;
  title: string;
  content: string;
  description: string; // Added detailed description for text section
};

export type {
  Card,
  Role,
  UserType,
  FriendRequestType,
  FriendType,
  MessageType,
  ChatHistoryType,
  StateType,
  FriendRequestCardProps,
  InterestCardProps,
  ChatHistoryCardProps,
  ChatMessagesProps,
  SupportType,
  ChatbotMessageType,
  ChatbotChatType,
  MainChatProps,
};
