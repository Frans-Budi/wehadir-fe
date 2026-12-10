"use client";

import { ErrorScreen } from "@/components/shared/error-screen";

export default function ErrorPage() {
  return (
    <ErrorScreen
      code="Error"
      title="Halaman gagal dimuat"
      description="Halaman tidak dapat dimuat karena koneksi terputus atau terjadi kesalahan. Muat ulang halaman untuk mencoba lagi."
      action={{
        label: "Muat ulang",
        onClick: () => window.location.reload(),
      }}
    />
  );
}
