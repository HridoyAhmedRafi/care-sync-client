import {
  Activity,
  Baby,
  Bone,
  Brain,
  Ear,
  Eye,
  HeartPulse,
  Microscope,
  Sparkles,
  Stethoscope,
  type LucideIcon,
} from "lucide-react"

const ICONS: Record<string, LucideIcon> = {
  "heart-pulse": HeartPulse,
  brain: Brain,
  baby: Baby,
  sparkles: Sparkles,
  bone: Bone,
  stethoscope: Stethoscope,
  eye: Eye,
  ear: Ear,
  activity: Activity,
  microscope: Microscope,
}

export function DepartmentIcon({
  icon,
  className,
}: {
  icon: string
  className?: string
}) {
  const Icon = ICONS[icon] ?? Stethoscope
  return <Icon className={className} />
}

export const DEPARTMENT_ICON_OPTIONS = [
  { value: "heart-pulse", label: "Heart / Cardiology" },
  { value: "brain", label: "Brain / Neurology" },
  { value: "baby", label: "Baby / Pediatrics" },
  { value: "sparkles", label: "Skin / Dermatology" },
  { value: "bone", label: "Bone / Orthopedics" },
  { value: "stethoscope", label: "General medicine" },
  { value: "eye", label: "Eye care" },
  { value: "ear", label: "Ear / ENT" },
  { value: "activity", label: "Vitals / Diagnostics" },
  { value: "microscope", label: "Laboratory" },
]
