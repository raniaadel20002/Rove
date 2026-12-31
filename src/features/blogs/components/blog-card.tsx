"use client";

import { AppImage } from "@/src/shared/components/app-image";
import { useTranslations } from "next-intl";
import { generateSlug } from "@/src/features/tours/utils/slugify";
import type { Blog } from "@/src/features/admin/blogs/types";
import { Link } from "@/src/i18n/navigation";

interface BlogCardProps {
  blog: Blog;
}

export function BlogCard({ blog }: BlogCardProps) {
  const t = useTranslations("Blogs");

  // Clean description snippet of markdown / HTML tags
  const cleanSnippet = (blog.content || blog.title || "")
    .replace(/<[^>]*>?/gm, "")
    .replace(/[#*_`~>[\]]/g, "")
    .trim();

  // Extract category or use default
  const category = blog.blogSections?.[0]?.title || t("defaultCategory");

  const slug = generateSlug(blog.id, blog.title);

  return (
    <Link href={`/blogs/${slug}`} className="group block h-full">
      <article className="flex h-full flex-col overflow-hidden rounded-[22px] border border-[#e1e6e3] bg-white transition-all duration-200 hover:-translate-y-1 hover:border-[#a1c5af] hover:shadow-[0_12px_30px_rgba(24,35,33,0.08)]">
        {/* Blog Image - Fixed 255px height */}
        <div className="relative h-[255px] w-full shrink-0 overflow-hidden bg-[#192a27]">
          <AppImage
            src={blog.imageUrl}
            alt={blog.title}
            fill
            fallbackLogoClassName="!h-auto !w-[65%] !max-h-none !max-w-[260px]"
            sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
            className="object-cover object-center transition-transform duration-500 group-hover:scale-105"
          />
        </div>

        {/* Content Body */}
        <div className="flex flex-1 flex-col p-[27px]">
          {/* Category Tag */}
          <small className="mb-[10px] text-xs font-bold uppercase tracking-[0.1em] text-[#0b695d]">
            {category}
          </small>

          {/* Title */}
          <h3 className="my-[10px] font-heading text-2xl font-extrabold leading-tight text-[#182321] group-hover:text-[#0b695d] transition-colors">
            {blog.title}
          </h3>

          {/* Description snippet */}
          <p className="mb-[18px] line-clamp-3 text-[15px] leading-relaxed text-[#626d6b]">
            {cleanSnippet || t("defaultDescription")}
          </p>

          {/* Read Article Cue */}
          <span className="mt-auto inline-flex items-center gap-2 font-bold text-[#0b695d] transition-colors group-hover:text-[#182321]">
            <span>{t("readMore")}</span>
            <span aria-hidden="true">→</span>
          </span>
        </div>
      </article>
    </Link>
  );
}
