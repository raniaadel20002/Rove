"use client";

import Image, { type ImageProps } from "next/image";
import { useState } from "react";

export interface AppImageProps extends Omit<ImageProps, "onError" | "src"> {
  src?: ImageProps["src"] | null;
  fallbackVariant?: "light" | "white";
  fallbackClassName?: string;
  fallbackLogoClassName?: string;
  onError?: (e: React.SyntheticEvent<HTMLImageElement, Event>) => void;
}

export function LogoPlaceholder({
  variant = "light",
  className = "",
  fill = true,
  width,
  height,
  logoClassName = "",
}: {
  variant?: "light" | "white";
  className?: string;
  fill?: boolean;
  width?: number | `${number}`;
  height?: number | `${number}`;
  logoClassName?: string;
}) {
  const isWhite = variant === "white";

  const containerClasses = [
    fill ? "absolute inset-0" : "relative inline-flex",
    "flex items-center justify-center overflow-hidden select-none",
    isWhite
      ? "bg-gradient-to-br from-[#182321] via-[#192a27] to-[#0b695d]"
      : "bg-gradient-to-br from-[#edf2ec] via-[#f4f6f4] to-[#e1e6e3]",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  const inlineStyle =
    !fill && width && height
      ? { width: typeof width === "number" ? `${width}px` : width, height: typeof height === "number" ? `${height}px` : height }
      : undefined;

  return (
    <div className={containerClasses} style={inlineStyle} aria-hidden="true">
      <div
        className={`flex items-center gap-2 font-[family-name:var(--font-manrope),Arial,sans-serif] opacity-80 ${
          isWhite ? "text-white" : "text-[#182321]"
        } ${logoClassName}`}
      >
        <span className="text-2xl font-bold tracking-[-0.06em] leading-none">
          rove
          <span className={isWhite ? "text-[#d4f83f]" : "text-[#189f79]"}>.</span>
        </span>
      </div>
    </div>
  );
}

export function AppImage({
  src,
  ...props
}: AppImageProps) {
  const sourceKey =
    typeof src === "string" ? src : JSON.stringify(src ?? null);

  return <AppImageWithFallback key={sourceKey} src={src} {...props} />;
}

function AppImageWithFallback({
  src,
  alt,
  fallbackVariant = "light",
  fallbackClassName = "",
  fallbackLogoClassName,
  className,
  fill,
  width,
  height,
  unoptimized,
  onError,
  ...rest
}: AppImageProps) {
  const [hasError, setHasError] = useState(false);

  if (!src || (typeof src === "string" && !src.trim()) || hasError) {
    return (
      <LogoPlaceholder
        variant={fallbackVariant}
        className={fallbackClassName || className}
        fill={fill}
        width={width}
        height={height}
        logoClassName={fallbackLogoClassName}
      />
    );
  }

  const isExternal =
    typeof src === "string" && /^(https?:|blob:|data:)/i.test(src);

  return (
    <Image
      src={src}
      alt={alt || ""}
      className={className}
      fill={fill}
      width={width}
      height={height}
      onError={(event) => {
        setHasError(true);
        onError?.(event);
      }}
      {...rest}
      unoptimized={unoptimized ?? isExternal}
    />
  );
}
