import type { SVGProps } from "react";

type DevPilotIconProps = SVGProps<SVGSVGElement>;

export function DevPilotIcon({ className, ...props }: DevPilotIconProps) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      aria-hidden="true"
      className={className}
      {...props}
    >
      <rect width="32" height="32" rx="9" fill="var(--primary)" />
      <path
        d="M9.5 8.5h5.25a7.5 7.5 0 0 1 0 15H9.5v-15Z"
        stroke="var(--primary-foreground)"
        strokeWidth="2.25"
        strokeLinejoin="round"
      />
      <path
        d="m13 19 9-9-2.5 10-2.75-4L13 19Z"
        fill="var(--primary-foreground)"
        stroke="var(--primary-foreground)"
        strokeWidth="1.25"
        strokeLinejoin="round"
      />
    </svg>
  );
}
