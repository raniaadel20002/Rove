"use client";

import { useTranslations } from "next-intl";

import { Link } from "@/src/i18n/navigation";
import { AppImage } from "@/src/shared/components/app-image";
import { generateSlug } from "@/src/features/tours/utils/slugify";
import type { Blog } from "@/src/features/admin/blogs/types";
import styles from "@/src/features/home/styles/rove-home.module.css";

interface HomeBlogCardProps {
  blog: Blog;
}

export function HomeBlogCard({ blog }: HomeBlogCardProps) {
  const t = useTranslations("Blogs");
  const tDetail = useTranslations("BlogDetail");

  const cleanSnippet = (blog.content || blog.title || "")
    .replace(/<[^>]*>?/gm, "")
    .replace(/[#*_`~>[\]]/g, "")
    .trim();

  const allText = `${blog.content || ""} ${
    blog.blogSections?.map((s) => `${s.title} ${s.content}`).join(" ") || ""
  }`;
  const wordCount = allText.trim().split(/\s+/).filter(Boolean).length;
  const readingTimeMinutes = Math.max(1, Math.ceil(wordCount / 200));

  const category = blog.blogSections?.[0]?.title?.trim() || t("defaultCategory");
  const blogUrl = `/blogs/${generateSlug(blog.id, blog.title)}`;

  return (
    <article className={styles.tripCard}>
      <Link
        href={blogUrl}
        aria-label={blog.title}
        className="absolute inset-0 z-10"
      />

      <div className={styles.tripPhoto}>
        <AppImage
          src={blog.imageUrl}
          alt={blog.title}
          fill
          sizes="(max-width: 580px) 100vw, (max-width: 880px) 50vw, 33vw"
          className={styles.tripImg}
        />

        <div className={styles.tripShade} aria-hidden="true" />

        <div className={styles.tripTop}>
          <span className={styles.tripLabel}>
            <span className={styles.clockIcon} aria-hidden="true" />
            <span>
              {readingTimeMinutes} {tDetail("meta.minRead")}
            </span>
          </span>
        </div>

        <div className={styles.tripBody}>
          <div className={styles.tripMeta}>
            <span className="truncate">{category}</span>
          </div>

          <h3 className="line-clamp-2">{blog.title}</h3>

          <p className="line-clamp-2">
            {cleanSnippet || t("defaultDescription")}
          </p>

          <div className={styles.tripFooter}>
            <span className="text-xs font-bold text-[#d6e5e1]">
              {t("defaultCategory")}
            </span>

            <Link href={blogUrl} className={styles.detailBtn}>
              {t("readMore")}
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}
