import { ImageResponse } from "next/og";

export const alt = "Laboratorio Ingeniero de IA | AI Engineer Laboratory";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

const STATION_TAGS = [
  "01 // INTRO",
  "02 // TOKENS",
  "03 // SOFTMAX",
  "04 // ATTENTION",
  "05 // RAG",
  "06 // AGENTS",
  "07 // GUARDRAILS",
] as const;

export default function OpenGraphImage(): ImageResponse {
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
        {/* Top hardware status bar */}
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
              gap: "12px",
              backgroundColor: "#FF4D00",
              color: "#141413",
              border: "2px solid #141413",
              padding: "8px 16px",
              fontSize: "20px",
              fontWeight: 700,
              letterSpacing: "0.08em",
            }}
          >
            <span>AI ENGINEER PATH // 01-07</span>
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
            <span>SYS.STATUS: ONLINE</span>
          </div>
        </div>

        {/* Center blueprint module card */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "20px",
            backgroundColor: "#F6F6F2",
            border: "2.5px solid #141413",
            boxShadow: "8px 8px 0px #141413",
            padding: "40px 44px",
          }}
        >
          <div
            style={{
              display: "flex",
              fontSize: "20px",
              fontWeight: 700,
              color: "#5C5C57",
              letterSpacing: "0.1em",
            }}
          >
            <span>INTERACTIVE AI ENGINEERING WORKBENCH</span>
          </div>

          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: "6px",
            }}
          >
            <span
              style={{
                fontSize: "58px",
                fontWeight: 700,
                lineHeight: 1.05,
                letterSpacing: "-0.02em",
                color: "#141413",
              }}
            >
              Laboratorio Ingeniero de IA
            </span>
            <span
              style={{
                fontSize: "34px",
                fontWeight: 600,
                lineHeight: 1.15,
                color: "#FF4D00",
              }}
            >
              AI Engineer Laboratory
            </span>
          </div>

          <div
            style={{
              display: "flex",
              gap: "12px",
              flexWrap: "wrap",
              marginTop: "8px",
            }}
          >
            {STATION_TAGS.map((tag) => (
              <div
                key={tag}
                style={{
                  display: "flex",
                  backgroundColor: "#E3E3DC",
                  border: "1.5px solid #141413",
                  padding: "6px 14px",
                  fontSize: "17px",
                  fontWeight: 700,
                }}
              >
                <span>{tag}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom attribution line */}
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
          <span>ENGINEERED BY NICOLÁS VALENZUELA</span>
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}
