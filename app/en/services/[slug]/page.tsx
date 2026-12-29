import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { servicesEn as services, getServiceBySlugEn as getServiceBySlug } from "@/lib/services.en";
import { alternatesFor } from "@/lib/i18n";

type Props = { params: Promise<{ slug: string }> };

const serviceImages: Record<string, { src: string; position: string }> = {
  "acne":                  { src: "/images/servicios/acne.webp",                  position: "center 20%" },
  "toxina-botulinica":     { src: "/images/servicios/toxina-botulinica.webp",     position: "center 30%" },
  "acido-hialuronico":     { src: "/images/servicios/acido-hialuronico.webp",     position: "center 40%" },
  "laser-co2":             { src: "/images/servicios/laser-co2.webp",             position: "center 35%" },
  "alopecia":              { src: "/images/servicios/alopecia.webp",              position: "center 30%" },
  "peeling-quimico":       { src: "/images/servicios/peeling-quimico.webp",       position: "center 35%" },
  "mesoterapia-capilar":   { src: "/images/servicios/mesoterapia-capilar.webp",   position: "center 40%" },
  "retiro-lunares-lipomas":{ src: "/images/servicios/retiro-lunares-lipomas.webp",position: "center 30%" },
  "depilacion-laser":      { src: "/images/servicios/depilacion-laser.webp",      position: "center 70%" },
  "cosmelan":              { src: "/images/servicios/peeling-quimico.webp",        position: "center 40%" },
  "meline":                { src: "/images/servicios/meline.webp",                position: "center 40%" },
  "sculptra":              { src: "/images/servicios/acido-hialuronico.webp",      position: "center 35%" },
  "juvelook":              { src: "/images/servicios/juvelook.webp",              position: "center" },
};

export async function generateStaticParams() {
  return services.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const service = getServiceBySlug(slug);
  if (!service) return { title: "Service not found" };

  return {
    title: `${service.title} in Bogotá`,
    description: service.shortDescription,
    keywords: service.keywords,
    alternates: alternatesFor(`/servicios/${slug}`, "en"),
    openGraph: {
      title: `${service.title} in Bogotá | Dr. Alejandra Téllez`,
      description: service.shortDescription,
      url: `https://alejandratellezderma.com/en/services/${slug}`,
    },
  };
}

