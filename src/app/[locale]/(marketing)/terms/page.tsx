import type { Metadata } from "next";
import { isLocale, defaultLocale } from "@/config/site";
import { getTerms } from "@/config/content/terms";
import type { PrivacySection } from "@/config/content/privacy";
import { pageMetadata } from "@/lib/page-metadata";
import { Container } from "@/components/shared/container";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const resolvedLocale = isLocale(locale) ? locale : defaultLocale;
  const t = getTerms(resolvedLocale);
  return pageMetadata({
    locale: resolvedLocale,
    path: "terms/",
    title: `${t.title} · ${t.refundTitle}`,
    description: t.intro.slice(0, 120),
    image: { url: "/images/og-image-2627.jpg", alt: t.title },
  });
}

function Sections({ sections }: { sections: PrivacySection[] }) {
  return (
    <div className="mt-8 space-y-9">
      {sections.map((s) => (
        <div key={s.title}>
          <h3 className="text-[18px] font-bold text-ink-900">{s.title}</h3>
          <div className="mt-3 space-y-1.5 text-[14.5px] leading-relaxed text-snow-700">
            {s.body.map((line, i) => (
              <p key={i}>{line}</p>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

export default async function TermsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const t = getTerms(isLocale(locale) ? locale : defaultLocale);
  return (
    <section className="bg-white pb-24 pt-36 sm:pt-44">
      <Container>
        <div className="mx-auto max-w-3xl">
          <h1 className="text-[30px] font-bold tracking-tight text-ink-900 sm:text-[38px]">{t.title}</h1>
          <p className="mt-2 text-[13.5px] text-snow-500">{t.effectiveDate}</p>
          <p className="mt-6 text-[15px] leading-relaxed text-snow-700">{t.intro}</p>
          <Sections sections={t.sections} />

          <div id="refund" className="mt-16 scroll-mt-32 border-t border-snow-200 pt-12">
            <h2 className="text-[26px] font-bold tracking-tight text-ink-900 sm:text-[32px]">{t.refundTitle}</h2>
            <p className="mt-4 text-[15px] leading-relaxed text-snow-700">{t.refundIntro}</p>
            <Sections sections={t.refundSections} />
          </div>
        </div>
      </Container>
    </section>
  );
}
