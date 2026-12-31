"use client";

import { useTranslations } from "next-intl";

import { BrandLogo } from "@/src/shared/components/brand-logo";
import { Link, usePathname } from "@/src/i18n/navigation";
import { useSiteSettings } from "@/src/shared/components/site-settings-provider";
import {
  getFormattedAddress,
  getHttpUrl,
  getMailtoHref,
  getSiteSetting,
  getSiteSocialLinks,
  getTelHref,
} from "@/src/shared/config/site-settings";
import styles from "@/src/features/layout/styles/rove-layout.module.css";

export function Footer() {
  const t = useTranslations("RoveHome.footer");
  const tFooter = useTranslations("Footer");
  const pathname = usePathname();
  const isHome = pathname === "/";
  const settings = useSiteSettings();

  const brandName = getSiteSetting(settings, "site.brand.name");
  const address = getFormattedAddress(settings);
  const mapsUrl = getHttpUrl(getSiteSetting(settings, "site.contact.mapsUrl"));
  const phone = getSiteSetting(settings, "site.contact.phones.primary");
  const phoneDisplay =
    getSiteSetting(settings, "site.contact.phones.primaryDisplay") || phone;
  const phoneHref = getTelHref(phone);
  const email = getSiteSetting(settings, "site.contact.emails.primary");
  const emailHref = getMailtoHref(email);
  const socialLinks = getSiteSocialLinks(settings);

  const exploreLinks = [
    { label: t("tourTypes"), href: isHome ? "#types" : "/#types" },
    { label: t("allExperiences"), href: "/experiences" },
    { label: t("destinations"), href: "/destinations" },
    { label: t("tours"), href: "/trips" },
  ];

  const usefulLinks = [
    { label: t("aboutLink"), href: "/about" },
    { label: t("faqLink"), href: "/faq" },
    { label: t("travelGuide"), href: "/blogs" },
    { label: t("gallery"), href: "/gallery" },
    { label: t("contactLink"), href: "/contact-us" },
  ];

  return (
    <footer
      className={`${styles.footer} ${isHome ? "" : styles.footerSubpageSpacing}`}
    >
      <div className={`${styles.wrap} ${styles.footerGrid}`}>
        {/* Column 1: Logo & Tagline */}
        <div className={styles.footerFirstCol}>
          <div className={styles.footerLogo}>
            <BrandLogo variant="dark" href="/" />
          </div>

          <p className={styles.footerText}>
            {t("taglineLine1")}
            <br />
            {t("taglineLine2")}
          </p>

          {socialLinks.length > 0 ? (
            <div
              className="mt-4 flex flex-wrap items-center gap-2"
              role="group"
              aria-label={tFooter("socialMedia")}
            >
              {socialLinks.map((item) => {
                const Icon = item.icon;
                return (
                  <a
                    key={item.name}
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={tFooter("socialAria", {
                      name: item.name.toLowerCase(),
                    })}
                    className="grid size-9 place-items-center rounded-full border border-white/15 bg-white/5 text-[#eaf2ef] transition-colors hover:border-[#d4f83f] hover:text-[#d4f83f]"
                  >
                    <Icon className="size-4" />
                  </a>
                );
              })}
            </div>
          ) : null}
        </div>

        {/* Column 2: Explore */}
        <div>
          <h4>{t("exploreTitle")}</h4>
          {exploreLinks.map((item) =>
            item.href.startsWith("#") ? (
              <a key={item.label} href={item.href} className={styles.footerLink}>
                {item.label}
              </a>
            ) : (
              <Link
                key={item.label}
                href={item.href}
                className={styles.footerLink}
              >
                {item.label}
              </Link>
            ),
          )}
        </div>

        {/* Column 3: Useful links */}
        <div>
          <h4>{t("usefulTitle")}</h4>
          {usefulLinks.map((item) => (
            <Link key={item.label} href={item.href} className={styles.footerLink}>
              {item.label}
            </Link>
          ))}
        </div>

        {/* Column 4: Based in Egypt */}
        <div>
          <h4>{t("basedTitle")}</h4>

          {address ? (
            mapsUrl ? (
              <a
                href={mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.footerLink}
              >
                {address}
              </a>
            ) : (
              <p className={styles.footerText}>{address}</p>
            )
          ) : null}

          {phoneDisplay && phoneHref ? (
            <a href={phoneHref} className={styles.footerLink}>
              {phoneDisplay}
            </a>
          ) : null}

          {email && emailHref ? (
            <a href={emailHref} className={`${styles.footerLink} break-all`}>
              {email}
            </a>
          ) : null}

          <Link
            href="/contact-us"
            className={`${styles.footerLink} ${styles.footerContact}`}
          >
            {t("talkCta")}
          </Link>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className={`${styles.wrap} ${styles.footerBottom}`}>
        {brandName ? (
          <span>
            © {new Date().getFullYear()} {brandName}. {tFooter("allRightsReserved")}
          </span>
        ) : null}

        <span className={styles.footerSubline}>{t("subline")}</span>

        <div className="flex items-center gap-4">
          <span>
            {tFooter("poweredBy")}{" "}
            <a
              href="https://tech-gear.net/en"
              target="_blank"
              rel="noopener noreferrer"
              className="underline decoration-white/30 underline-offset-4"
            >
              Tech Gear Solutions
            </a>
          </span>
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              window.scrollTo({ top: 0, behavior: "smooth" });
              if (window.location.hash === "#top") {
                window.history.replaceState(
                  null,
                  "",
                  `${window.location.pathname}${window.location.search}`,
                );
              }
            }}
          >
            {t("backToTop")}
          </a>
        </div>
      </div>
    </footer>
  );
}
