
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
    <div className={`font-serif italic text-terracotta ${textSize} flex items-center`}>
      <span className="inline-block mr-2">
        <svg
          width={svgSize}
          height={svgSize}
          viewBox="0 0 24 24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path d="M12 2C9 6 6 9 6 13a6 6 0 0 0 12 0c0-4-3-7-6-11z" fill="#6B8068" />
        </svg>
      </span>
      <span className="text-terracotta">We Flora</span>
    </div>
  );

  return link ? <Link to="/">{logoContent}</Link> : logoContent;
};

export default Logo;
