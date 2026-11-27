import Link from "next/link";

export interface BackLinkProps {
  label: string;
  href: string;
  className?: string;
}

/** Gold chevron back link (design BackLink — #8A6520, 13px/600). */
export const BackLink = ({ label, href, className }: BackLinkProps) => (
  <Link
    href={href}
    className={className}
    style={{
      display: "inline-flex",
      alignItems: "center",
      gap: "8px",
      background: "transparent",
      border: "none",
      padding: 0,
      fontSize: "13px",
      fontWeight: 600,
      color: "#8A6520",
      cursor: "pointer",
      marginBottom: "14px",
      textDecoration: "none",
    }}
  >
    <svg
      width="15"
      height="15"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M19 12H5M11 18l-6-6 6-6" />
    </svg>
    {label}
  </Link>
);

export default BackLink;