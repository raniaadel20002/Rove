"use client";

import { useTranslations } from "next-intl";

import { Link } from "@/src/i18n/navigation";
import { useGetBlogsQuery } from "@/src/features/blogs/api/get-blogs";
import { HomeBlogCard } from "./home-blog-card";
import styles from "@/src/features/home/styles/rove-home.module.css";

export function BlogsSection() {
  const { data: blogs, isLoading, error } = useGetBlogsQuery({
    pageSize: 3,
    pageNumber: 1,
  });
  const t = useTranslations("Blogs");
  const navT = useTranslations("Navigation");

  const displayedBlogs = blogs?.slice(0, 3) || [];

  return (
    <section
      id="blog"
      className={`${styles.section} ${styles.wrap} ${styles.blogSection} `}
    >
      <div className={styles.sectionHead}>
        <div>
          <p className={styles.eyebrow}>
            <span className={styles.eyebrowDot} aria-hidden="true" />
            <span>{t("eyebrow")}</span>
          </p>

          <h2>
            {t("titlePrefix")}
            <br />
            <em>{t("titleHighlight")}</em>
          </h2>
        </div>

        <p className={styles.sectionHeadLead}>{t("subtitle")}</p>
      </div>

      {isLoading && (
        <div className={styles.tripGrid}>
          {[...Array(3)].map((_, i) => (
            <div
              key={i}
              className={`${styles.tripPhoto} animate-pulse rounded-[20px] sm:rounded-[24px] bg-[#edf2ec]`}
            />
          ))}
        </div>
      )}

      {!isLoading && error && (
        <div className={styles.empty} role="alert">
          <p>{t("error")}</p>
        </div>
      )}

      {!isLoading && !error && displayedBlogs.length === 0 && (
        <div className={styles.empty}>
          <p>{t("empty")}</p>
        </div>
      )}

      {!isLoading && !error && displayedBlogs.length > 0 && (
        <div className={styles.tripGrid}>
          {displayedBlogs.map((blog) => (
            <HomeBlogCard key={blog.id} blog={blog} />
          ))}
        </div>
      )}

      <div className={styles.tripBottom}>
        <p className={styles.tripNote}>{t("defaultDescription")}</p>

        <Link
          href={displayedBlogs.length > 0 ? "/blogs" : "/trips"}
          className={`${styles.btn} ${styles.outline}`}
        >
          {displayedBlogs.length > 0 ? t("viewMore") : navT("trips")}
        </Link>
      </div>
    </section>
  );
}
