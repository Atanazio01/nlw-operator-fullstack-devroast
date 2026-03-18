interface OgImageProps {
  score: number;
  verdict: string;
  language: string;
  lineCount: number;
  summary: string;
}

export async function OgImage({
  score,
  verdict,
  language,
  lineCount,
  summary,
}: OgImageProps) {
  return (
    <div
      style={{
        width: 1200,
        height: 630,
        backgroundColor: "#0A0A0A",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        padding: 64,
        gap: 28,
      }}
    >
      {/* Logo Row */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 8,
        }}
      >
        <span
          style={{
            color: "#10B981",
            fontSize: 24,
            fontWeight: 700,
            fontFamily: "Geist Mono, monospace",
          }}
        >
          &gt;
        </span>
        <span
          style={{
            color: "#FAFAFA",
            fontSize: 20,
            fontFamily: "Geist Mono, monospace",
          }}
        >
          devroast
        </span>
      </div>

      {/* Score Row */}
      <div
        style={{
          display: "flex",
          alignItems: "baseline",
          gap: 4,
        }}
      >
        <span
          style={{
            color: "#F59E0B",
            fontSize: 160,
            fontWeight: 900,
            fontFamily: "Geist Mono, monospace",
            lineHeight: 1,
          }}
        >
          {score.toFixed(1)}
        </span>
        <span
          style={{
            color: "#737373",
            fontSize: 56,
            fontFamily: "Geist Mono, monospace",
          }}
        >
          /10
        </span>
      </div>

      {/* Verdict Row */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 8,
        }}
      >
        <div
          style={{
            width: 12,
            height: 12,
            borderRadius: "50%",
            backgroundColor: "#EF4444",
          }}
        />
        <span
          style={{
            color: "#EF4444",
            fontSize: 20,
            fontFamily: "Geist, sans-serif",
          }}
        >
          {verdict}
        </span>
      </div>

      {/* Lang Info */}
      <span
        style={{
          color: "#737373",
          fontSize: 16,
          fontFamily: "Geist Mono, monospace",
        }}
      >
        lang: {language} · {lineCount} lines
      </span>

      {/* Roast Quote */}
      <p
        style={{
          color: "#FAFAFA",
          fontSize: 22,
          textAlign: "center",
          maxWidth: 800,
          fontFamily: "Geist, sans-serif",
          lineHeight: 1.5,
          margin: 0,
        }}
      >
        "{summary.length > 100 ? summary.slice(0, 100) + "..." : summary}"
      </p>
    </div>
  );
}
