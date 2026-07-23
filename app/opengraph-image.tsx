import { ImageResponse } from "next/og";

export const runtime = "edge";
export const alt = "BookKara — Smart Bus Ticket Booking";
export const size = { width: 1200, height: 1200 };
export const contentType = "image/png";

export default function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "1200px",
          height: "1200px",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          background: "linear-gradient(135deg, #0c2a3d 0%, #0c4a6e 60%, #0369a1 100%)",
          fontFamily: "sans-serif",
        }}
      >
        {/* Bus icon box */}
        <div
          style={{
            width: "280px",
            height: "280px",
            borderRadius: "64px",
            background: "linear-gradient(135deg, #4FBCC0 0%, #0E6B84 100%)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            marginBottom: "60px",
            boxShadow: "0 20px 60px rgba(0,0,0,0.4)",
          }}
        >
          {/* Simple bus icon using divs */}
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "8px" }}>
            {/* Bus body */}
            <div
              style={{
                width: "140px",
                height: "90px",
                background: "#FFFFFF",
                borderRadius: "18px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <div
                style={{
                  width: "112px",
                  height: "58px",
                  background: "#1F8AA1",
                  borderRadius: "10px",
                }}
              />
            </div>
            {/* Wheels */}
            <div style={{ display: "flex", gap: "60px" }}>
              <div
                style={{
                  width: "28px",
                  height: "28px",
                  borderRadius: "50%",
                  background: "#FFFFFF",
                }}
              />
              <div
                style={{
                  width: "28px",
                  height: "28px",
                  borderRadius: "50%",
                  background: "#FFFFFF",
                }}
              />
            </div>
          </div>
        </div>

        {/* "Book" text */}
        <div
          style={{
            fontSize: "200px",
            fontWeight: 800,
            lineHeight: 1,
            color: "#4FBCC0",
            letterSpacing: "-4px",
            textShadow: "0 4px 20px rgba(79,188,192,0.3)",
          }}
        >
          Book
        </div>

        {/* "Kara" text */}
        <div
          style={{
            fontSize: "200px",
            fontWeight: 800,
            lineHeight: 1,
            color: "#F08A64",
            letterSpacing: "-4px",
            textShadow: "0 4px 20px rgba(240,138,100,0.3)",
            marginTop: "8px",
          }}
        >
          Kara
        </div>

        {/* Tagline */}
        <div
          style={{
            marginTop: "48px",
            fontSize: "40px",
            fontWeight: 500,
            color: "rgba(255,255,255,0.55)",
            letterSpacing: "6px",
            textTransform: "uppercase",
          }}
        >
          Smart Bus Booking
        </div>
      </div>
    ),
    { ...size }
  );
}
