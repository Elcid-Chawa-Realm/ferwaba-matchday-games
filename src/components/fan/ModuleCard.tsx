import Link from "next/link";
import { ArrowRight, LucideIcon } from "lucide-react";

export function ModuleCard({
  title,
  description,
  status,
  href,
  icon: Icon,
  accent = "text-court-electric",
}: {
  title: string;
  description: string;
  status: string;
  href: string;
  icon: LucideIcon;
  accent?: string;
}) {
  return (
    <Link
      href={href}
      className="group block rounded border border-white/10 bg-white/[0.045] p-4 shadow-glow transition hover:-translate-y-0.5 hover:border-white/20"
    >
      <div className="flex items-start justify-between gap-3">
        <div className={`rounded bg-white/10 p-2 ${accent}`}>
          <Icon size={22} />
        </div>
        <span className="rounded-full border border-white/10 px-3 py-1 text-xs font-bold uppercase tracking-wide text-white/70">
          {status}
        </span>
      </div>
      <h2 className="mt-4 text-xl font-black">{title}</h2>
      <p className="mt-2 min-h-12 text-sm leading-6 text-white/68">{description}</p>
      <div className="mt-4 flex items-center gap-2 text-sm font-black text-court-electric">
        Open <ArrowRight size={16} className="transition group-hover:translate-x-1" />
      </div>
    </Link>
  );
}
