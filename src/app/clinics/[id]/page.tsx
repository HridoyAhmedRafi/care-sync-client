import { ClinicDetail } from "@/components/catalog/clinic-detail"
import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "Clinic profile",
  description:
    "View a verified CareSync clinic's specialties, location and associated doctors.",
}

export default async function ClinicDetailPage({
  params,
}: PageProps<"/clinics/[id]">) {
  const { id } = await params
  return <ClinicDetail id={id} />
}
