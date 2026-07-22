import Link from "next/link";

type AppLinkProps = {
  href: string;
  children: React.ReactNode;
  variant?: "primary" | "secondary" | "ghost";
};

export function AppLink({ href, children, variant = "secondary" }: AppLinkProps) {
  return <Link className={`button button-${variant}`} href={href}>{children}</Link>;
}
