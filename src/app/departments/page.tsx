import { DepartmentsBrowser } from "@/components/catalog/departments-browser"
import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "Departments",
  description:
    "Browse CareSync departments and discover verified doctors by specialty.",
}

export default function DepartmentsPage() {
  return <DepartmentsBrowser />
}
