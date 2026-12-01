import { GoogleAnalytics } from "@next/third-parties/google";
import type { Metadata } from "next";
import { JetBrains_Mono, Space_Grotesk } from "next/font/google";
import { LanguageProvider } from "@/context/LanguageContext";
import { ThemeProvider } from "@/context/ThemeContext";
import { AUTHOR_NAME, AUTHOR_URL, SITE_URL } from "@/lib/site";
import "./globals.css";

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-space-grotesk",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

const SITE_DESCRIPTION =
  "Conviértete en AI Engineer dominando cómo funcionan los LLMs, tokens, probabilidad, atención, RAG híbrido, agentes y guardrails de producción con simuladores interactivos. / Become an AI Engineer by mastering LLMs, tokenization, softmax sampling, attention, hybrid RAG search, tool-calling agents, and production guardrails interactively.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Laboratorio Ingeniero de IA — De Cero a AI Engineer | AI Engineer Laboratory",
    template: "%s | AI Engineer Laboratory",
  },
  description: SITE_DESCRIPTION,
  keywords: [
    "AI Engineer",
    "LLM",
    "RAG",
    "AI Agents",
    "Interactive AI Guide",
    "Laboratorio Ingeniero de IA",
    "AI Engineer Laboratory",
    "Prompt Guardrails",
  ],
  authors: [{ name: AUTHOR_NAME, url: AUTHOR_URL }],
  creator: AUTHOR_NAME,
  alternates: {
    canonical: SITE_URL,
  },
  openGraph: {
    title: "Laboratorio Ingeniero de IA — De Cero a AI Engineer | AI Engineer Laboratory",
    description: SITE_DESCRIPTION,
    url: SITE_URL,
    siteName: "AI Engineer Laboratory",
    type: "website",
    locale: "es_ES",
    alternateLocale: ["en_US"],
    images: [
      {
        url: `${SITE_URL}/opengraph-image`,
        width: 1200,
        height: 630,
        alt: "AI Engineer Laboratory",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Laboratorio Ingeniero de IA — De Cero a AI Engineer | AI Engineer Laboratory",
    description: SITE_DESCRIPTION,
    images: [
      {
        url: `${SITE_URL}/opengraph-image`,
        width: 1200,
        height: 630,
        alt: "AI Engineer Laboratory",
      },
    ],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
};

const structuredData = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebApplication",
      "@id": `${SITE_URL}/#webapp`,
      name: "Laboratorio Ingeniero de IA | AI Engineer Laboratory",
      alternateName: "AI Engineer Laboratory",
      url: SITE_URL,
      description: SITE_DESCRIPTION,
      applicationCategory: "EducationalApplication",
      operatingSystem: "Any",
      inLanguage: ["es", "en"],
      isAccessibleForFree: true,
      author: {
        "@type": "Person",
        name: AUTHOR_NAME,
        url: AUTHOR_URL,
      },
    },
    {
      "@type": "EducationalOccupationalProgram",
      "@id": `${SITE_URL}/#program`,
      name: "AI Engineer Laboratory — Interactive 5-Station Curriculum",
      url: SITE_URL,
      description:
        "Hands-on interactive laboratory covering LLM tokenization, softmax sampling temperature, retrieval-augmented generation (RAG), finite-state tool-calling agents, and production guardrails.",
      provider: {
        "@type": "Person",
        name: AUTHOR_NAME,
        url: AUTHOR_URL,
      },
      educationalProgramMode: "online",
      inLanguage: ["es", "en"],
    },
  ],
};

const THEME_INIT_SCRIPT = `(function(){try{var s=null;try{s=localStorage.getItem("aienglab-theme");}catch(e){}var d=s==="dark"?true:s==="light"?false:Boolean(window.matchMedia&&window.matchMedia("(prefers-color-scheme: dark)").matches);document.documentElement.classList.toggle("dark",d);}catch(e){}})();`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>): React.ReactElement {
  const gaId = process.env.NEXT_PUBLIC_GA_ID?.trim();

  return (
    <html
      lang="es"
      data-scroll-behavior="smooth"
      className={`${spaceGrotesk.variable} ${jetbrainsMono.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body className="min-h-screen bg-canvas font-sans text-ink antialiased">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
        />
        <ThemeProvider>
          <LanguageProvider>{children}</LanguageProvider>
        </ThemeProvider>
        {gaId ? <GoogleAnalytics gaId={gaId} /> : null}
      </body>
    </html>
  );
}
