import { contact, site } from "@/content/site";

export function Contact() {
  return (
    <section className="section" id="contact" aria-labelledby="contact-title">
      <div className="wrap contact__grid">
        <p className="label">{contact.label}</p>
        <div>
          <h2 id="contact-title" className="sr-only">{contact.title}</h2>
          <a className="contact__mail" href={`mailto:${site.email}`}>{site.email}</a>
          <div className="contact__meta">
            <p>
              {contact.text} {site.location}.
            </p>
            <p>{contact.note}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
