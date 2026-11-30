import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { ReactElement } from "react";
import { LabWorkspace } from "@/components/labs/LabWorkspace";
import { LIVE_LABS, getLabBySlug } from "@/content/labs";
import { AUTHOR_NAME, AUTHOR_URL, SITE_URL } from "@/lib/site";

export const dynamicParams = false;

export function generateStaticParams(): Array<{ slug: string }> {
  return LIVE_LABS.map((lab) => ({ slug: lab.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const lab = getLabBySlug(slug);

  if (!lab) {
    notFound();
  }

  const pageTitle = `${lab.title.es} / ${lab.title.en}`;
  const fullTitle = `${pageTitle} | AI Engineer Laboratory`;
  const description = `${lab.subtitle.es} — ${lab.summary.en}`;
  const canonicalUrl = `${SITE_URL}/labs/${lab.slug}`;
  const ogImageUrl = `${SITE_URL}/labs/${lab.slug}/opengraph-image`;

  return {
    title: pageTitle,
    description,
    keywords: [...lab.concepts.es, ...lab.concepts.en, "AI Engineer Laboratory"],
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      title: fullTitle,
      description,
      url: canonicalUrl,
      siteName: "AI Engineer Laboratory",
      type: "website",
      locale: "es_ES",
      alternateLocale: ["en_US"],
      images: [
        {
          url: ogImageUrl,
          width: 1200,
          height: 630,
          alt: pageTitle,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description,
      images: [
        {
          url: ogImageUrl,
          width: 1200,
          height: 630,
          alt: pageTitle,
        },
      ],
    },
  };
}

export default async function LabPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<ReactElement> {
  const { slug } = await params;
  const lab = getLabBySlug(slug);

  if (!lab) {
    notFound();
  }

  const canonicalUrl = `${SITE_URL}/labs/${lab.slug}`;
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "LearningResource",
    "@id": `${canonicalUrl}#learning-resource`,
    name: `${lab.title.es} / ${lab.title.en}`,
    description: `${lab.subtitle.es} — ${lab.summary.en}`,
    url: canonicalUrl,
    learningResourceType: "Interactive Simulation",
    educationalLevel: lab.level,
    timeRequired: `PT${lab.estimatedMinutes}M`,
    inLanguage: ["es", "en"],
    isAccessibleForFree: lab.tier === "free",
    teaches: [...lab.concepts.es, ...lab.concepts.en],
    author: {
      "@type": "Person",
      name: AUTHOR_NAME,
      url: AUTHOR_URL,
    },
    isPartOf: {
      "@type": "EducationalOccupationalProgram",
      "@id": `${SITE_URL}/#program`,
      name: "AI Engineer Laboratory",
      url: SITE_URL,
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />
      <LabWorkspace lab={lab} />
    </>
  );
}
