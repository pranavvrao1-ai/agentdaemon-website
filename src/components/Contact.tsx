import { ArrowUpRight } from "lucide-react";
import { contact, site } from "@/content/site";
import { Reveal } from "./Reveal";

export function Contact() {
  return (
    <section className="section contact" id="contact" aria-labelledby="contact-title">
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
