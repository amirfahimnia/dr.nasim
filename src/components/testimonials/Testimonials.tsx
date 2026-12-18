import { getTranslations } from "next-intl/server";

import { Container } from "@/design-system/ui/Container";
import { QuoteIcon } from "@/design-system/icons";

interface Testimonial {
  quote: string;
  name: string;
  role: string;
}

export async function Testimonials() {
  const t = await getTranslations("Testimonials");
  const items = (t.raw("items") as Testimonial[]) ?? [];

  /* The track holds two identical groups so the loop is seamless; the second
     copy is hidden from assistive tech to avoid reading every quote twice. */
  const group = (duplicate: boolean) => (
    <div
      className="testimonials__group"
      aria-hidden={duplicate || undefined}
      key={duplicate ? "duplicate" : "primary"}
    >
      {items.map((item, idx) => (
        <figure className="testimonials__card" key={`${duplicate}-${idx}`}>
          <QuoteIcon
            size={18}
            className="testimonials__quote-icon"
            strokeWidth={1.6}
          />
          <blockquote className="testimonials__quote">
            <p>&ldquo;{item.quote}&rdquo;</p>
          </blockquote>
          <figcaption className="testimonials__byline">
            <span className="testimonials__author-name">{item.name}</span>
            <span className="testimonials__author-sep" aria-hidden>
              ·
            </span>
            <span className="testimonials__author-role">{item.role}</span>
          </figcaption>
        </figure>
      ))}
    </div>
  );

  return (
    <section
      id="reviews"
      className="testimonials"
      aria-labelledby="testimonials-title"
    >
      <Container>
        <header className="testimonials__header">
          <p className="testimonials__eyebrow">
            <span className="testimonials__eyebrow-rule" />
            {t("eyebrow")}
            <span className="testimonials__eyebrow-rule" />
          </p>
          <h2 id="testimonials-title" className="testimonials__title">
            {t("title")}
          </h2>
          <p className="testimonials__subtitle">{t("subtitle")}</p>
        </header>
      </Container>

      <div className="testimonials__marquee">
        <div className="testimonials__track">
          {group(false)}
          {group(true)}
        </div>
      </div>
    </section>
  );
}
