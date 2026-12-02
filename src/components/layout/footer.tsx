"use client";

import {
  Instagram,
  Youtube,
  MessageCircle,
  Phone,
  Mail,
  MapPin,
  ShoppingBag,
} from "lucide-react";
import { Link } from "@/i18n/navigation";
import { useContent } from "@/lib/use-content";
import { useLocale } from "next-intl";
import { getPrivacy } from "@/config/content/privacy";
import { getTerms } from "@/config/content/terms";
import { guideLinkLabel } from "@/config/content/guide";
import { Container } from "@/components/shared/container";
import { SaveContact } from "@/components/shared/save-contact";


/** 사업자등록증에 적힌 그대로 (상호·사업장 주소). 레슨 장소(비발디파크)와 다를 수 있어요. */
const BUSINESS = {
  name: "지노컴퍼니",
  address: "제주특별자치도 서귀포시 말질로 279, 1층",
};

/** 영어·중국어 화면은 영어로 (대표 11-25 「중국어 버전은 영어로」) */
const BUSINESS_EN = {
  name: "Jino Company (지노컴퍼니)",
  representative: "Jinho Park",
  mailOrder: "2024-Incheon Bupyeong-2645",
  address: "1F, 279 Maljil-ro, Seogwipo-si, Jeju-do, Republic of Korea",
};

export function Footer() {
  const { contact, navLinks, ui } = useContent();
  const locale = useLocale();
  const year = new Date().getFullYear();

  return (
    <footer className="bg-ink-900 pt-20 text-white/70">
      <Container>
        <div className="grid gap-12 pb-12 sm:gap-14 sm:pb-16 lg:grid-cols-[1.2fr_1fr_1fr]">
          <div>
            <span className="text-[22px] font-bold tracking-tightest text-white">
              JINO<span className="text-brand-500">SKI</span>
            </span>
            <p className="mt-5 max-w-sm text-[15px] leading-relaxed text-white/50">
              {ui.footer.tagline}
            </p>
            <div className="mt-6 flex items-center gap-3">
              <a
                href={contact.instagram}
                target="_blank"
                rel="noreferrer"
                aria-label={ui.footer.instagramAriaLabel}
                className="flex h-11 w-11 items-center justify-center rounded-full border border-white/15 transition-colors hover:border-brand-500 hover:text-brand-400"
              >
                <Instagram size={18} />
              </a>
              <a
                href={contact.youtube}
                target="_blank"
                rel="noreferrer"
                aria-label={ui.footer.youtubeAriaLabel}
                className="flex h-11 w-11 items-center justify-center rounded-full border border-white/15 transition-colors hover:border-brand-500 hover:text-brand-400"
              >
                <Youtube size={18} />
              </a>
              <a
                href={contact.kakaoChannel}
                target="_blank"
                rel="noreferrer"
                aria-label={ui.footer.kakaoAriaLabel}
                className="flex h-11 w-11 items-center justify-center rounded-full border border-white/15 transition-colors hover:border-brand-500 hover:text-brand-400"
              >
                <MessageCircle size={18} />
              </a>
              <a
                {...(locale === "ko"
                  ? { href: "/ko/store/" }
                  : { href: contact.smartStore, target: "_blank", rel: "noreferrer" })}
                aria-label={ui.footer.smartStoreAriaLabel}
                className="flex h-11 w-11 items-center justify-center rounded-full border border-white/15 transition-colors hover:border-brand-500 hover:text-brand-400"
              >
                <ShoppingBag size={18} />
              </a>
            </div>
          </div>

          <div>
            <h3 className="text-[13px] font-semibold uppercase tracking-[0.2em] text-white/40">
              {ui.footer.menuHeading}
            </h3>
            <ul className="mt-5 grid grid-cols-2 gap-x-6 gap-y-3 sm:grid-cols-3 lg:grid-cols-2">
              {navLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-[15px] transition-colors hover:text-white"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
              <li>
                <Link href="/shop" className="text-[15px] transition-colors hover:text-white">
                  {locale === "ko" ? "온라인 예약·결제" : "Book & pay online"}
                </Link>
              </li>
              {locale === "ko" && (
                <>
                  <li>
                    <Link href="/answers/vivaldi-park-ski-lesson" className="text-[15px] transition-colors hover:text-white">
                      비발디파크 스키강습 총정리
                    </Link>
                  </li>
                  <li>
                    <Link href="/answers" className="text-[15px] transition-colors hover:text-white">
                      강사가 답해요
                    </Link>
                  </li>
                </>
              )}
            </ul>
          </div>

          <div>
            <h3 className="text-[13px] font-semibold uppercase tracking-[0.2em] text-white/40">
              {ui.footer.contactHeading}
            </h3>
            <ul className="mt-5 flex flex-col gap-3 text-[15px]">
              <li className="flex items-center gap-2.5">
                <Phone size={16} className="text-brand-400" />
                <a href={contact.phoneHref} className="hover:text-white">
                  {contact.phone}
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail size={16} className="text-brand-400" />
                <a href={`mailto:${contact.email}`} className="hover:text-white">
                  {contact.email}
                </a>
              </li>
              <li className="flex items-start gap-2.5">
                <MapPin size={16} className="mt-0.5 shrink-0 text-brand-400" />
                <span>{contact.location}</span>
              </li>
            </ul>
            <SaveContact locale={locale} tone="dark" className="mt-6 max-w-xs" />
          </div>
        </div>

        <div className="flex flex-col gap-2 border-t border-white/10 py-8 text-[12.5px] text-white/40">
          {/* 사업자등록증 그대로 (토스페이먼츠 심사 11-24: 상호·사업장 주소·전화번호가 등록증과 같아야 해요) */}
          {locale === "ko" ? (
            <>
              <p>
                상호 {BUSINESS.name} · {ui.footer.representativeLabel} {contact.representativeName} ·{" "}
                {ui.footer.businessNumberLabel} {contact.businessRegistrationNumber} ·{" "}
                {ui.footer.mailOrderLabel} {contact.mailOrderSalesNumber}
              </p>
              <p>
                사업장 주소 {BUSINESS.address} · 전화 {contact.phone}
              </p>
            </>
          ) : (
            <>
              <p>
                Business name {BUSINESS_EN.name} · CEO {BUSINESS_EN.representative} · Business Registration No.{" "}
                {contact.businessRegistrationNumber} · Mail-order Sales No. {BUSINESS_EN.mailOrder}
              </p>
              <p>
                Business address {BUSINESS_EN.address} · Phone {contact.phone}
              </p>
            </>
          )}
          <div className="flex flex-col gap-1 text-[13px] sm:flex-row sm:items-center sm:justify-between">
            <p>
              &copy; {year} {ui.footer.copyrightSuffix}
              <span className="mx-2 text-white/20">|</span>
              <Link href="/privacy" className="font-semibold text-white/70 hover:text-white">
                {getPrivacy(locale).footerLink}
              </Link>
              <span className="mx-2 text-white/20">|</span>
              <Link href="/terms" className="font-semibold text-white/70 hover:text-white">
                {getTerms(locale).footerTermsLink}
              </Link>
              <span className="mx-2 text-white/20">|</span>
              <Link href="/terms#refund" className="font-semibold text-white/70 hover:text-white">
                {getTerms(locale).footerRefundLink}
              </Link>
              <span className="mx-2 text-white/20">|</span>
              <Link href="/guide" className="font-semibold text-white/70 hover:text-white">
                {guideLinkLabel[locale] ?? guideLinkLabel.ko}
              </Link>
            </p>
            <p>{ui.footer.photoCredits}</p>
          </div>
        </div>
      </Container>
    </footer>
  );
}
