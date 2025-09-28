"use client";

import { Tooltip } from "@mui/material";
import { motion } from "framer-motion";
import type React from "react";

interface AgentButtonProps {
  title: string;
  icon: React.ReactNode;
  desc: string;
  variant?: "primary" | "secondary" | "outline";
  size?: "sm" | "md" | "lg";
  active?: boolean;
  onClick?: () => void;
}

const AgentButton = ({
  title,
  icon,
  desc,
  variant = "primary",
  size = "md",
  active = false,
  onClick,
}: AgentButtonProps) => {
  // Delegate selection logic to parent; keep this component presentational
  const handleButton = () => {
    onClick?.();
  };

  // Tailwind style variants for button appearance by variant type,
  // applying active state styling where needed.
  const variants = {
    primary: `
      bg-amber-50
      text-amber-800
      border border-amber-700
      hover:bg-amber-100
      active:bg-amber-300
      ${active ? "bg-amber-800 text-white border-transparent" : ""}
    `,
    secondary: "bg-gray-100 hover:bg-gray-200-600 text-gray-800 border border-gray-200",
    outline:
      "bg-transparent hover:bg-amber-50 text-black border border-amber-800 hover:border-amber-200",
  };

  // Tailwind size variants for button
  const sizes = {
    sm: "text-xs py-1.5 px-3 rounded-full",
    md: "text-sm py-2 px-4 rounded-full",
    lg: "text-base py-2.5 px-5 rounded-full",
  };

  // Icon size adjusts based on button size
  const iconSizes = {
    sm: "h-3.5 w-3.5",
    md: "h-4 w-4",
    lg: "h-5 w-5",
  };

  return (
    <Tooltip
      title={desc}
      arrow={true}
      placement="bottom"
      slotProps={{
        tooltip: {
          sx: {
            bgcolor: "rgba(0, 0, 0, 0.8)",
            "& .MuiTooltip-arrow": {
              color: "rgba(0, 0, 0, 0.8)",
            },
            fontWeight: 500,
            fontSize: "0.75rem",
            padding: "6px 10px",
            borderRadius: "4px",
          },
        },
      }}
    >
      <motion.button
        onClick={handleButton}
        className={`relative overflow-hidden ${variants[variant]} ${sizes[size]} font-medium transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-amber-800 focus:ring-opacity-50 active:scale-95 transform shadow-sm hover:shadow-md group`}
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        aria-label={title}
      >
  {/* animated pill overlay (also expand on press) */}
  <span className="absolute inset-0 z-0 w-0 transition-all duration-150 ease-out group-hover:w-full group-active:w-full rounded-full bg-gradient-to-b from-amber-500 to-amber-700 shadow-inner" />

        <div className="relative z-10 flex items-center justify-center gap-2 leading-none">
          <span className={`${iconSizes[size]} flex-shrink-0 flex items-center justify-center rounded-full p-1 border border-amber-700 bg-amber-50 ${active ? "text-white bg-amber-800 border-transparent" : "text-amber-800 group-hover:text-white group-active:text-white"}`}>
            {icon}
          </span>
          <span className={`inline-flex items-center ${active ? "text-white" : "text-amber-800 group-hover:text-white group-active:text-white"}`}>
            {title}
          </span>
        </div>
      </motion.button>
    </Tooltip>
  );
};

export default AgentButton;
