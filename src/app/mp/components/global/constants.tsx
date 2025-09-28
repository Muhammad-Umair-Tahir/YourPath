import {Role, StateType} from "@/types";
import {
  Bot,
  Users2,
  User2,
  MessagesSquare,
  History,
  BotIcon,
  MessageCirclePlus,
} from "lucide-react";

import Cookies from "js-cookie";
import toast from "react-hot-toast";
import {CodeIcon, NewtonIcon, SatIcon} from "../CopyButton";

// Types
interface sideNavigationType {
  title: string;
  icon: React.ReactNode;
  href: string;
}

// Sidebar Navigation
export const sideNavigation: sideNavigationType[] = [
  {title: "YourPath", icon: <Bot className="icon-color" />, href: "/mp/chatbot"},
  {
    title: "Student Matching Platform",
    icon: <Users2 className="icon-color" />,
    href: "/mp/matching_platform",
  },
  {title: "Messages", icon: <MessagesSquare className="icon-color" />, href: "/mp/messages"},
];

export const navLinks = [
  {
    title: "New Chat",
    icon: MessageCirclePlus,
  },
  {
    title: "Chat History",
    icon: History,
  },
];

// Profile dropdown links
export const profileDropdownLinks = [
  {
    title: "My Profile",
    href: "/mp/profile",
    icon: <User2 className="text-neutral-500 size-5 mr-3" />,
  },
];

// Setting links
export const settings = [
  {
    title: "Support",
  },
  {
    title: "Billing",
  },
];
export type AgentType = {
  title: string;
  icon: React.ComponentType<React.SVGProps<SVGSVGElement>>;
  desc: string;
  sampleMessages: {title: string}[];
}[];
export const agents: AgentType = [
  {
    title: "Primary",
    icon: BotIcon,
    desc: "A friendly AI tutor — explains ideas simply, shows examples, and gives short practice questions.",
    sampleMessages: [
      {title: "Can you explain what a fraction is with simple examples?"},
      {title: "Tell a short illustrated story about the Mughal Empire that a 5th grader can understand."},
      {title: "Describe how plants make food (photosynthesis) in simple words."},
      {title: "Give me a short reading comprehension question with answers for practice."},
    ],
  },
  {
    title: "Secondary",
    icon: NewtonIcon,
    desc: "A clear, exam-focused tutor — explains concepts, shows worked examples, and provides practice problems.",
    sampleMessages: [
      {title: "Explain Newton's second law and solve a simple force/mass/acceleration problem."},
      {title: "Outline basic atomic structure and an example of a simple chemical reaction."},
      {title: "Describe the structure of a plant and how cells differ from animal cells."},
      {title: "Give a few algebra practice problems (linear equations) with step-by-step solutions."},
    ],
  },
  {
    title: "Higher",
    icon: CodeIcon,
    desc: "An advanced coding tutor for college and university students — helps with algorithms, data structures, debugging, system design, and project-level guidance.",
    sampleMessages: [
      {title: "Explain quicksort and show a code example with time complexity analysis."},
      {title: "Help me debug a Python data-processing script and suggest performance improvements."},
      {title: "Outline how to design a basic web service and the components involved (frontend, backend, DB)."},
      {title: "Provide a short introduction to statistical hypothesis testing with a simple example."},
    ],
  },
];

// When the session is expired, this function is called
export const removingToken = () => {
  toast.error("Session expired! Please login again.", {
    duration: 5000,
    position: "bottom-right",
  });
  Cookies.remove("serviceToken");
  location.reload();
};

// Getting user type to put limitation
export const getUserType = (store: StateType, request: string) => {
  const user = store.user;

  switch (user?.role) {
    case "user":
      if (request === "chat") {
        if (user.madeTextRequests == user.allowedTextRequests) {
          return false;
        }
        user.madeTextRequests += 1;
        return true;
      } else if (request === "visualize") {
        if (user.madeVisualRequests == user.allowedVisualRequests) {
          return false;
        }
        user.madeVisualRequests += 1;
        return true;
      }

    default:
      return true;
  }
};

export const dropUpOptions = [
  {
    title: "quiz",
    desc: "Generate quiz questions",
  },
  // {
  //   title: "visualize",
  //   desc: "Stuck? Let AI explain visually",
  // },
];

// Get initials from username
export const getInitials = (userName: string) => {
  if (!userName) return "";

  const names = userName.split(" ");
  if (names.length > 1) {
    return `${names[0][0]}${names[1][0]}`.toUpperCase();
  }
  return userName[0].toUpperCase();
};

// Generate a consistent color based on username
export const generateColor = (name: string) => {
  const colors = [
    // Amber/cream-first palette for avatars (keeps good contrast)
    "bg-amber-50 text-amber-700",
    "bg-amber-100 text-amber-800",
    "bg-amber-200 text-amber-900",
    "bg-amber-300 text-amber-900",
    "bg-amber-600 text-white",
    "bg-amber-400 text-amber-900",
  ];

  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }

  return colors[Math.abs(hash) % colors.length];
};

export const generateSessionId = () => {
  return `${Date.now()}-${Math.floor(Math.random() * 10000)}`;
};

export const oneChabotMessage = ({
  newChat,
  conversation_id,
  role,
  category,
  agentName,
  content,
  internet,
  visualization,
}: {
  newChat: boolean;
  conversation_id: string | undefined;
  role: Role;
  category: string;
  agentName?: string;
  content?: string;
  internet?: boolean;
  visualization?: string;
}) => {
  const date = new Date();
  const message = {
    newChat: newChat,
    conversation_id: conversation_id,
    role: role,
    category: category,
    agentName: agentName,
    content: content,
    internet: internet,
    visualization: visualization,
    createdAt: date,
    updatedAt: date,
  };
  return message;
};

export const createChatAlert = ({
  conversation_id,
  alertType,
  title,
  message,
  score,
}: {
  conversation_id: string | undefined;
  alertType: "success" | "error" | "warning" | "info" | "quiz-complete" | "quiz-cancel";
  title?: string;
  message: string;
  score?: string;
}) => {
  const date = new Date();
  return {
    conversation_id: conversation_id,
    type: "alert",
    alertType: alertType,
    category: "system",
    title: title,
    content: message,
    score: score,
    createdAt: date,
    updatedAt: date,
  };
};
