"use client";

import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";

import { brand } from "@/design-system/tokens";
import { cn } from "@/lib/cn";
import { CloseIcon, MenuIcon } from "@/design-system/icons";
import { BookingCTA } from "@/components/navbar/BookingCTA";
import { LanguageDropdown } from "@/components/navbar/LanguageDropdown";

const NAV_KEYS = [
  "services",
  "about",
  "guests",
  "articles",
  "contact"
] as const;

export function Navbar() {
  const t = useTranslations("Navigation");
  const tBrand = useTranslations("Navigation"); // same ns
  const locale = useLocale();
  const pathname = usePathname() ?? "";

  const [scrolled, setScrolled] = React.useState(false);
  const [open, setOpen] = React.useState(false);
  const drawerRef = React.useRef<HTMLDivElement | null>(null);
  const hamburgerRef = React.useRef<HTMLButtonElement | null>(null);

  React.useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Lock body scroll while drawer open
  React.useEffect(() => {
    if (!open) return;
    const original = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = original;
    };
  }, [open]);

  // Close the drawer on Escape, when navigating, or when resizing to desktop
  React.useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    const onPointerDown = (event: PointerEvent) => {
      const target = event.target;
      if (!(target instanceof Node)) return;
      if (drawerRef.current?.contains(target)) return;
      if (hamburgerRef.current?.contains(target)) return;
      setOpen(false);
    };
    const desktop = window.matchMedia("(min-width: 1024px)");
    const onDesktop = () => {
      if (desktop.matches) setOpen(false);
    };
    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("pointerdown", onPointerDown);
    desktop.addEventListener("change", onDesktop);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("pointerdown", onPointerDown);
      desktop.removeEventListener("change", onDesktop);
    };
  }, [open]);

  React.useEffect(() => {
    setOpen(false);
  }, [pathname]);

  const hrefFor = (key: (typeof NAV_KEYS)[number]) => {
    if (key === "services") return `/${locale}/treatments`;
    if (key === "about") return `/${locale}/about`;
    if (key === "guests") return `/${locale}/guests`;
    if (key === "articles") return `/${locale}/articles`;
    return `/${locale}#${key}`;
  };

  const isActive = (key: (typeof NAV_KEYS)[number]) => {
    if (key === "services") {
      return pathname.startsWith(`/${locale}/treatments`);
    }
    if (key === "about") {
      return pathname === `/${locale}/about`;
    }
    if (key === "guests") {
      return pathname === `/${locale}/guests`;
    }
    if (key === "articles") {
      return pathname.startsWith(`/${locale}/articles`);
    }
    return false;
  };

  return (
    <header className={cn("navbar", scrolled && "navbar--scrolled")}>
      <div className="navbar__inner">
        <Link
          href={`/${locale}`}
          className="navbar__brand"
          aria-label={brand.name}
        >
          <Image
            src="/images/logo.svg"
            alt=""
            width={80}
            height={54}
            unoptimized
            priority
            className="navbar__brand-logo"
          />
          <span className="navbar__brand-name">{tBrand("brand")}</span>
        </Link>

        {/* Nav items — desktop */}
        <nav className="navbar__nav" aria-label="Primary">
          {NAV_KEYS.map((key) => (
            <Link
              key={key}
              href={hrefFor(key)}
              className={cn(
                "navbar__nav-item",
                isActive(key) && "navbar__nav-item--active"
              )}
            >
              {t(`items.${key}`)}
            </Link>
          ))}
        </nav>

        {/* End-side cluster: language dropdown + appointment button + mobile hamburger */}
        <div className="navbar__actions">
          <LanguageDropdown />
          <BookingCTA />
          <button
            ref={hamburgerRef}
            type="button"
            onClick={() => setOpen((v) => !v)}
            className="navbar__hamburger"
            aria-label={open ? t("closeMenu") : t("openMenu")}
            aria-expanded={open}
            aria-controls="primary-mobile-nav"
          >
            {open ? <CloseIcon /> : <MenuIcon />}
          </button>
        </div>
      </div>

      {/* Mobile drawer */}
      {open ? (
        <div id="primary-mobile-nav" className="navbar__drawer">
          <div ref={drawerRef} className="navbar__drawer-card">
            <nav
              className="navbar__drawer-list"
              aria-label="Primary mobile"
            >
              {NAV_KEYS.map((key) => (
                <Link
                  key={key}
                  href={hrefFor(key)}
                  onClick={() => setOpen(false)}
                  className={cn(
                    "navbar__drawer-item",
                    isActive(key) && "navbar__drawer-item--active"
                  )}
                >
                  {t(`items.${key}`)}
                </Link>
              ))}
            </nav>

            {/* Bottom CTA — booking */}
            <div className="navbar__drawer-cta">
              <BookingCTA size="md" onClick={() => setOpen(false)} />
            </div>
          </div>
        </div>
      ) : null}
    </header>
  );
}
