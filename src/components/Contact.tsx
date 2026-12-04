import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { contact, site } from "@/content/site";

export function Contact() {
  return (
    <section id="contact" className="chapter chapter--wide contact" data-chapter="quiet" aria-labelledby="contact-title">
      <div className="wrap">
        <p className="kicker reveal">
          <span>07</span>
          <span>Direct line</span>
        </p>
        <h2 id="contact-title" className="contact__title reveal">{contact.title}</h2>
        <p className="lead reveal">{contact.text} Write to us and it reaches the founders.</p>
        <div className="contact__actions reveal">
          <a className="contact__mail" href={`mailto:${site.email}`}>
            {site.email} <ArrowUpRight size={28} aria-hidden="true" />
          </a>
          <Link className="btn btn--line" href="/about">Meet the founders</Link>
        </div>
      </div>
    </section>
  );
}
