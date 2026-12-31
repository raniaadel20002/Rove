export interface NormalizedFocalPoint {
  fx: number;
  fy: number;
}

const focalPointCache = new Map<string, NormalizedFocalPoint>();

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function getFallbackFocalPoint(naturalWidth: number, naturalHeight: number): NormalizedFocalPoint {
  const ratio = naturalHeight > 0 ? naturalWidth / naturalHeight : 1;
  // Portrait and square photography tend to place subjects/faces in the upper third.
  if (ratio < 1.15) {
    return { fx: 0.5, fy: 0.3 };
  }
  return { fx: 0.5, fy: 0.38 };
}

/**
 * Computes a normalized subject focal point (fx, fy in [0, 1]) by combining
 * edge/gradient energy, local saturation contrast, and upper-center subject bias.
 * Falls back gracefully when pixels cannot be read due to cross-origin restrictions.
 */
export function detectImageFocalPoint(img: HTMLImageElement): NormalizedFocalPoint {
  const cacheKey = img.currentSrc || img.src;
  const cached = cacheKey ? focalPointCache.get(cacheKey) : undefined;
  if (cached) {
    return cached;
  }

  const naturalWidth = img.naturalWidth;
  const naturalHeight = img.naturalHeight;
  if (!naturalWidth || !naturalHeight) {
    return { fx: 0.5, fy: 0.4 };
  }

  const fallback = getFallbackFocalPoint(naturalWidth, naturalHeight);

  if (typeof document === "undefined") {
    return fallback;
  }

  try {
    const resolvedUrl = new URL(cacheKey, window.location.href);
    if (
      resolvedUrl.origin !== window.location.origin &&
      resolvedUrl.protocol !== "data:" &&
      resolvedUrl.protocol !== "blob:"
    ) {
      if (cacheKey) focalPointCache.set(cacheKey, fallback);
      return fallback;
    }

    const sampleSize = 48;
    const canvas = document.createElement("canvas");
    canvas.width = sampleSize;
    canvas.height = sampleSize;
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    if (!ctx) {
      if (cacheKey) focalPointCache.set(cacheKey, fallback);
      return fallback;
    }

    ctx.drawImage(img, 0, 0, sampleSize, sampleSize);
    const { data } = ctx.getImageData(0, 0, sampleSize, sampleSize);

    let sumWeight = 0;
    let sumX = 0;
    let sumY = 0;

    for (let y = 1; y < sampleSize - 1; y += 1) {
      for (let x = 1; x < sampleSize - 1; x += 1) {
        const idx = (y * sampleSize + x) * 4;
        const r = data[idx];
        const g = data[idx + 1];
        const b = data[idx + 2];

        const lum = 0.299 * r + 0.587 * g + 0.114 * b;
        const lumRight =
          0.299 * data[idx + 4] +
          0.587 * data[idx + 5] +
          0.114 * data[idx + 6];
        const downIdx = idx + sampleSize * 4;
        const lumDown =
          0.299 * data[downIdx] +
          0.587 * data[downIdx + 1] +
          0.114 * data[downIdx + 2];

        const edgeEnergy =
          Math.abs(lum - lumRight) + Math.abs(lum - lumDown);

        const maxCh = Math.max(r, g, b);
        const minCh = Math.min(r, g, b);
        const saturation = maxCh > 0 ? ((maxCh - minCh) / maxCh) * 40 : 0;

        // Skin-tone heuristic boost so faces/people weigh higher than empty sky or sand
        const isWarmSkinTone =
          r > 95 && g > 40 && b > 20 && r > g && r > b && Math.abs(r - g) > 15;
        const skinBoost = isWarmSkinTone ? 22 : 0;

        // Gentle rule-of-thirds / upper-center prior (0..1)
        const nx = x / sampleSize;
        const ny = y / sampleSize;
        const centerPrior =
          1 - 0.35 * Math.abs(nx - 0.5) - 0.25 * Math.abs(ny - 0.38);

        const weight =
          (edgeEnergy * 1.4 + saturation + skinBoost + 2) *
          Math.max(0.2, centerPrior);

        sumWeight += weight;
        sumX += nx * weight;
        sumY += ny * weight;
      }
    }

    if (sumWeight <= 0) {
      if (cacheKey) focalPointCache.set(cacheKey, fallback);
      return fallback;
    }

    const detected: NormalizedFocalPoint = {
      fx: clamp(sumX / sumWeight, 0.25, 0.75),
      fy: clamp(sumY / sumWeight, 0.2, 0.65),
    };

    if (cacheKey) {
      focalPointCache.set(cacheKey, detected);
    }
    return detected;
  } catch {
    if (cacheKey) focalPointCache.set(cacheKey, fallback);
    return fallback;
  }
}

/**
 * Translates an image's normalized focal point into a CSS `object-position`
 * string tailored to the container's rendered dimensions under `object-fit: cover`.
 */
export function computeAutoObjectPosition(img: HTMLImageElement): string | null {
  const natW = img.naturalWidth;
  const natH = img.naturalHeight;
  const boxW = img.clientWidth;
  const boxH = img.clientHeight;

  if (!natW || !natH || !boxW || !boxH) {
    return null;
  }

  const computedFit =
    typeof window !== "undefined" ? window.getComputedStyle(img).objectFit : "";
  if (computedFit && computedFit !== "cover") {
    return null;
  }

  const { fx, fy } = detectImageFocalPoint(img);

  const scale = Math.max(boxW / natW, boxH / natH);
  const renderedW = natW * scale;
  const renderedH = natH * scale;
  const overflowX = renderedW - boxW;
  const overflowY = renderedH - boxH;

  const posX =
    overflowX > 2
      ? clamp((fx * renderedW - 0.5 * boxW) / overflowX, 0, 1) * 100
      : 50;

  // Keep focal subject near 42% of container height to leave comfortable headroom above faces/subjects
  const posY =
    overflowY > 2
      ? clamp((fy * renderedH - 0.42 * boxH) / overflowY, 0, 1) * 100
      : 50;

  return `${Math.round(posX)}% ${Math.round(posY)}%`;
}
