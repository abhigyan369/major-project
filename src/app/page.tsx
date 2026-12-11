import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Award,
  BarChart3,
  BookOpenCheck,
  Building2,
  CheckCircle2,
  ChevronRight,
  FileSpreadsheet,
  Globe2,
  GraduationCap,
  Landmark,
  LibraryBig,
  LineChart,
  MapPin,
  Menu,
  NotebookPen,
  ShieldCheck,
  Sparkles,
  Users,
  Workflow,
} from "lucide-react";

const NAV_LINKS = [
  { label: "Platform", href: "#platform" },
  { label: "Workflow", href: "#process" },
  { label: "Institution", href: "#institution" },
  { label: "Contact", href: "#contact" },
];

const INSTITUTION_STATS = [
  {
    value: "1946",
    label: "Established",
    detail: "Eight decades of engineering education",
    icon: Landmark,
  },
  {
    value: "10",
    label: "Departments",
    detail: "Engineering, sciences and applications",
    icon: Building2,
  },
  {
    value: "480+",
    label: "Faculty & scholars",
    detail: "One connected research community",
    icon: Users,
  },
  {
    value: "80",
    label: "Years of excellence",
    detail: "A legacy that keeps growing",
    icon: Award,
  },
];

const FEATURES = [
  {
    icon: BookOpenCheck,
    title: "Unified research repository",
    description:
      "A single, verified record of journal articles, conference papers, books, and patents — complete with DOI, ISSN, authorship, and citation metadata.",
    accent: "bg-amber-50 text-amber-700 ring-amber-100",
  },
  {
    icon: Globe2,
    title: "Scopus & Web of Science intelligence",
    description:
      "Track quartiles, impact factors, indexing status, and citation counts that count towards NIRF, NAAC, and institutional rankings.",
    accent: "bg-blue-50 text-blue-700 ring-blue-100",
  },
  {
    icon: Workflow,
    title: "Transparent approvals",
    description:
      "Faculty submissions flow through structured review with revision requests, admin verification, and a complete, tamper-evident audit trail.",
    accent: "bg-emerald-50 text-emerald-700 ring-emerald-100",
  },
  {
    icon: BarChart3,
    title: "Live analytics",
    description:
      "Department scorecards, faculty performance, Q1/Q2 ratios, and year-on-year research trends — updated as records are verified.",
    accent: "bg-violet-50 text-violet-700 ring-violet-100",
  },
  {
    icon: FileSpreadsheet,
    title: "NIRF-ready reporting",
    description:
      "Generate filtered, presentation-ready reports and export research data for statutory and accreditation submissions in seconds.",
    accent: "bg-rose-50 text-rose-700 ring-rose-100",
  },
  {
    icon: LibraryBig,
    title: "Secure document vault",
    description:
      "Attach published manuscripts, acceptance letters, and supporting proofs with role-based access and full lifecycle tracking.",
    accent: "bg-cyan-50 text-cyan-700 ring-cyan-100",
  },
];

const WORKFLOW_STEPS = [
  {
    icon: GraduationCap,
    title: "Create your faculty profile",
    description:
      "Register with your institutional email, department, and designation to join the institute's research network.",
  },
  {
    icon: NotebookPen,
    title: "Submit publication details",
    description:
      "Add the journal or venue, indexing, authorship, funding, and supporting documents in a guided submission form.",
  },
  {
    icon: ShieldCheck,
    title: "Get verified by the research cell",
    description:
      "Administrators review every record, approve verified entries, or request revisions with clear feedback.",
  },
  {
    icon: LineChart,
    title: "Measure institutional impact",
    description:
      "Verified publications instantly feed live dashboards and NIRF-aligned reports for the institute.",
  },
];

const INSTITUTION_HIGHLIGHTS = [
  "Autonomous institution affiliated to VTU, Belagavi",
  "Ten departments across South and North campuses",
  "Research spanning AI/ML, VLSI, thermal, structural and applied sciences",
  "Research governance aligned to NIRF and NAAC frameworks",
];

