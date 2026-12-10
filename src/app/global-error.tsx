"use client";

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="id">
      <body
        style={{
          margin: 0,
          minHeight: "100svh",
          display: "grid",
          placeItems: "center",
          padding: "1.5rem",
          background: "#f8fafc",
          color: "#1e293b",
          fontFamily: "system-ui, sans-serif",
        }}
      >
        <div
          style={{
            width: "100%",
            maxWidth: "28rem",
            borderRadius: "1.5rem",
            border: "1px solid #e2e8f0",
            background: "#ffffff",
            padding: "2rem",
            textAlign: "center",
            boxShadow: "0 1px 3px rgba(15, 23, 42, 0.08)",
          }}
        >
          <h1 style={{ margin: 0, fontSize: "1.25rem" }}>
            Terjadi kesalahan
          </h1>
          <p style={{ marginTop: "0.5rem", lineHeight: 1.6, color: "#64748b" }}>
            Aplikasi tidak dapat menampilkan halaman ini. Coba muat ulang
            halaman.
          </p>
          <button
            type="button"
            onClick={() => reset()}
            style={{
              marginTop: "1.25rem",
              border: 0,
              borderRadius: "9999px",
              background: "#19335a",
              color: "#ffffff",
              cursor: "pointer",
              fontSize: "0.875rem",
              fontWeight: 500,
              padding: "0.625rem 1rem",
            }}
          >
            Coba lagi
          </button>
        </div>
      </body>
    </html>
  );
}
