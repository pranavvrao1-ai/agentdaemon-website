import type { ReactNode } from "react";
import { ArrowUpRight } from "lucide-react";

/** A link to one of the product sites, with an arrow that says "this leaves the page". */
export function External({ href, children, className }: { href: string; children: ReactNode; className?: string }) {
  return (
    <a className={className} href={href} rel="noopener">
      {children}
      <ArrowUpRight size={16} aria-hidden="true" />
    </a>
  );
}
