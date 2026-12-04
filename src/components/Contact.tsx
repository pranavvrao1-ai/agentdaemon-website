"use client";

import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { ContactArchDynamic } from "@/components/3d/DynamicScenes";
import { contact, site } from "@/content/site";

export function Contact() {
  return (
    <section id="contact" className="section-band contact-band" aria-labelledby="contact-title">
      <div className="contact-bg-3d" aria-hidden="true">
        <ContactArchDynamic />
      </div>

      <div className="container contact-inner">
        <div className="contact-content">
          <span className="chapter-code">05 // DIRECT LINE</span>
          <h2 id="contact-title" className="contact-heading">
            {contact.title}
          </h2>
          <p className="contact-lead">{contact.text}</p>

          <div className="contact-actions">
            <a href={`mailto:${site.email}`} className="btn-primary">
              <span>{site.email}</span>
              <ArrowUpRight size={16} aria-hidden="true" />
            </a>
            <Link href="/about" className="btn-ghost">
              <span>Meet the founders</span>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