export default async function ServicePage({ params }: Props) {
  const { slug } = await params;
  const service = getServiceBySlug(slug);
  if (!service) notFound();

  const relatedServices = services
    .filter((s) => service.relatedServices.includes(s.slug))
    .slice(0, 3);

  const img = serviceImages[slug];

  const procedureSchema = {
    "@context": "https://schema.org",
    "@type": "MedicalProcedure",
    name: service.title,
    description: service.description,
    procedureType: "https://health-lifesci.schema.org/MedicalProcedure",
    bodyLocation: "Piel",
    followup: service.aftercare.join(". "),
    preparation: service.process[0],
    recognizingAuthority: {
      "@type": "MedicalOrganization",
      name: "Asociación Colombiana de Dermatología (AsoColDerma)",
    },
  };

  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: service.faq.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: "https://alejandratellezderma.com" },
      { "@type": "ListItem", position: 2, name: "Services", item: "https://alejandratellezderma.com/en/services" },
      { "@type": "ListItem", position: 3, name: service.title, item: `https://alejandratellezderma.com/en/services/${slug}` },
    ],
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(procedureSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />

      {/* ── HERO ── */}
      <section
        style={{
          position: "relative",
          minHeight: "520px",
          display: "flex",
          flexDirection: "column",
          justifyContent: "flex-end",
          overflow: "hidden",
          background: img ? "transparent" : "var(--color-accent)",
        }}
      >
        {/* Foto de fondo */}
        {img && (
          <>
            <Image
              src={img.src}
              alt={service.title}
              fill
              priority
              sizes="100vw"
              style={{ objectFit: "cover", objectPosition: img.position }}
            />
            {/* Gradiente sobre la foto */}
            <div
              style={{
                position: "absolute",
                inset: 0,
                background: "linear-gradient(to bottom, rgba(0,0,0,0.45) 0%, rgba(0,0,0,0.15) 40%, rgba(0,0,0,0.72) 100%)",
              }}
            />
          </>
        )}

        {/* Breadcrumb flotante */}
        <div style={{ position: "absolute", top: 0, left: 0, right: 0 }}>
          <nav className="container-custom" style={{ paddingTop: "1.25rem" }}>
            <ol style={{ display: "flex", alignItems: "center", gap: "0.5rem", fontSize: "0.7rem", color: "rgba(255,255,255,0.6)" }}>
              <li><Link href="/en/" style={{ color: "inherit", textDecoration: "none" }}>Home</Link></li>
              <li>›</li>
              <li><Link href="/en/services" style={{ color: "inherit", textDecoration: "none" }}>Services</Link></li>
              <li>›</li>
              <li style={{ color: "rgba(255,255,255,0.9)" }}>{service.title}</li>
            </ol>
          </nav>
        </div>

        {/* Contenido del hero */}
        <div className="container-custom" style={{ position: "relative", paddingBottom: "3.5rem", paddingTop: "5rem" }}>
          <div style={{ maxWidth: "640px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", marginBottom: "1rem" }}>
              <div style={{ width: "28px", height: "1px", background: "var(--color-gold)" }} />
              <span style={{ fontSize: "0.65rem", fontWeight: 500, letterSpacing: "0.2em", textTransform: "uppercase", color: "rgba(255,255,255,0.7)" }}>
                {service.categoryLabel}
              </span>
            </div>
            <h1
              style={{
                fontFamily: "var(--font-cormorant)",
                fontSize: "clamp(2.5rem, 6vw, 4rem)",
                fontWeight: 300,
                color: "white",
                lineHeight: 1.05,
                letterSpacing: "-0.02em",
                marginBottom: "1.25rem",
              }}
            >
              {service.title}
            </h1>
            <p style={{ fontSize: "1rem", color: "rgba(255,255,255,0.8)", lineHeight: 1.7, marginBottom: "2rem", maxWidth: "520px" }}>
              {service.shortDescription}
            </p>

            {/* Chips de info */}
            <div style={{ display: "flex", flexWrap: "wrap", gap: "0.625rem", marginBottom: "2rem" }}>
              {service.duration && (
                <span style={{ display: "flex", alignItems: "center", gap: "0.4rem", fontSize: "0.75rem", color: "rgba(255,255,255,0.85)", background: "rgba(255,255,255,0.12)", border: "1px solid rgba(255,255,255,0.2)", borderRadius: "2px", padding: "0.4rem 0.875rem" }}>
                  <svg width="13" height="13" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                  {service.duration}
                </span>
              )}
              {service.sessions && (
                <span style={{ display: "flex", alignItems: "center", gap: "0.4rem", fontSize: "0.75rem", color: "rgba(255,255,255,0.85)", background: "rgba(255,255,255,0.12)", border: "1px solid rgba(255,255,255,0.2)", borderRadius: "2px", padding: "0.4rem 0.875rem" }}>
                  <svg width="13" height="13" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" /></svg>
                  {service.sessions}
                </span>
              )}
              {service.effectShort && (
                <span style={{ display: "flex", alignItems: "center", gap: "0.4rem", fontSize: "0.75rem", color: "rgba(255,255,255,0.85)", background: "rgba(255,255,255,0.12)", border: "1px solid rgba(255,255,255,0.2)", borderRadius: "2px", padding: "0.4rem 0.875rem" }}>
                  <svg width="13" height="13" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" /></svg>
                  {service.effectShort}
                </span>
              )}
            </div>

            <a
              href="https://www.doctoralia.co/alejandra-tellez/dermatologo/bogota"
              target="_blank"
              rel="noopener noreferrer"
              style={{
                display: "inline-block",
                padding: "0.875rem 2rem",
                background: "white",
                color: "var(--color-accent)",
                borderRadius: "2px",
                fontSize: "0.75rem",
                fontWeight: 600,
                letterSpacing: "0.1em",
                textTransform: "uppercase",
                textDecoration: "none",
              }}
            >
              Book an appointment →
            </a>
          </div>
        </div>
      </section>

      {/* ── CONTENIDO PRINCIPAL ── */}
      <section data-reveal className="section-padding" style={{ background: "var(--color-background)" }}>
        <div className="container-custom">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-14">

            {/* Columna de contenido */}
            <div style={{ gridColumn: "span 2", display: "flex", flexDirection: "column", gap: "3.5rem" }}>

              {/* Descripción */}
              <div>
                <div style={{ display: "flex", alignItems: "center", gap: "1rem", marginBottom: "1.5rem" }}>
                  <span style={{ fontSize: "0.6rem", fontWeight: 500, letterSpacing: "0.2em", textTransform: "uppercase", color: "var(--color-gold)" }}>Treatment</span>
                  <div style={{ flex: 1, height: "1px", background: "var(--color-border)" }} />
                </div>
                <h2 style={{ fontFamily: "var(--font-cormorant)", fontSize: "clamp(1.5rem, 2.5vw, 2rem)", fontWeight: 300, color: "var(--color-text)", marginBottom: "1rem" }}>
                  About this treatment
                </h2>
                <p style={{ fontSize: "0.9375rem", color: "var(--color-text-secondary)", lineHeight: 1.85 }}>
                  {service.description}
                </p>
              </div>

              {/* Para qué sirve */}
              {service.benefits && service.benefits.length > 0 && (
              <div>
                <div style={{ display: "flex", alignItems: "center", gap: "1rem", marginBottom: "1.5rem" }}>
                  <span style={{ fontSize: "0.6rem", fontWeight: 500, letterSpacing: "0.2em", textTransform: "uppercase", color: "var(--color-gold)" }}>Benefits</span>
                  <div style={{ flex: 1, height: "1px", background: "var(--color-border)" }} />
                </div>
                <h2 style={{ fontFamily: "var(--font-cormorant)", fontSize: "clamp(1.5rem, 2.5vw, 2rem)", fontWeight: 300, color: "var(--color-text)", marginBottom: "1.25rem" }}>
                  What is it for?
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2" style={{ gap: "0.75rem" }}>
                  {service.benefits.map((b, i) => (
                    <div key={i} style={{ display: "flex", gap: "0.875rem", alignItems: "flex-start", background: "var(--color-primary-50)", border: "1px solid var(--color-border)", borderRadius: "2px", padding: "1rem 1.125rem" }}>
                      <span style={{ color: "var(--color-gold)", fontSize: "1rem", lineHeight: 1.3, flexShrink: 0 }}>✦</span>
                      <p style={{ fontSize: "0.9rem", color: "var(--color-text)", lineHeight: 1.55 }}>{b}</p>
                    </div>
                  ))}
                </div>
              </div>
              )}

              {/* Candidatos */}
              <div>
                <div style={{ display: "flex", alignItems: "center", gap: "1rem", marginBottom: "1.5rem" }}>
                  <span style={{ fontSize: "0.6rem", fontWeight: 500, letterSpacing: "0.2em", textTransform: "uppercase", color: "var(--color-gold)" }}>Candidates</span>
                  <div style={{ flex: 1, height: "1px", background: "var(--color-border)" }} />
                </div>
                <h2 style={{ fontFamily: "var(--font-cormorant)", fontSize: "clamp(1.5rem, 2.5vw, 2rem)", fontWeight: 300, color: "var(--color-text)", marginBottom: "1.25rem" }}>
                  Who is a good candidate?
                </h2>
                <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
                  {service.candidates.map((c, i) => (
                    <div key={i} style={{ display: "flex", gap: "1rem", alignItems: "flex-start" }}>
                      <span style={{ width: "20px", height: "20px", borderRadius: "50%", background: "var(--color-primary-50)", border: "1px solid var(--color-primary-100)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, marginTop: "1px" }}>
                        <svg width="10" height="10" fill="none" viewBox="0 0 24 24" stroke="var(--color-primary)" strokeWidth={3}><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" /></svg>
                      </span>
                      <p style={{ fontSize: "0.9rem", color: "var(--color-text-secondary)", lineHeight: 1.65 }}>{c}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Proceso */}
              <div>
                <div style={{ display: "flex", alignItems: "center", gap: "1rem", marginBottom: "1.5rem" }}>
                  <span style={{ fontSize: "0.6rem", fontWeight: 500, letterSpacing: "0.2em", textTransform: "uppercase", color: "var(--color-gold)" }}>Procedure</span>
                  <div style={{ flex: 1, height: "1px", background: "var(--color-border)" }} />
                </div>
                <h2 style={{ fontFamily: "var(--font-cormorant)", fontSize: "clamp(1.5rem, 2.5vw, 2rem)", fontWeight: 300, color: "var(--color-text)", marginBottom: "1.25rem" }}>
                  What does the process involve?
                </h2>
                <div style={{ display: "flex", flexDirection: "column" }}>
                  {service.process.map((step, i) => (
                    <div key={i} style={{ display: "flex", gap: "1.25rem", paddingBottom: i < service.process.length - 1 ? "1.5rem" : 0, borderLeft: i < service.process.length - 1 ? "1px solid var(--color-border)" : "1px solid transparent", marginLeft: "10px", paddingLeft: "1.5rem" }}>
                      <div style={{ position: "relative", marginLeft: "-2.125rem" }}>
                        <div style={{ width: "22px", height: "22px", borderRadius: "50%", background: "var(--color-primary)", color: "white", fontSize: "0.65rem", fontWeight: 700, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, border: "2px solid var(--color-background)" }}>
                          {i + 1}
                        </div>
                      </div>
                      <p style={{ fontSize: "0.9rem", color: "var(--color-text-secondary)", lineHeight: 1.7, paddingBottom: "0.25rem" }}>{step}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Cuánto dura el efecto */}
              {service.effectDetail && (
              <div>
                <div style={{ display: "flex", alignItems: "center", gap: "1rem", marginBottom: "1.5rem" }}>
                  <span style={{ fontSize: "0.6rem", fontWeight: 500, letterSpacing: "0.2em", textTransform: "uppercase", color: "var(--color-gold)" }}>Duration</span>
                  <div style={{ flex: 1, height: "1px", background: "var(--color-border)" }} />
                </div>
                <h2 style={{ fontFamily: "var(--font-cormorant)", fontSize: "clamp(1.5rem, 2.5vw, 2rem)", fontWeight: 300, color: "var(--color-text)", marginBottom: "1.25rem" }}>
                  How long does the effect last?
                </h2>
                {service.effectShort && (
                  <p style={{ fontFamily: "var(--font-cormorant)", fontSize: "1.5rem", fontWeight: 400, color: "var(--color-primary)", lineHeight: 1.2, marginBottom: "0.75rem" }}>{service.effectShort}</p>
                )}
                <p style={{ fontSize: "0.9375rem", color: "var(--color-text-secondary)", lineHeight: 1.85 }}>{service.effectDetail}</p>
              </div>
              )}

              {/* Resultados (antes y después) */}
              {service.results && service.results.length > 0 && (
                <div>
                  <div style={{ display: "flex", alignItems: "center", gap: "1rem", marginBottom: "1.5rem" }}>
                    <span style={{ fontSize: "0.6rem", fontWeight: 500, letterSpacing: "0.2em", textTransform: "uppercase", color: "var(--color-gold)" }}>Results</span>
                    <div style={{ flex: 1, height: "1px", background: "var(--color-border)" }} />
                  </div>
                  <h2 style={{ fontFamily: "var(--font-cormorant)", fontSize: "clamp(1.5rem, 2.5vw, 2rem)", fontWeight: 300, color: "var(--color-text)", marginBottom: "1.25rem" }}>
                    Before and after
                  </h2>
                  <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
                    {service.results.map((r) => (
                      <Image
                        key={r.src}
                        src={r.src}
                        alt={r.alt}
                        width={1400}
                        height={582}
                        sizes="(max-width: 1024px) 100vw, 66vw"
                        style={{ width: "100%", height: "auto", borderRadius: "2px" }}
                      />
                    ))}
                  </div>
                  <p style={{ fontSize: "0.8rem", color: "var(--color-text-muted)", lineHeight: 1.6, marginTop: "0.75rem" }}>
                    Photos of real patients, published with their permission. Results vary for each skin and require a prior medical assessment.
                  </p>
                </div>
              )}

              {/* Cuidados post */}
              <div style={{ background: "var(--color-primary-50)", border: "1px solid var(--color-border)", borderRadius: "2px", padding: "2rem" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "1rem", marginBottom: "1.25rem" }}>
                  <span style={{ fontSize: "0.6rem", fontWeight: 500, letterSpacing: "0.2em", textTransform: "uppercase", color: "var(--color-gold)" }}>Aftercare</span>
                  <div style={{ flex: 1, height: "1px", background: "var(--color-border)" }} />
                </div>
                <h2 style={{ fontFamily: "var(--font-cormorant)", fontSize: "1.5rem", fontWeight: 300, color: "var(--color-text)", marginBottom: "1.25rem" }}>
                  Aftercare
                </h2>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(240px, 1fr))", gap: "0.625rem" }}>
                  {service.aftercare.map((c, i) => (
                    <div key={i} style={{ display: "flex", gap: "0.75rem", alignItems: "flex-start" }}>
                      <span style={{ color: "var(--color-primary)", fontWeight: 600, flexShrink: 0, fontSize: "0.875rem" }}>›</span>
                      <p style={{ fontSize: "0.875rem", color: "var(--color-text-secondary)", lineHeight: 1.6 }}>{c}</p>
                    </div>
                  ))}
                </div>
                {slug === "laser-co2" && (
                  <Link href="/en/care#laser-co2" style={{ display: "inline-block", marginTop: "1.25rem", fontSize: "0.875rem", fontWeight: 500, color: "var(--color-primary)" }}>
                    See the full before and after guide →
                  </Link>
                )}
              </div>

              {/* Por qué con la Dra. Téllez */}
              {service.whyChoose && (
              <div style={{ border: "1px solid var(--color-border)", borderLeft: "3px solid var(--color-gold)", borderRadius: "2px", padding: "2rem" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "1rem", marginBottom: "1.5rem" }}>
                  <span style={{ fontSize: "0.6rem", fontWeight: 500, letterSpacing: "0.2em", textTransform: "uppercase", color: "var(--color-gold)" }}>Your specialist</span>
                  <div style={{ flex: 1, height: "1px", background: "var(--color-border)" }} />
                </div>
                <h2 style={{ fontFamily: "var(--font-cormorant)", fontSize: "clamp(1.5rem, 2.5vw, 2rem)", fontWeight: 300, color: "var(--color-text)", marginBottom: "1.25rem" }}>
                  Why choose Dr. Téllez?
                </h2>
                <p style={{ fontSize: "0.9375rem", color: "var(--color-text-secondary)", lineHeight: 1.85, marginBottom: "1.5rem" }}>{service.whyChoose}</p>
                <a
                  href="https://www.doctoralia.co/alejandra-tellez/dermatologo/bogota"
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{ display: "inline-block", padding: "0.875rem 2rem", background: "var(--color-primary)", color: "white", borderRadius: "2px", fontSize: "0.75rem", fontWeight: 600, letterSpacing: "0.1em", textTransform: "uppercase", textDecoration: "none" }}
                >
                  Book your assessment →
                </a>
              </div>
              )}

              {/* FAQ */}
              <div>
                <div style={{ display: "flex", alignItems: "center", gap: "1rem", marginBottom: "1.5rem" }}>
                  <span style={{ fontSize: "0.6rem", fontWeight: 500, letterSpacing: "0.2em", textTransform: "uppercase", color: "var(--color-gold)" }}>FAQ</span>
                  <div style={{ flex: 1, height: "1px", background: "var(--color-border)" }} />
                </div>
                <h2 style={{ fontFamily: "var(--font-cormorant)", fontSize: "clamp(1.5rem, 2.5vw, 2rem)", fontWeight: 300, color: "var(--color-text)", marginBottom: "1.25rem" }}>
                  Frequently asked questions
                </h2>
                <div>
                  {service.faq.map((faq, i) => (
                    <details
                      key={i}
                      style={{ borderTop: "1px solid var(--color-border)" }}
                    >
                      <summary
                        style={{
                          cursor: "pointer",
                          padding: "1.25rem 0",
                          fontSize: "0.9375rem",
                          fontWeight: 500,
                          color: "var(--color-text)",
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "center",
                          listStyle: "none",
                          gap: "1rem",
                        }}
                      >
                        <span>{faq.q}</span>
                        <span style={{ flexShrink: 0, width: "22px", height: "22px", border: "1px solid var(--color-primary)", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "1rem", color: "var(--color-primary)", lineHeight: 1 }}>+</span>
                      </summary>
                      <div style={{ paddingBottom: "1.25rem", fontSize: "0.9rem", color: "var(--color-text-secondary)", lineHeight: 1.75 }}>
                        {faq.a}
                      </div>
                    </details>
                  ))}
                  <div style={{ borderTop: "1px solid var(--color-border)" }} />
                </div>
              </div>
            </div>

            {/* ── SIDEBAR ── */}
            <aside style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>

              {/* CTA sticky */}
              <div style={{ position: "sticky", top: "90px", display: "flex", flexDirection: "column", gap: "1.5rem" }}>
                <div style={{ background: "var(--color-accent)", borderRadius: "2px", padding: "2rem", color: "white" }}>
                  <div style={{ width: "24px", height: "1px", background: "var(--color-gold)", marginBottom: "1.25rem" }} />
                  <h3 style={{ fontFamily: "var(--font-cormorant)", fontSize: "1.375rem", fontWeight: 400, color: "white", marginBottom: "0.75rem", lineHeight: 1.2 }}>
                    Is this treatment right for you?
                  </h3>
                  <p style={{ fontSize: "0.85rem", color: "rgba(255,255,255,0.7)", lineHeight: 1.7, marginBottom: "1.5rem" }}>
                    Book a consultation so Dr. Téllez can evaluate your case and recommend the best plan for you.
                  </p>
                  <a
                    href="https://www.doctoralia.co/alejandra-tellez/dermatologo/bogota"
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{ display: "block", padding: "0.875rem", background: "white", color: "var(--color-accent)", borderRadius: "2px", fontSize: "0.7rem", fontWeight: 600, letterSpacing: "0.1em", textTransform: "uppercase", textDecoration: "none", textAlign: "center", marginBottom: "0.75rem" }}
                  >
                    Book on Doctoralia
                  </a>
                  <a
                    href="https://wa.me/573147444537"
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{ display: "block", padding: "0.875rem", border: "1px solid rgba(255,255,255,0.3)", color: "white", borderRadius: "2px", fontSize: "0.7rem", fontWeight: 500, letterSpacing: "0.1em", textTransform: "uppercase", textDecoration: "none", textAlign: "center" }}
                  >
                    WhatsApp
                  </a>
                </div>

                {/* Mini-perfil */}
                <div style={{ border: "1px solid var(--color-border)", borderRadius: "2px", padding: "1.5rem", background: "var(--color-surface)" }}>
                  <div style={{ display: "flex", gap: "0.875rem", alignItems: "flex-start" }}>
                    <Image
                      src="/images/dra-alejandra-tellez.webp"
                      alt="Dr. Alejandra Téllez"
                      width={52}
                      height={52}
                      style={{ objectFit: "cover", objectPosition: "center top", borderRadius: "2px", flexShrink: 0 }}
                    />
                    <div>
                      <p style={{ fontSize: "0.65rem", fontWeight: 500, letterSpacing: "0.12em", textTransform: "uppercase", color: "var(--color-gold)", marginBottom: "0.2rem" }}>Performed by</p>
                      <p style={{ fontFamily: "var(--font-cormorant)", fontSize: "1rem", fontWeight: 500, color: "var(--color-text)", lineHeight: 1.2, marginBottom: "0.25rem" }}>Dr. Alejandra Téllez</p>
                      <p style={{ fontSize: "0.75rem", color: "var(--color-text-muted)" }}>Board-certified Dermatologist · Bogotá</p>
                    </div>
                  </div>
                  <div style={{ marginTop: "1rem", paddingTop: "1rem", borderTop: "1px solid var(--color-border)" }}>
                    <p style={{ fontSize: "0.8rem", color: "var(--color-text-secondary)", lineHeight: 1.6, marginBottom: "0.75rem" }}>
                      Trained in Colombia, Argentina and the U.S. Official Abbott spokesperson for hyaluronic acid and Fagron ambassador.
                    </p>
                    <Link
                      href="/en/about"
                      style={{ fontSize: "0.7rem", fontWeight: 500, letterSpacing: "0.1em", textTransform: "uppercase", color: "var(--color-primary)", textDecoration: "none" }}
                    >
                      View full profile →
                    </Link>
                  </div>
                </div>

                {/* Tecnología — solo depilación láser */}
                {service.slug === "depilacion-laser" && (
                  <div style={{ border: "1px solid var(--color-border)", borderRadius: "2px", padding: "1.5rem", background: "var(--color-surface)" }}>
                    <p style={{ fontSize: "0.6rem", fontWeight: 500, letterSpacing: "0.2em", textTransform: "uppercase", color: "var(--color-gold)", marginBottom: "0.875rem" }}>Device used</p>
                    <p style={{ fontFamily: "var(--font-cormorant)", fontSize: "1.5rem", fontWeight: 500, color: "var(--color-text)", lineHeight: 1.1, marginBottom: "0.25rem" }}>Triton Laser</p>
                    <p style={{ fontSize: "0.72rem", color: "var(--color-text-muted)", marginBottom: "1rem" }}>by Alma Lasers</p>
                    <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
                      {[
                        "Simultaneous triple wavelength",
                        "755 nm · 810 nm · 1064 nm",
                        "All skin phototypes (I–VI)",
                        "In-Motion: faster and more comfortable",
                        "Integrated sapphire cooling",
                      ].map((feat) => (
                        <div key={feat} style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                          <span style={{ color: "var(--color-gold)", fontWeight: 700, fontSize: "0.75rem", flexShrink: 0 }}>›</span>
                          <span style={{ fontSize: "0.78rem", color: "var(--color-text-secondary)", lineHeight: 1.4 }}>{feat}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Inversión */}
                {service.priceRange && (
                  <div style={{ border: "1px solid var(--color-border)", borderRadius: "2px", padding: "1.25rem 1.5rem", background: "var(--color-surface)" }}>
                    <p style={{ fontSize: "0.6rem", fontWeight: 500, letterSpacing: "0.2em", textTransform: "uppercase", color: "var(--color-gold)", marginBottom: "0.375rem" }}>Investment</p>
                    <p style={{ fontFamily: "var(--font-cormorant)", fontSize: "1.375rem", fontWeight: 400, color: "var(--color-text)", lineHeight: 1.2 }}>{service.priceRange}</p>
                    <p style={{ fontSize: "0.75rem", color: "var(--color-text-muted)", marginTop: "0.5rem", lineHeight: 1.5 }}>The final price is set during your consultation based on your personalized treatment.</p>
                  </div>
                )}
              </div>
            </aside>
          </div>
        </div>
      </section>

      {/* ── SERVICIOS RELACIONADOS ── */}
      {relatedServices.length > 0 && (
        <section data-reveal style={{ background: "var(--color-primary-50)", borderTop: "1px solid var(--color-border)", padding: "5rem 0" }}>
          <div className="container-custom">
            <div style={{ display: "flex", alignItems: "center", gap: "1.5rem", marginBottom: "2.5rem" }}>
              <div style={{ height: "1px", flex: 1, background: "var(--color-border)" }} />
              <h2 style={{ fontFamily: "var(--font-cormorant)", fontSize: "1.25rem", fontWeight: 400, color: "var(--color-text-muted)", letterSpacing: "0.05em", whiteSpace: "nowrap" }}>
                Related treatments
              </h2>
              <div style={{ height: "1px", flex: 1, background: "var(--color-border)" }} />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {relatedServices.map((s) => (
                <Link
                  key={s.slug}
                  href={`/en/services/${s.slug}`}
                  style={{ display: "block", background: "white", border: "1px solid var(--color-border)", borderRadius: "2px", padding: "1.5rem", textDecoration: "none", transition: "border-color 0.15s, box-shadow 0.15s" }}
                  className="group hover:border-[var(--color-primary)] hover:shadow-md"
                >
                  <span style={{ fontSize: "0.58rem", fontWeight: 500, letterSpacing: "0.16em", textTransform: "uppercase", color: "var(--color-gold)" }}>{s.categoryLabel}</span>
                  <h3 style={{ fontFamily: "var(--font-cormorant)", fontSize: "1.25rem", fontWeight: 500, color: "var(--color-text)", margin: "0.375rem 0 0.5rem", lineHeight: 1.2 }} className="group-hover:text-[var(--color-primary)]">
                    {s.title}
                  </h3>
                  <p style={{ fontSize: "0.8rem", color: "var(--color-text-muted)", lineHeight: 1.6 }}>{s.shortDescription.slice(0, 90)}…</p>
                  <p style={{ fontSize: "0.7rem", fontWeight: 500, color: "var(--color-primary)", marginTop: "1rem" }}>View treatment →</p>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Disclaimer */}
      <div style={{ background: "var(--color-background)", borderTop: "1px solid var(--color-border)", padding: "1.5rem 0" }}>
        <div className="container-custom">
          <p style={{ fontSize: "0.7rem", color: "var(--color-text-muted)", textAlign: "center", maxWidth: "640px", margin: "0 auto", lineHeight: 1.6 }}>
            Information for educational purposes. Results may vary from patient to patient. For a personalized diagnosis, book a consultation. Professional license: 1030537845.
          </p>
        </div>
      </div>
    </>
  );
}
