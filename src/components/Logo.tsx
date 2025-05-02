
import React from "react";
import { Link } from "react-router-dom";

interface LogoProps {
  size?: "small" | "medium" | "large";
  link?: boolean;
}

const Logo: React.FC<LogoProps> = ({ size = "medium", link = true }) => {
  const logoContent = (
    <div className={`font-serif font-bold text-terracotta ${
      size === "small" ? "text-xl" : size === "large" ? "text-4xl" : "text-2xl"
    }`}>
      <span className="inline-block mr-1">
        <svg
          width={size === "small" ? "18" : size === "large" ? "30" : "24"}
          height={size === "small" ? "18" : size === "large" ? "30" : "24"}
          viewBox="0 0 24 24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M12 2C6.48 2 2 6.48 2 12C2 17.52 6.48 22 12 22C17.52 22 22 17.52 22 12C22 6.48 17.52 2 12 2ZM12 20C7.59 20 4 16.41 4 12C4 7.59 7.59 4 12 4C16.41 4 20 7.59 20 12C20 16.41 16.41 20 12 20Z"
            fill="#C35A38"
          />
          <path
            d="M14.88 11.53L16.29 10.12C15.54 9.37 14.55 8.88 13.46 8.76C15.55 8.28 17 6.43 17 4.24C17 4.1 16.96 4 16.82 4H15.24C15.1 4 15 4.1 15 4.24C15 5.3 14.54 6.27 13.76 6.97C13.36 7.34 12.69 7.96 12 7.96C11.31 7.96 10.64 7.34 10.24 6.97C9.46 6.27 9 5.3 9 4.24C9 4.1 8.9 4 8.76 4H7.18C7.04 4 7 4.1 7 4.24C7 6.43 8.45 8.28 10.54 8.76C9.45 8.88 8.46 9.37 7.71 10.12L9.12 11.53C9.42 11.24 9.77 11 10.17 10.86C10.85 10.61 11.4 10.5 12 10.5C12.6 10.5 13.15 10.61 13.83 10.86C14.23 11 14.58 11.24 14.88 11.53Z"
            fill="#C35A38"
          />
          <path
            d="M12 14C10.9 14 10 14.9 10 16C10 17.1 10.9 18 12 18C13.1 18 14 17.1 14 16C14 14.9 13.1 14 12 14Z"
            fill="#C35A38"
          />
        </svg>
      </span>
      WhySo_Crafty
    </div>
  );

  return link ? <Link to="/">{logoContent}</Link> : logoContent;
};

export default Logo;
