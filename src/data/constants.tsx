import {
  MessageSquare,
  Home,
  BookOpen,
  Heart,
  Users,
  FileText,
  Briefcase,
  PenTool,
  BarChart2,
  Calendar,
  Book,
} from "lucide-react";
import pla from "../assets/images/AllFeatures/pla.webp";
import aibr from "../assets/images/AllFeatures/aibr.webp";
import aih from "../assets/images/AllFeatures/aih.webp";
import ait from "../assets/images/AllFeatures/ait.webp";
import blog from "../assets/images/AllFeatures/blog.webp";
import chatbot from "../assets/images/AllFeatures/chatbot.webp";
import events from "../assets/images/AllFeatures/events.webp";
import hostels from "../assets/images/AllFeatures/hostels.webp";
import job from "../assets/images/AllFeatures/job.webp";
import sco from "../assets/images/AllFeatures/sco.webp";
import sta from "../assets/images/AllFeatures/sta.webp";
import {Card} from "@/types";
import axios from "axios";

export const NavItems = [
  {
    label: "Home",
    href: "/",
  },
  {
    label: "About",
    href: "/#about",
  },
  {
    label: "Features",
    href: "/features",
  },
  {
    label: "Pricing",
    href: "/pricing",
  },
  // {
  //   label: "Blogs",
  //   href: "/redirect",
  // },
  {
    label: "Meet Our Team",
    href: "/team",
  },
];

export const HomeHeroContent = {
  title1: "Your Personalized",
  title2: "Learning Companion",
  description:
    "MyPath is your personalized education companion, guiding students from Grade 9 to PhD with AI-powered tools. Whether you need learning support, mental wellness resources, accommodation details, or career-building features, MyPath is here to help you succeed at every step of your journey. Together, we pave the way to a brighter future.",
  Button1: "Book a Demo",
  Button2: "Join Waitlist",
};

const styles = {
  icons: {
    width: "5em",
    height: "5em",
  },
  socialIcons: {
    width: "2.5em",
    height: "2.5em",
  },
};

export const AboutHeroContent = {
  title: "Partnering for Innovation and Trust",
  acheivement: [
    {
      image: pla,
      id: 1,
      name: "Client 1",
    },
    {
      image: pla,
      id: 2,
      name: "Client 2",
    },
    {
      image: pla,
      id: 3,
      name: "Client 3",
    },
    {
      image: pla,
      id: 4,
      name: "Client 4",
    },
    {
      image: pla,
      id: 5,
      name: "Client 5",
    },
    {
      image: pla,
      id: 6,
      name: "Client 6",
    },
    {
      image: pla,
      id: 7,
      name: "Client 7",
    },
    {
      image: pla,
      id: 8,
      name: "Client 8",
    },
  ],
};

export const featureContent = {
  featureTitle: "Features",
  mainHeading: "Features That Boost Your Productivity",
  subHeading: "And Features That Foster Collaboration and Success",
  feature: [
    {
      title: "Subject Specific AI Tutor",
      description:
        "Instant, structured help for Math, Physics, Coding, SAT, and A/O Levels. Tutors provide step by step explanations, not just answers.",
      icon: <MessageSquare style={styles.icons} />,
      img: chatbot,
    },
    {
      title: "Interactive Videos & Animations",
      description: "Real-time, AI-generated animated explanations for complex concepts.",
      icon: <Users style={styles.icons} />,
      img: sco,
    },
    {
      title: "GeoGebra Simulations (Coming Soon)",
      description: "Interactive math and physics simulations to visualize concepts dynamically.",
      icon: <BookOpen style={styles.icons} />,
      img: pla,
    },
    {
      title: "Adaptive Learning Paths",
      description:
        "AI tracks progress, identifies weak areas, and recommends custom learning journeys.",
      icon: <Heart style={styles.icons} />,
      img: aih,
    },
    {
      title: "Study Hub (Coming Soon)",
      description: "Upload your notes and get AI generated summaries, quizzes, and revision help.",
      icon: <FileText style={styles.icons} />,
      img: aibr,
    },
    {
      title: "Voice Support in Local Languages",
      description: "Learn in your preferred language for better understanding.",
      icon: <Briefcase style={styles.icons} />,
      img: job,
    },

    {
      title: "Events Happening",
      description: "A platform where we'll keep you posted regarding events going on near you.",
      icon: <Calendar style={styles.icons} />,
      img: events,
    },
  ],
};

export const AboutContent = {
  featureTitle: "About Us",
  mainHeading: "Your AI Tutor for Math, Physics & Coding.",
  subHeading:
    "MyPath helps you learn tough subjects with easy explanations, smart videos, and your own AI tutor, so you can study better, faster, and with confidence.",
};

export const benchmarkContent = {
  // featureTitle: "Benchmark",
  mainHeading: "Compare with Other AI Tools",
  subHeading: "See how we stack up again popular AI assistants in the markets.",
  items: [
    {
      agent: "myPath",
      pricing: "$5/month",
      speed: "Fast",
      accuracy: "High",
      support: "24/7",
      bestFor: "Students & Developers",
    },
    {
      agent: "GPT-4",
      pricing: "$20/month",
      speed: "Fast",
      accuracy: "Very High",
      support: "Limited",
      bestFor: "Advanced Users",
    },
    {
      agent: "Claude 3",
      pricing: "Free/Paid",
      speed: "Moderate",
      accuracy: "High",
      support: "Basic",
      bestFor: "Writers",
    },
    {
      agent: "Gemini",
      pricing: "Free",
      speed: "High",
      accuracy: "Premium",
      support: "Google Help",
      bestFor: "General Use",
    },
  ],
};

