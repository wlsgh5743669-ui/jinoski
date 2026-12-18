"use client";

import { useContent } from "@/lib/use-content";
import { Container } from "@/components/shared/container";
import { SectionHeading } from "@/components/shared/section-heading";
import { Reveal, RevealGroup, revealItem } from "@/components/shared/reveal";
import { motion } from "framer-motion";
import { useLocale } from "next-intl";
import { Link } from "@/i18n/navigation";
import { guideLinkLabel } from "@/config/content/guide";
import { MeetSlides } from "@/components/sections/meet-slides";

export function Directions() {
  const { contact, mapLinks, ui } = useContent();
  const locale = useLocale();
  const mapButtons = [
    { label: ui.directions.naverMapLabel, href: mapLinks.naver },
    { label: ui.directions.kakaoMapLabel, href: mapLinks.kakao },
    { label: ui.directions.googleMapLabel, href: mapLinks.google },
  ];

  return (
    <section className="bg-white py-24 sm:py-32">
      <Container>
        <SectionHeading
          eyebrow={ui.directions.eyebrow}
          align="center"
          title={ui.directions.title}
          description={ui.directions.description}
        />

        <Reveal delay={0.1}>
          <div className="mx-auto mt-10 max-w-xl text-center">
            <p className="text-balance text-[18px] font-bold text-ink-900 sm:text-[20px]">
              {contact.location}
            </p>
            <p className="mt-1 text-[14.5px] font-semibold text-brand-600">
              📍 {contact.meetingPoint.label}
            </p>
          </div>
          <MeetSlides />
        </Reveal>

        <RevealGroup
          stagger={0.08}
          className="mx-auto mt-8 flex max-w-xl flex-col gap-3 sm:flex-row"
        >
          {mapButtons.map((btn) => (
            <motion.a
              key={btn.label}
              variants={revealItem}
              href={btn.href}
              target="_blank"
              rel="noreferrer"
              className="flex h-14 shrink-0 sm:flex-1 items-center justify-center rounded-full border border-snow-300 text-[15px] font-semibold text-ink-900 transition-all hover:border-brand-500 hover:text-brand-600 active:scale-[0.98]"
            >
              {btn.label}
            </motion.a>
          ))}
        </RevealGroup>
        <div className="mt-5 text-center">
          <Link href="/guide" className="inline-flex items-center gap-1.5 text-[14.5px] font-semibold text-brand-600 underline-offset-4 hover:underline">
            {guideLinkLabel[locale] ?? guideLinkLabel.ko} →
          </Link>
        </div>
      </Container>
    </section>
  );
}
