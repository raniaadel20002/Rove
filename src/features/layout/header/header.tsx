"use client";

import {
  ArrowRight,
  ChevronDown,
  Heart,
  MapPin,
  Menu,
  ShoppingCart,
  X,
} from "lucide-react";
import { useTranslations } from "next-intl";
import {
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";

import { useDestinationsQuery } from "@/src/features/categories/api/get-destinations";
import { navItems } from "@/src/features/layout/constants/navigation";
import { LanguageSwitcher } from "@/src/features/layout/header/language-switcher";
import styles from "@/src/features/layout/styles/rove-layout.module.css";
import { Link, usePathname } from "@/src/i18n/navigation";
import { BrandLogo } from "@/src/shared/components/brand-logo";
import { useCartStore } from "@/src/store/use-cart-store";
import { useSavedTripsStore } from "@/src/store/use-saved-trips-store";

const emptySubscribe = () => () => {};
function useIsHydrated() {
  return useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );
}

export function Header() {
  const [openPathname, setOpenPathname] = useState<string | null>(null);
  const [desktopMenuOpen, setDesktopMenuOpen] = useState(false);
  const [mobileExpOpen, setMobileExpOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  const pathname = usePathname();
  const isOpen = openPathname === pathname;
  const setIsOpen = (next: boolean | ((prev: boolean) => boolean)) => {
    setOpenPathname((prevPath) => {
      const currentOpen = prevPath === pathname;
      const shouldOpen = typeof next === "function" ? next(currentOpen) : next;
      return shouldOpen ? pathname : null;
    });
  };

  const headerT = useTranslations("Header");
  const navItemT = useTranslations("Navigation");
  const roveNavT = useTranslations("RoveHome.nav");

  const mounted = useIsHydrated();
  const shouldReduceMotion = useReducedMotion();
  const { data: destinations } = useDestinationsQuery(false);

  const cartItemsCount = useCartStore((state) => state.items.length);
  const savedTripsCount = useSavedTripsStore(
    (state) => state.savedTripIds.length,
  );

  const closeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const dropdownWrapperRef = useRef<HTMLDivElement>(null);
  const openedByHoverRef = useRef(false);
  const hoverOpenedAtRef = useRef(0);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (
        dropdownWrapperRef.current &&
        !dropdownWrapperRef.current.contains(e.target as Node)
      ) {
        setDesktopMenuOpen(false);
      }
    }
    function handleEscape(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setDesktopMenuOpen(false);
        setOpenPathname(null);
      }
    }
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  function openMenuImmediate() {
    if (closeTimerRef.current) {
      clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
    if (!desktopMenuOpen) {
      openedByHoverRef.current = true;
      hoverOpenedAtRef.current = Date.now();
    }
    setDesktopMenuOpen(true);
  }

  function scheduleCloseMenu() {
    if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
    closeTimerRef.current = setTimeout(() => {
      openedByHoverRef.current = false;
      hoverOpenedAtRef.current = 0;
      setDesktopMenuOpen(false);
    }, 150);
  }

  function handleChevronToggle() {
    if (
      openedByHoverRef.current ||
      Date.now() - hoverOpenedAtRef.current < 450
    ) {
      // Pin the hover-opened dropdown on first click instead of collapsing it
      openedByHoverRef.current = false;
      hoverOpenedAtRef.current = 0;
      setDesktopMenuOpen(true);
      return;
    }
    setDesktopMenuOpen((v) => !v);
  }

  function isActiveHref(href: string) {
    if (href === "/") return pathname === "/";
    return pathname === href || pathname.startsWith(`${href}/`);
  }

  return (
    <>
      <div
        id="top"
        aria-hidden="true"
        className="pointer-events-none absolute top-0 left-0 h-px w-px"
      />
      <header
        className={`${styles.header} ${scrolled ? styles.headerScrolled : ""}`}
      >
      <div className={`${styles.nav} ${styles.wrap}`}>
        <BrandLogo variant="light" href="/" />

        {/* Desktop Navigation Track + Experiences Dropdown */}
        <nav
          id="navlinks"
          aria-label={headerT("primaryNavigation")}
          className={styles.navLinks}
        >
          {navItems.map((item) => {
            const label = navItemT(item.labelKey);
            const active = isActiveHref(item.href);

            if (item.hasMenu && item.menuType === "destinations") {
              return (
                <div
                  key={item.href}
                  ref={dropdownWrapperRef}
                  className="relative flex h-full items-stretch"
                  onMouseEnter={openMenuImmediate}
                  onMouseLeave={scheduleCloseMenu}
                >
                  <button
                    type="button"
                    aria-expanded={desktopMenuOpen}
                    onClick={handleChevronToggle}
                    className={`${styles.navLink} gap-1.5 cursor-pointer ${
                      active || desktopMenuOpen ? styles.navLinkActive : ""
                    }`}
                  >
                    <span>{label}</span>
                    <ChevronDown
                      size={14}
                      strokeWidth={2.2}
                      className={`text-[#626d6b] transition-transform duration-200 ${
                        desktopMenuOpen
                          ? "rotate-180 text-[#0b695d]"
                          : "group-hover:text-[#0b695d]"
                      }`}
                    />
                  </button>

                  {/* Destinations Dropdown */}
                  <AnimatePresence>
                    {desktopMenuOpen && (
                      <motion.div
                        initial={
                          shouldReduceMotion ? false : { opacity: 0, y: 4 }
                        }
                        animate={{ opacity: 1, y: 0 }}
                        exit={
                          shouldReduceMotion ? undefined : { opacity: 0, y: 4 }
                        }
                        transition={{ duration: 0.14, ease: "easeOut" }}
                        className="absolute left-0 top-full z-50 w-64 overflow-hidden border border-t-2 border-[#e1e6e3] border-t-[#0b695d] bg-white p-2 shadow-[0_14px_38px_rgba(24,35,33,0.12)]"
                      >
                        <Link
                          href="/experiences"
                          onClick={() => setDesktopMenuOpen(false)}
                          className="flex items-center justify-between bg-[#eef3ef] px-3.5 py-2.5 text-sm font-bold text-[#0b695d] transition-colors hover:bg-[#182321] hover:text-[#d4f83f]"
                        >
                          <span>{navItemT("allDestinations")}</span>
                          <span className="text-base leading-none">&rarr;</span>
                        </Link>

                        <div className="my-1.5 h-px bg-[#e1e6e3]" />

                        {destinations && destinations.length > 0 && (
                          <div className="flex flex-col gap-0.5" role="menu">
                            {destinations.map((dest) => (
                              <Link
                                key={dest.id}
                                href={`/trips?destinationId=${dest.id}`}
                                onClick={() => setDesktopMenuOpen(false)}
                                className="group flex items-center gap-2.5 border-l-2 border-l-transparent px-3.5 py-2 text-sm font-medium text-[#182321] transition-colors hover:border-l-[#0b695d] hover:bg-[#f4f6f4] hover:text-[#0b695d]"
                              >
                                <MapPin
                                  size={14}
                                  className="shrink-0 text-[#626d6b] transition-colors group-hover:text-[#0b695d]"
                                />
                                <span className="truncate">
                                  {dest.name.trim()}
                                </span>
                              </Link>
                            ))}
                          </div>
                        )}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            }

            return (
              <Link
                key={item.href}
                href={item.href}
                className={`${styles.navLink} ${
                  active ? styles.navLinkActive : ""
                }`}
              >
                {label}
              </Link>
            );
          })}
        </nav>

        {/* Action Cluster */}
        <div className={styles.navActions}>
          <Link
            href="/saved-trips"
            aria-label={headerT("openSavedTrips")}
            className={styles.iconbutton}
          >
            <Heart
              size={18}
              strokeWidth={2}
              className={
                mounted && savedTripsCount > 0
                  ? "fill-[#182321] text-[#182321]"
                  : ""
              }
            />
            {mounted && savedTripsCount > 0 && (
              <span className={styles.badgeCount}>{savedTripsCount}</span>
            )}
          </Link>

          <Link
            href="/cart"
            aria-label={headerT("openCart")}
            className={styles.iconbutton}
          >
            <ShoppingCart size={18} strokeWidth={2} />
            {mounted && cartItemsCount > 0 && (
              <span className={styles.badgeCount}>{cartItemsCount}</span>
            )}
          </Link>

          <LanguageSwitcher />

          <Link href="/trips" className={styles.navCta}>
            {roveNavT("cta")}
          </Link>

          <button
            type="button"
            aria-label={isOpen ? headerT("closeMenu") : headerT("openMenu")}
            aria-expanded={isOpen}
            aria-controls="mobile-navigation"
            onClick={() => setIsOpen((prev) => !prev)}
            className={`${styles.iconbutton} ${styles.menuBtn}`}
          >
            {isOpen ? <X size={19} /> : <Menu size={19} />}
          </button>
        </div>
      </div>

      {/* Responsive Mobile Navigation Drawer with Expandable Destinations */}
      <AnimatePresence>
        {isOpen && (
          <motion.nav
            id="mobile-navigation"
            aria-label={headerT("mobileNavigation")}
            initial={shouldReduceMotion ? false : { opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={shouldReduceMotion ? undefined : { opacity: 0, y: -6 }}
            transition={{ duration: 0.18, ease: "easeOut" }}
            className={styles.mobileDrawer}
          >
            {navItems.map((item) => {
              const label = navItemT(item.labelKey);
              const active = isActiveHref(item.href);

              if (item.hasMenu && item.menuType === "destinations") {
                return (
                  <div
                    key={item.href}
                    className="flex flex-col border-b border-[#e1e6e3] bg-white"
                  >
                    <div className="flex items-center justify-between">
                      <Link
                        href={item.href}
                        onClick={() => setIsOpen(false)}
                        className={`${styles.navLink} flex-1 ${
                          active ? styles.navLinkActive : ""
                        }`}
                      >
                        {label}
                      </Link>
                      <button
                        type="button"
                        aria-expanded={mobileExpOpen}
                        aria-label={label}
                        onClick={() => setMobileExpOpen((v) => !v)}
                        className="mr-2 grid size-8 place-items-center bg-[#eef3ef] text-[#182321] cursor-pointer"
                      >
                        <ChevronDown
                          size={15}
                          className={`transition-transform duration-200 ${
                            mobileExpOpen ? "rotate-180" : ""
                          }`}
                        />
                      </button>
                    </div>

                    {mobileExpOpen && destinations && destinations.length > 0 && (
                      <div className="grid grid-cols-1 gap-0 border-t border-[#e1e6e3] bg-[#f4f6f4]">
                        <Link
                          href="/experiences"
                          onClick={() => setIsOpen(false)}
                          className="flex items-center justify-between border-b border-[#e1e6e3] bg-[#eef3ef] px-4 py-2.5 text-xs font-bold text-[#0b695d]"
                        >
                          <span>{navItemT("allDestinations")}</span>
                          <ArrowRight size={13} />
                        </Link>
                        {destinations.map((dest) => (
                          <Link
                            key={dest.id}
                            href={`/trips?destinationId=${dest.id}`}
                            onClick={() => setIsOpen(false)}
                            className="flex items-center gap-2.5 border-b border-[#e1e6e3]/70 px-4 py-2 text-xs font-semibold text-[#182321] hover:bg-[#eef3ef]"
                          >
                            <MapPin size={13} className="text-[#0b695d]" />
                            <span className="truncate">{dest.name}</span>
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>
                );
              }

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setIsOpen(false)}
                  className={`${styles.navLink} ${
                    active ? styles.navLinkActive : ""
                  }`}
                >
                  {label}
                </Link>
              );
            })}

            <Link
              href="/faq"
              onClick={() => setIsOpen(false)}
              className={`${styles.navLink} ${
                isActiveHref("/faq") ? styles.navLinkActive : ""
              }`}
            >
              {navItemT("faq")}
            </Link>

            <Link
              href="/trips"
              onClick={() => setIsOpen(false)}
              className="mt-2 inline-flex items-center justify-center gap-2 rounded-full bg-[#182321] px-5 py-3 text-sm font-bold text-white transition-colors hover:bg-[#0b695d]"
            >
              <span>{roveNavT("cta")}</span>
              <ArrowRight size={15} className="text-[#d4f83f]" />
            </Link>
          </motion.nav>
        )}
      </AnimatePresence>
      </header>
    </>
  );
}
