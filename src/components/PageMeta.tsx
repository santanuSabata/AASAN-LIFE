import React, { useEffect } from 'react';
import { useAppRouter } from '../context/RouterContext';

const SITE_ORIGIN = 'https://aasanbimaedu.com';
const DEFAULT_OG_IMAGE = `${SITE_ORIGIN}/og-image.jpg`;

interface PageMetaProps {
  title: string;
  description: string;
  keywords?: string;
  canonicalPath?: string;
  ogImage?: string;
  noIndex?: boolean;
  structuredData?: Record<string, unknown>;
}

function upsertMetaTag(
  attribute: 'name' | 'property',
  key: string,
  content: string
) {
  let element = document.querySelector<HTMLMetaElement>(
    `meta[${attribute}="${key}"]`
  );
  if (!element) {
    element = document.createElement('meta');
    element.setAttribute(attribute, key);
    document.head.appendChild(element);
  }
  element.setAttribute('content', content);
}

export const PageMeta: React.FC<PageMetaProps> = ({
  title,
  description,
  canonicalPath,
  ogImage = DEFAULT_OG_IMAGE,
  noIndex = false,
  structuredData,
}) => {
  const { currentPath } = useAppRouter();

  useEffect(() => {
    const resolvedPath = canonicalPath ?? currentPath ?? '/';
    const normalizedPath =
      resolvedPath === '/' ? '/' : `/${resolvedPath.replace(/^\/+|\/+$/g, '')}`;
    const canonicalUrl = `${SITE_ORIGIN}${normalizedPath}`;

    // 1. Document Title & Robots
    document.title = title;
    upsertMetaTag('name', 'description', description);
    upsertMetaTag('name', 'robots', noIndex ? 'noindex, nofollow' : 'index, follow');

    // Remove legacy meta keywords if present
    const legacyKeywords = document.querySelector('meta[name="keywords"]');
    if (legacyKeywords) {
      legacyKeywords.remove();
    }

    // 2. Canonical Link Tag
    let canonicalLink = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!canonicalLink) {
      canonicalLink = document.createElement('link');
      canonicalLink.setAttribute('rel', 'canonical');
      document.head.appendChild(canonicalLink);
    }
    canonicalLink.setAttribute('href', canonicalUrl);

    // 3. Open Graph & Twitter Tags
    upsertMetaTag('property', 'og:type', 'website');
    upsertMetaTag('property', 'og:site_name', 'AASAN BIMA EDUCATION');
    upsertMetaTag('property', 'og:title', title);
    upsertMetaTag('property', 'og:description', description);
    upsertMetaTag('property', 'og:url', canonicalUrl);
    upsertMetaTag('property', 'og:image', ogImage);

    upsertMetaTag('name', 'twitter:card', 'summary_large_image');
    upsertMetaTag('name', 'twitter:title', title);
    upsertMetaTag('name', 'twitter:description', description);
    upsertMetaTag('name', 'twitter:image', ogImage);

    // 4. Optional Route-Specific Structured Data (JSON-LD)
    const scriptId = 'route-structured-data';
    const existingScript = document.getElementById(scriptId);
    if (structuredData) {
      const script = existingScript ?? document.createElement('script');
      script.id = scriptId;
      script.setAttribute('type', 'application/ld+json');
      script.textContent = JSON.stringify(structuredData);
      if (!existingScript) {
        document.head.appendChild(script);
      }
    } else if (existingScript) {
      existingScript.remove();
    }
  }, [title, description, canonicalPath, currentPath, ogImage, noIndex, structuredData]);

  return null;
};