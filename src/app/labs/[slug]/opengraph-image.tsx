import { ImageResponse } from "next/og";
import { getLabBySlug } from "@/content/labs";
import { AUTHOR_NAME } from "@/lib/site";

export const alt = "AI Engineer Laboratory";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export default async function OpenGraphImage({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<ImageResponse> {
  const { slug } = await params;
  const lab = getLabBySlug(slug);

  const labIndex = lab?.index ?? "01";
  const titleEn = lab?.title.en ?? "AI Engineer Laboratory";
  const subtitleEs =
    lab?.subtitle.es ?? "Simulador interactivo de ingeniería de IA";
  const concepts = lab?.concepts.en.slice(0, 4) ?? [
    "LLM",
    "Simulation",
    "Interactive",
  ];

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          backgroundColor: "#ECECE7",
          backgroundImage:
            "radial-gradient(rgba(20, 20, 19, 0.16) 1.5px, transparent 1.5px)",
          backgroundSize: "24px 24px",
          padding: "48px",
          color: "#141413",
          fontFamily: "sans-serif",
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              backgroundColor: "#FF4D00",
              color: "#141413",
              border: "2px solid #141413",
              padding: "8px 18px",
              fontSize: "20px",
              fontWeight: 700,
              letterSpacing: "0.08em",
            }}
          >
            <span>{`LAB ${labIndex}`}</span>
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "10px",
              backgroundColor: "#F6F6F2",
              border: "2px solid #141413",
              padding: "8px 16px",
              fontSize: "18px",
              fontWeight: 600,
            }}
          >
            <div
              style={{
                width: "12px",
                height: "12px",
                borderRadius: "9999px",
                backgroundColor: "#0D9488",
                border: "1.5px solid #141413",
              }}
            />
            <span>AI ENGINEER LABORATORY</span>
          </div>
        </div>

        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "18px",
            backgroundColor: "#F6F6F2",
            border: "2.5px solid #141413",
            boxShadow: "8px 8px 0px #141413",
            padding: "40px 44px",
          }}
        >
          <div
            style={{
              display: "flex",
              fontSize: "18px",
              fontWeight: 700,
              color: "#5C5C57",
              letterSpacing: "0.1em",
            }}
          >
            <span>{lab?.codeTag ?? "SIMULATOR // INTERACTIVE"}</span>
          </div>

          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: "8px",
            }}
          >
            <span
              style={{
                fontSize: "52px",
                fontWeight: 700,
                lineHeight: 1.08,
                letterSpacing: "-0.02em",
                color: "#141413",
              }}
            >
              {titleEn}
            </span>
            <span
              style={{
                fontSize: "28px",
                fontWeight: 600,
                lineHeight: 1.2,
                color: "#5C5C57",
              }}
            >
              {subtitleEs}
            </span>
          </div>

          <div
            style={{
              display: "flex",
              gap: "12px",
              flexWrap: "wrap",
              marginTop: "6px",
            }}
          >
            {concepts.map((concept) => (
              <div
                key={concept}
                style={{
                  display: "flex",
                  backgroundColor: "#E3E3DC",
                  border: "1.5px solid #141413",
                  padding: "6px 14px",
                  fontSize: "16px",
                  fontWeight: 700,
                }}
              >
                <span>{concept}</span>
              </div>
            ))}
          </div>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            fontSize: "18px",
            fontWeight: 600,
            color: "#5C5C57",
          }}
        >
          <span>aienglab.vercel.app</span>
          <span>{`ENGINEERED BY ${AUTHOR_NAME.toUpperCase()}`}</span>
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}
