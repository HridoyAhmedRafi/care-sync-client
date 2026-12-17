import { DoctorDetail } from "@/components/catalog/doctor-detail"
import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "Doctor profile",
  description:
    "View a verified CareSync doctor's specialties, qualifications, experience and consultation details.",
}

export default async function DoctorDetailPage({
  params,
}: PageProps<"/doctors/[id]">) {
  const { id } = await params
  return <DoctorDetail id={id} />
}