export const quickLinks = [
  {
    title: "Try MyPath",
    href: "/mp",
  },
  {
    title: "Privacy Policy",
    href: "privacy-policy",
  },
  {
    title: "Terms & Conditions",
    href: "terms&Conditions",
  },
];

export const pricingPlans = [
  {
    title: "Chill Plan",
    price: 0,
    features: [
      "ChatBot (15 requests/day)",
      "1 video/day",
      "3 quizes/day",
      "Deep Thinking",
      "Internet Access",
      "Subject Specific AI Tutor",
    ],
    buttonText: "Get Started",
  },
  {
    title: "Exam Plan",
    price: 1500,
    features: [
      "All the Features",
      "5 videos/day",
      "Unlimited quizes/day",
      "Deep Thinking",
      "Internet Access",
    ],
    buttonText: "Get Started",
    highlighted: true,
    recommended: true,
  },
  {
    title: "Institutional Plan",
    features: [
      "Bulk access to AI Tutors for Math, Physics & Coding",
      "Central dashboard to manage student progress",
      "API integration into school platforms",
      "Curriculum-aligned content & progress tracking",
    ],
    buttonText: "Contact Us",
  },
];
export const BannerContent = [
  {
    title: "Facebook",
    image: "/assets/images/socials/facebook.svg",
    href: "https://www.facebook.com/profile.php?id=61566506248800",
  },
  {
    title: "Instagram",
    image: "/assets/images/socials/instagram.svg",
    href: "https://www.instagram.com/mypath_ai",
  },
  {
    title: "YouTube",
    image: "/assets/images/socials/youtube.svg",
    href: "https://www.youtube.com/@mypathai",
  },
  {
    title: "LinkedIn",
    image: "/assets/images/socials/linkedin.svg",
    href: "https://www.linkedin.com/company/mypathai",
  },
];
export const slider = [
  {
    key: "Maths",
    title: "What's the best way to teach someone about momentum?",
    description: "Give them a push 🫸! Similarly, let MyPath give your studies a little push.",
    buttonText: "Try MyPath!",
    images: [
      "/assets/images/hero/physics/PI.svg",
      "/assets/images/hero/physics/ALPHA.svg",
      "/assets/images/hero/physics/LAMBDA.svg",
      "/assets/images/hero/physics/SIGMA.svg",
    ],
  },
  {
    key: "Physics",
    title: "π π ka hisaab loun ga",
    description: "Hisaab seekhny ky baad😉",
    buttonText: "Try MyPath!",
    images: [
      "/assets/images/hero/physics/PI.svg",
      "/assets/images/hero/physics/ALPHA.svg",
      "/assets/images/hero/physics/LAMBDA.svg",
      "/assets/images/hero/physics/SIGMA.svg",
    ],
  },
  {
    key: "CompSci",
    title: "HTML, CSS seekh kr khud ko Web Developer samajhnay walon!",
    description: "MyPath pr ao, aur actual mein Web Development seekho!",
    buttonText: "Try MyPath!",
    images: [
      "/assets/images/hero/physics/PI.svg",
      "/assets/images/hero/physics/ALPHA.svg",
      "/assets/images/hero/physics/LAMBDA.svg",
      "/assets/images/hero/physics/SIGMA.svg",
    ],
  },
];

export const cards: Card[] = [
  {
    id: 1,
    title: "Personalized AI Chatbot",
    content:
      "This is the content for card one. When selected, this card expands to take more space.",
    description:
      "Meet your always-available study buddy! Whether you're stuck on a tricky equation or need a step-by-step breakdown, our AI tutor adapts to your learning style and explains concepts in a way that makes sense to you. No more confusion, no more wasted time—just instant, expert help whenever you need it.",
  },
  {
    id: 2,
    title: "Visualization",
    content: "This is the content for card two. Click to select this card.",
    description:
      "Some things are just easier to grasp when you can see them. That’s why our AI brings your learning to life with interactive visualizations, diagrams, and step-by-step animations. Whether it’s a tricky physics concept or a complex math problem, see it unfold right in front of you for deeper understanding.",
  },
  {
    id: 3,
    title: "Interactive Quizzes",
    content: "This is the content for card three. Click to select this card.",
    description:
      "Forget generic quizzes that don’t match what you actually need to practice! Our AI chatbot generates personalized quizzes based on your progress, helping you reinforce weak areas and build confidence. Get real-time feedback and watch yourself improve with every question!",
  },
];

export const getUserLocation = async () => {
  const res = await axios.get("https://ipinfo.io/json?token=5755adbf32fc7b");
  if (res.status === 200) {
    return res.data;
  }
};

export const getUSDPrice = async (amount: number) => {
  const res = await axios.get(
    `https://v6.exchangerate-api.com/v6/d98e121f0841ca92e1727c1a/pair/PKR/USD/${amount}`,
  );
  if (res.status === 200) {
    return res.data;
  }
};
