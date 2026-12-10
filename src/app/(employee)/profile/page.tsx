import type { Metadata } from "next"
import { ProfileContent } from "./_components/profile-content"

export const metadata: Metadata = {
  title: "Profil Akun",
  description: "Kelola data akun karyawan.",
}

export default function ProfilePage() {
  return <ProfileContent />
}
