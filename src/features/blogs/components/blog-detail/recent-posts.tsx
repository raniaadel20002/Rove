"use client";

import Link from "next/link";
import { AppImage } from "@/src/shared/components/app-image";
import { ArrowRight, Sparkles } from "lucide-react";
import { useTranslations } from "next-intl";
import { generateSlug } from "@/src/features/tours/utils/slugify";
import type { Blog } from "@/src/features/admin/blogs/types";

interface RecentPostsProps {
  blogs: Blog[];
  currentBlogId: number;
}

export function RecentPosts({ blogs, currentBlogId }: RecentPostsProps) {
  const t = useTranslations("BlogDetail");
  const blogsT = useTranslations("Blogs");

  const filteredBlogs = blogs.filter((blog) => blog.id !== currentBlogId).slice(0, 3);

  if (filteredBlogs.length === 0) {
    return null;
  }

  return (
    <div className="rounded-[24px] border border-[#e1e6e3] bg-white p-6 shadow-[0_4px_24px_rgba(24,35,33,0.06)]">
      {/* Header */}
      <div className="mb-5 flex items-center gap-2 text-[var(--color-deep-ocean)]">
        <Sparkles size={18} className="text-[#0b695d]" />
        <h3 className="text-base font-bold tracking-tight">{t("recent.title")}</h3>
      </div>

      <div className="space-y-4">
        {filteredBlogs.map((blog) => (
          <Link
            key={blog.id}
            href={`/blogs/${generateSlug(blog.id, blog.title)}`}
            className="group flex gap-3.5 transition-all"
          >
            {/* Thumbnail */}
            <div className="relative h-16 w-20 shrink-0 overflow-hidden rounded-[14px] bg-[#eef3ef]">
              <AppImage
                src={blog.imageUrl}
                alt={blog.title}
                fill
                fallbackLogoClassName="!h-auto !w-[65%] !max-h-none"
                className="object-cover transition-transform duration-300 group-hover:scale-105"
                sizes="80px"
              />
            </div>

            {/* Content */}
            <div className="flex-1 min-w-0 flex flex-col justify-center">
              <h4 className="line-clamp-2 text-xs sm:text-[13px] font-bold leading-snug text-[var(--color-deep-ocean)] transition-colors group-hover:text-[var(--color-ocean)]">
                {blog.title}
              </h4>
              <span className="mt-1 inline-flex items-center gap-1 text-[11px] font-bold text-[var(--color-ocean)]">
                <span>{blogsT("readMore")}</span>
                <ArrowRight size={11} />
              </span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
