
import React from "react";
import { Link } from "react-router-dom";

interface LogoProps {
  size?: "small" | "medium" | "large";
  link?: boolean;
}

const Logo: React.FC<LogoProps> = ({ size = "medium", link = true }) => {
  const logoSizes = {
    small: {
      textSize: "text-xl",
      svgSize: "18"
    },
    medium: {
      textSize: "text-2xl",
      svgSize: "24"
    },
    large: {
      textSize: "text-4xl",
      svgSize: "30"
    }
  };

  const { textSize, svgSize } = logoSizes[size];

  const logoContent = (
    <div className={`font-serif font-bold text-terracotta ${textSize} flex items-center`}>
      <span className="inline-block mr-2">
        <svg
          width={svgSize}
          height={svgSize}
          viewBox="0 0 24 24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M12 2C6.48 2 2 6.48 2 12C2 17.52 6.48 22 12 22C17.52 22 22 17.52 22 12C22 6.48 17.52 2 12 2Z"
            fill="#321414"
            fillOpacity="0.1"
          />
          <path
            d="M12 4C7.59 4 4 7.59 4 12C4 16.41 7.59 20 12 20C16.41 20 20 16.41 20 12C20 7.59 16.41 4 12 4Z"
            stroke="#321414"
            strokeWidth="1.5"
          />
          <path
            d="M15 9C15 7.34 13.66 6 12 6C10.34 6 9 7.34 9 9C9 10.66 10.34 12 12 12"
            stroke="#321414"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
          <path
            d="M12 12V16"
            stroke="#321414"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
          <path
            d="M12 16H15"
            stroke="#321414"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
        </svg>
      </span>
      <span className="bg-gradient-to-r from-terracotta via-coral to-terracotta bg-clip-text text-transparent">
        WhySo_Crafty
      </span>
    </div>
  );

  return link ? <Link to="/">{logoContent}</Link> : logoContent;
};

export default Logo;
