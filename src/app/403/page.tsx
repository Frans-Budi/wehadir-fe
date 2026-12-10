import type { Metadata } from "next";
import { Suspense } from "react";
import { FullPageLoader } from "@/components/shared/full-page-loader";
import { ForbiddenContent } from "./_components/forbidden-content";

export const metadata: Metadata = {
  title: "Akses Ditolak",
  description: "Alamat ini tidak dapat diakses dengan peran akun Anda.",
};

export default function ForbiddenPage() {
  return (
    <Suspense fallback={<FullPageLoader />}>
      <ForbiddenContent />
    </Suspense>
  );
}
