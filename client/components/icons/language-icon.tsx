import type { SVGProps } from "react";

type LanguageIconProps = SVGProps<SVGSVGElement> & {
  language: string;
};

export function LanguageIcon({
  language,
  className,
  ...props
}: LanguageIconProps) {
  const normalizedLanguage = language.trim().toLowerCase();

  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      role="img"
      aria-label={`${language} icon`}
      className={className}
      {...props}
    >
      {normalizedLanguage === "python" || normalizedLanguage === "py" ? (
        <>
          <rect x="1" y="1" width="22" height="22" rx="6" fill="#3776AB" />
          <path
            d="M6 16.8h5.3c1.2 0 1.8-.6 1.8-1.6v-1.5H9.4c-1.7 0-2.8-1-2.8-2.6V9.8c0-1.5 1.2-2.6 2.8-2.6h1.2V5.8H8.9c-1.8 0-2.9 1-2.9 2.7v8.3Z"
            fill="#FFD343"
          />
          <path
            d="M18 7.2h-5.3c-1.2 0-1.8.6-1.8 1.6v1.5h3.7c1.7 0 2.8 1 2.8 2.6v1.3c0 1.5-1.2 2.6-2.8 2.6h-1.2v1.4h1.7c1.8 0 2.9-1 2.9-2.7V7.2Z"
            fill="#FFD343"
          />
          <circle cx="9.3" cy="8.7" r=".65" fill="#3776AB" />
          <circle cx="14.7" cy="15.3" r=".65" fill="#3776AB" />
        </>
      ) : normalizedLanguage === "java" ? (
        <>
          <path
            d="M9 5.5c1-1 .9-1.8.1-2.6M13 5.5c1-1 .9-1.8.1-2.6M17 5.5c1-1 .9-1.8.1-2.6"
            stroke="#F89820"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
          <path
            d="M5 9h12l-.8 8a3 3 0 0 1-3 2.7H8.8A3 3 0 0 1 5.8 17L5 9Z"
            fill="#5382A1"
          />
          <path
            d="M17 10h1.3a2.2 2.2 0 0 1 0 4.4h-1.7M4 21h15"
            stroke="#5382A1"
            strokeWidth="1.7"
            strokeLinecap="round"
          />
        </>
      ) : normalizedLanguage === "javascript" ||
        normalizedLanguage === "js" ? (
        <>
          <rect x="1" y="1" width="22" height="22" rx="5" fill="#F7DF1E" />
          <text
            x="12"
            y="16.5"
            fill="#111111"
            fontSize="9"
            fontWeight="700"
            textAnchor="middle"
            fontFamily="Arial, sans-serif"
          >
            JS
          </text>
        </>
      ) : (
        <>
          <rect
            x="1"
            y="1"
            width="22"
            height="22"
            rx="6"
            fill="var(--muted)"
          />
          <text
            x="12"
            y="16"
            fill="var(--foreground)"
            fontSize="9"
            fontWeight="600"
            textAnchor="middle"
            fontFamily="Arial, sans-serif"
          >
            {language.trim().slice(0, 2).toUpperCase() || "?"}
          </text>
        </>
      )}
    </svg>
  );
}