export default function HomePage() {
  const year = new Date().getFullYear();

  return (
    <div className="min-h-screen bg-white font-sans text-slate-900">
      <header className="sticky top-0 z-50 border-b border-slate-200/80 bg-white/85 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:h-20 sm:px-6 lg:px-8">
          <Link href="/" className="flex min-w-0 items-center gap-3" aria-label="NIE Mysuru home">
            <Image
              src="/nie-logo.svg"
              alt="The National Institute of Engineering emblem"
              width={560}
              height={700}
              unoptimized
              priority
              className="h-11 w-auto shrink-0 sm:h-14"
            />
            <div className="min-w-0 leading-tight">
              <p className="hidden truncate text-[13px] font-bold tracking-tight text-slate-900 sm:block">
                The National Institute of Engineering
              </p>
              <p className="text-[13px] font-bold tracking-tight text-slate-900 sm:hidden">
                NIE Mysuru
              </p>
              <p className="mt-0.5 truncate text-[9px] font-semibold uppercase tracking-[0.18em] text-slate-500">
                Research Publication Portal
              </p>
            </div>
          </Link>

          <nav className="hidden items-center gap-8 md:flex" aria-label="Primary">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="text-xs font-semibold text-slate-600 transition-colors hover:text-slate-950"
              >
                {link.label}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <Link
              href="/login"
              className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 shadow-sm transition-colors hover:border-slate-300 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 focus-visible:ring-offset-2"
            >
              Sign in
            </Link>
            <Link
              href="/signup"
              className="hidden shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 focus-visible:ring-offset-2 sm:inline-flex"
            >
              <span>Create account</span>
              <ArrowRight className="h-3.5 w-3.5 text-amber-400" />
            </Link>

            <details className="relative shrink-0 md:hidden">
              <summary
                aria-label="Open navigation menu"
                className="inline-flex h-9 w-9 cursor-pointer list-none items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 transition-colors hover:bg-slate-50 [&::-webkit-details-marker]:hidden"
              >
                <Menu className="h-4 w-4" />
              </summary>
              <div className="absolute right-0 mt-2 w-48 rounded-xl border border-slate-200 bg-white p-2 shadow-xl">
                {NAV_LINKS.map((link) => (
                  <a
                    key={link.href}
                    href={link.href}
                    className="block rounded-lg px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 hover:text-slate-950"
                  >
                    {link.label}
                  </a>
                ))}
                <Link
                  href="/signup"
                  className="mt-1 flex items-center justify-between rounded-lg bg-slate-900 px-3 py-2 text-xs font-semibold text-white"
                >
                  <span>Create account</span>
                  <ArrowRight className="h-3.5 w-3.5 text-amber-400" />
                </Link>
              </div>
            </details>
          </div>
        </div>
      </header>

      <main>
        <section className="relative isolate overflow-hidden bg-slate-950">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,rgba(245,158,11,0.16),transparent_55%)]" />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_right,rgba(37,99,235,0.22),transparent_55%)]" />
          <div className="hero-grid-pattern absolute inset-0" />

          <div className="relative mx-auto grid max-w-7xl items-center gap-14 px-4 py-20 sm:px-6 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16 lg:px-8 lg:py-28">
            <div className="animate-nie-fade-up">
              <span className="inline-flex items-center gap-2 rounded-full border border-amber-400/25 bg-amber-400/10 px-4 py-1.5 text-[10px] font-bold uppercase tracking-[0.18em] text-amber-300">
                <Sparkles className="h-3.5 w-3.5" />
                Research Publication Management System
              </span>

              <h1 className="mt-7 text-4xl font-extrabold leading-[1.05] tracking-tight text-white sm:text-5xl lg:text-6xl">
                Advancing research.
                <span className="mt-2 block bg-gradient-to-r from-amber-200 via-amber-400 to-orange-400 bg-clip-text text-transparent">
                  Measuring impact.
                </span>
              </h1>

              <p className="mt-6 max-w-xl text-sm leading-7 text-slate-300 sm:text-base">
                The official research publication portal of The National Institute of
                Engineering, Mysuru. Track, verify, and celebrate the institute&apos;s
                scholarly output — from faculty submissions to NIRF-ready reports.
              </p>

              <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
                <Link
                  href="/login"
                  className="group inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-amber-400 to-amber-500 px-6 py-3.5 text-sm font-bold text-slate-950 shadow-lg shadow-amber-500/25 transition-all hover:from-amber-300 hover:to-amber-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950"
                >
                  <span>Sign in to the portal</span>
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </Link>
                <Link
                  href="/publications"
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/5 px-6 py-3.5 text-sm font-semibold text-white backdrop-blur transition-colors hover:border-white/25 hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950"
                >
                  Browse publications
                  <ChevronRight className="h-4 w-4 text-amber-400" />
                </Link>
              </div>

              <ul className="mt-9 flex flex-wrap gap-x-6 gap-y-3">
                {[
                  "Scopus & Web of Science tracking",
                  "NIRF-ready reports",
                  "Role-based approvals",
                ].map((item) => (
                  <li key={item} className="flex items-center gap-2 text-xs text-slate-300">
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-amber-400" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="relative mx-auto w-full max-w-md lg:max-w-none">
              <div className="relative mx-auto w-full max-w-sm">
                <div className="absolute -inset-8 rounded-full bg-gradient-to-br from-amber-400/25 via-transparent to-blue-500/25 blur-3xl" />
                <div className="absolute -inset-5 rounded-[3rem] border border-white/10" />
                <div className="absolute -inset-12 hidden rounded-full border border-dashed border-white/10 sm:block" />

                <div className="relative rounded-[2rem] border border-white/10 bg-white/5 p-3 shadow-2xl backdrop-blur">
                  <div className="rounded-[1.6rem] bg-white p-6 sm:p-8">
                    <Image
                      src="/nie-logo.svg"
                      alt="NIE emblem with the institute's gear, bridge and stars insignia"
                      width={560}
                      height={700}
                      unoptimized
                      priority
                      className="mx-auto h-auto w-44 sm:w-52"
                    />
                    <div className="mt-5 border-t border-slate-100 pt-4 text-center">
                      <p className="text-[11px] font-bold uppercase tracking-[0.25em] text-slate-900">
                        NIE Mysuru
                      </p>
                      <p className="mt-1 text-[9px] font-semibold uppercase tracking-[0.2em] text-slate-500">
                        Est. 1946 · Autonomous · VTU Affiliated
                      </p>
                    </div>
                  </div>
                </div>

                <div className="animate-nie-float absolute -left-6 top-16 hidden items-center gap-2.5 rounded-xl border border-white/10 bg-slate-900/90 px-3.5 py-2.5 shadow-xl backdrop-blur sm:flex lg:-left-12">
                  <span className="rounded-lg bg-emerald-400/15 p-1.5">
                    <ShieldCheck className="h-4 w-4 text-emerald-300" />
                  </span>
                  <div>
                    <p className="text-[11px] font-semibold text-white">NIRF-ready</p>
                    <p className="text-[9px] text-slate-400">Verified reporting</p>
                  </div>
                </div>

                <div className="animate-nie-float absolute -right-5 top-1/3 hidden items-center gap-2.5 rounded-xl border border-white/10 bg-slate-900/90 px-3.5 py-2.5 shadow-xl backdrop-blur [animation-delay:1.2s] sm:flex lg:-right-10">
                  <span className="rounded-lg bg-amber-400/15 p-1.5">
                    <BarChart3 className="h-4 w-4 text-amber-300" />
                  </span>
                  <div>
                    <p className="text-[11px] font-semibold text-white">Q1 & Q2 tracking</p>
                    <p className="text-[9px] text-slate-400">Scopus insights</p>
                  </div>
                </div>

                <div className="absolute -bottom-5 left-1/2 hidden -translate-x-1/2 sm:block">
                  <div className="animate-nie-float flex items-center gap-2.5 rounded-xl border border-white/10 bg-slate-900/90 px-3.5 py-2.5 shadow-xl backdrop-blur [animation-delay:0.6s]">
                    <span className="rounded-lg bg-blue-400/15 p-1.5">
                      <Users className="h-4 w-4 text-blue-300" />
                    </span>
                    <div>
                      <p className="text-[11px] font-semibold text-white">480+ faculty</p>
                      <p className="text-[9px] text-slate-400">One research community</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="border-b border-slate-200 bg-white" aria-label="Institutional facts">
          <div className="mx-auto grid max-w-7xl grid-cols-2 gap-8 px-4 py-12 sm:grid-cols-4 sm:gap-0 sm:divide-x sm:divide-slate-200 sm:px-6 lg:px-8">
            {INSTITUTION_STATS.map((stat) => {
              const Icon = stat.icon;
              return (
                <div
                  key={stat.label}
                  className="flex items-start gap-3.5 sm:justify-center sm:px-6 sm:first:pl-0 sm:last:pr-0"
                >
                  <span className="mt-0.5 hidden rounded-xl border border-slate-200 bg-slate-50 p-2.5 text-slate-700 sm:inline-flex">
                    <Icon className="h-5 w-5" />
                  </span>
                  <div>
                    <p className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
                      {stat.value}
                    </p>
                    <p className="mt-1 text-[11px] font-bold uppercase tracking-[0.14em] text-slate-700">
                      {stat.label}
                    </p>
                    <p className="mt-1 text-[11px] leading-5 text-slate-500">{stat.detail}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        <section id="platform" className="scroll-mt-24 bg-slate-50 py-20 sm:py-24">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-2xl text-center">
              <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-amber-600">
                Platform capabilities
              </p>
              <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
                Built for the way research offices work
              </h2>
              <p className="mt-4 text-sm leading-6 text-slate-600 sm:text-base">
                From the first draft to the final NIRF submission, every step of the
                publication journey lives in one secure, auditable workspace.
              </p>
            </div>

            <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {FEATURES.map((feature) => {
                const Icon = feature.icon;
                return (
                  <div
                    key={feature.title}
                    className="group rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-slate-300 hover:shadow-xl"
                  >
                    <div className={`inline-flex rounded-xl p-3 ring-1 ${feature.accent}`}>
                      <Icon className="h-5 w-5" />
                    </div>
                    <h3 className="mt-5 text-sm font-bold text-slate-900">{feature.title}</h3>
                    <p className="mt-2 text-[13px] leading-6 text-slate-600">
                      {feature.description}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        <section id="process" className="scroll-mt-24 bg-white py-20 sm:py-24">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-2xl text-center">
              <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-amber-600">
                How it works
              </p>
              <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
                From submission to institutional impact
              </h2>
              <p className="mt-4 text-sm leading-6 text-slate-600 sm:text-base">
                A clear, four-step journey keeps faculty and administrators aligned at
                every stage of the publication lifecycle.
              </p>
            </div>

            <div className="relative mt-14">
              <div className="absolute left-0 right-0 top-9 hidden border-t border-dashed border-slate-200 lg:block" />
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                {WORKFLOW_STEPS.map((step, index) => {
                  const Icon = step.icon;
                  return (
                    <div
                      key={step.title}
                      className="relative rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
                    >
                      <span
                        aria-hidden="true"
                        className="absolute right-5 top-5 text-4xl font-black tracking-tighter text-slate-100"
                      >
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      <div className="relative inline-flex rounded-xl bg-slate-900 p-3 text-amber-400 shadow-sm">
                        <Icon className="h-5 w-5" />
                      </div>
                      <h3 className="relative mt-5 text-sm font-bold text-slate-900">
                        {step.title}
                      </h3>
                      <p className="relative mt-2 text-[13px] leading-6 text-slate-600">
                        {step.description}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        <section id="institution" className="scroll-mt-24 overflow-hidden bg-slate-50 py-20 sm:py-24">
          <div className="mx-auto grid max-w-7xl items-center gap-14 px-4 sm:px-6 lg:grid-cols-2 lg:gap-16 lg:px-8">
            <div className="relative mx-auto w-full max-w-md">
              <div className="absolute -inset-4 rotate-2 rounded-[2.5rem] bg-gradient-to-br from-amber-200/70 via-white to-blue-200/70 blur-sm" />
              <div className="relative overflow-hidden rounded-[2rem] bg-slate-950 p-10 shadow-2xl sm:p-12">
                <div className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full border border-white/10" />
                <div className="pointer-events-none absolute -bottom-24 -left-16 h-72 w-72 rounded-full border border-white/5" />
                <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(245,158,11,0.14),transparent_60%)]" />
                <div className="relative flex flex-col items-center text-center">
                  <Image
                    src="/nie-logo.svg"
                    alt="The National Institute of Engineering emblem"
                    width={560}
                    height={700}
                    unoptimized
                    className="h-auto w-40 sm:w-44"
                  />
                  <p className="mt-8 text-sm font-semibold text-white">
                    In pursuit of excellence since 1946
                  </p>
                  <p className="mt-1.5 text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-400">
                    Mysuru · Karnataka · India
                  </p>
                </div>
              </div>
            </div>

            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-amber-600">
                The institution
              </p>
              <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
                A legacy of engineering excellence
              </h2>
              <p className="mt-5 text-sm leading-7 text-slate-600 sm:text-base">
                The National Institute of Engineering (NIE), Mysuru has been a centre of
                engineering education and research since 1946. An autonomous institution
                affiliated to Visvesvaraya Technological University, NIE is home to ten
                departments across two campuses, where faculty and scholars advance
                knowledge from artificial intelligence to structural engineering.
              </p>
              <p className="mt-4 text-sm leading-7 text-slate-600 sm:text-base">
                This portal is maintained by the research cell to keep the institute&apos;s
                scholarly record accurate, accessible, and ranked-ready.
              </p>

              <ul className="mt-7 grid gap-3 sm:grid-cols-2">
                {INSTITUTION_HIGHLIGHTS.map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
                    <span className="text-xs leading-5 text-slate-700">{item}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-8 flex flex-col gap-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-start gap-3">
                  <span className="rounded-lg bg-slate-100 p-2 text-slate-700">
                    <MapPin className="h-4 w-4" />
                  </span>
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-slate-500">
                      Campus address
                    </p>
                    <p className="mt-0.5 text-xs font-medium text-slate-700">
                      Manandavadi Road, Mysuru – 570008, Karnataka
                    </p>
                  </div>
                </div>
                <Link
                  href="/publications"
                  className="inline-flex shrink-0 items-center gap-1.5 text-xs font-semibold text-slate-900 hover:text-amber-700"
                >
                  <span>Explore the repository</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          </div>
        </section>

        <section className="bg-slate-50 pb-20 sm:pb-24">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="relative overflow-hidden rounded-3xl bg-slate-950 px-6 py-16 text-center shadow-2xl sm:px-12 sm:py-20">
              <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,rgba(245,158,11,0.18),transparent_55%)]" />
              <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_right,rgba(37,99,235,0.22),transparent_55%)]" />
              <div className="hero-grid-pattern pointer-events-none absolute inset-0" />

              <div className="relative mx-auto max-w-2xl">
                <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-amber-400">
                  Join the research community
                </p>
                <h2 className="mt-4 text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
                  Help write NIE&apos;s next chapter of research.
                </h2>
                <p className="mt-4 text-sm leading-7 text-slate-300 sm:text-base">
                  Whether you are submitting your first paper or managing the
                  institute&apos;s research portfolio, the portal keeps every contribution
                  visible, verified, and counted.
                </p>
                <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
                  <Link
                    href="/login"
                    className="group inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-amber-400 to-amber-500 px-6 py-3.5 text-sm font-bold text-slate-950 shadow-lg shadow-amber-500/25 transition-all hover:from-amber-300 hover:to-amber-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950"
                  >
                    <span>Sign in to the portal</span>
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                  </Link>
                  <Link
                    href="/signup"
                    className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/5 px-6 py-3.5 text-sm font-semibold text-white backdrop-blur transition-colors hover:border-white/25 hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950"
                  >
                    Create faculty account
                  </Link>
                </div>
                <p className="mt-5 text-[11px] text-slate-500">
                  Restricted to NIE faculty and authorised research staff.
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer id="contact" className="scroll-mt-24 bg-slate-950 text-slate-400">
        <div className="mx-auto grid max-w-7xl gap-12 px-4 py-16 sm:px-6 md:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr_1.2fr] lg:px-8">
          <div>
            <div className="flex items-center gap-3">
              <span className="inline-flex rounded-lg bg-white p-1.5">
                <Image
                  src="/nie-logo.svg"
                  alt="NIE emblem"
                  width={560}
                  height={700}
                  unoptimized
                  className="h-10 w-auto"
                />
              </span>
              <div className="leading-tight">
                <p className="text-sm font-bold text-white">The National Institute of Engineering</p>
                <p className="mt-0.5 text-[9px] font-semibold uppercase tracking-[0.18em] text-slate-500">
                  Mysuru · Established 1946
                </p>
              </div>
            </div>
            <p className="mt-5 max-w-sm text-xs leading-6">
              An autonomous institution affiliated to VTU, Belagavi, committed to
              excellence in engineering education, research, and innovation.
            </p>
            <p className="mt-4 text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-600">
              Research Publication Management System
            </p>
          </div>

          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-slate-300">
              Platform
            </p>
            <ul className="mt-4 space-y-3 text-xs">
              <li>
                <Link href="/login" className="transition-colors hover:text-white">
                  Faculty sign in
                </Link>
              </li>
              <li>
                <Link href="/signup" className="transition-colors hover:text-white">
                  Create account
                </Link>
              </li>
              <li>
                <Link href="/publications" className="transition-colors hover:text-white">
                  Publications directory
                </Link>
              </li>
              <li>
                <Link href="/analytics" className="transition-colors hover:text-white">
                  Research analytics
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-slate-300">
              Institution
            </p>
            <ul className="mt-4 space-y-3 text-xs">
              <li>
                <a href="#institution" className="transition-colors hover:text-white">
                  About NIE
                </a>
              </li>
              <li>
                <a href="#platform" className="transition-colors hover:text-white">
                  Platform capabilities
                </a>
              </li>
              <li>
                <a href="#process" className="transition-colors hover:text-white">
                  Submission workflow
                </a>
              </li>
              <li>
                <Link href="/login" className="transition-colors hover:text-white">
                  Research cell access
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-slate-300">
              Contact
            </p>
            <div className="mt-4 flex items-start gap-2.5 text-xs leading-6">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
              <p>
                The National Institute of Engineering
                <br />
                Manandavadi Road, Mysuru – 570008
                <br />
                Karnataka, India
              </p>
            </div>
            <p className="mt-4 text-[11px] leading-5 text-slate-500">
              For portal access and publication verification, contact the NIE Research
              Cell.
            </p>
          </div>
        </div>

        <div className="border-t border-white/10">
          <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 py-6 text-[11px] text-slate-500 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
            <p>© {year} The National Institute of Engineering, Mysuru. All rights reserved.</p>
            <p>Research Publication Portal · Maintained by the NIE Research Cell</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
