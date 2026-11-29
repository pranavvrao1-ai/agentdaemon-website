"use client";

import { ArrowUpRight } from "lucide-react";
import { contact, site } from "@/content/site";
import { Reveal } from "./Reveal";
import { ContactArchDynamic } from "./3d/DynamicScenes";

export function Contact() {
  return (
    <section className="section contact contact--3d" id="contact" aria-labelledby="contact-title">
      <div className="contact__stage" aria-hidden="true">
        <ContactArchDynamic />
        <div className="contact__scrim" />
      </div>
      <Reveal className="wrap contact__inner">
        <h2 id="contact-title" className="h-lg">{contact.title}</h2>
        <p className="lead">{contact.text}</p>
        <a className="mail" href={`mailto:${site.email}`}>
          {site.email}
          <ArrowUpRight size={22} aria-hidden="true" />
        </a>
      </Reveal>
    </section>
  );
}
