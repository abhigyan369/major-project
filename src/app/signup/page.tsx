import Link from "next/link";
import Image from "next/image";
import db from "@/lib/db";
import { SignupForm } from "@/components/auth/signup-form";

export const dynamic = "force-dynamic";

export default async function SignupPage() {
  const departments = await db.department.findMany({
    where: { isActive: true },
    orderBy: { code: "asc" },
    select: { id: true, code: true, name: true },
  });

  return (
    <div className="flex min-h-screen flex-col justify-center bg-slate-950 px-4 py-12 sm:px-6">
      <div className="mx-auto w-full max-w-md">
        <div className="text-center">
          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-2xl bg-white p-2 shadow-xl shadow-amber-500/10 ring-1 ring-amber-400/40">
            <Image
              src="/nie-logo.svg"
              alt="The National Institute of Engineering emblem"
              width={560}
              height={700}
              unoptimized
              priority
              className="h-full w-auto"
            />
          </div>
          <h1 className="mt-5 text-2xl font-bold text-white">Create your faculty account</h1>
          <p className="mt-2 text-xs text-slate-400">NIE Mysuru · Research Publication Management System</p>
        </div>
        <div className="mt-8 rounded-2xl border border-slate-800 bg-slate-900/80 p-6 shadow-2xl sm:p-8">
          <SignupForm departments={departments} />
          <p className="mt-6 text-center text-xs text-slate-400">
            Already have an account?{" "}
            <Link href="/login" className="font-semibold text-amber-400 hover:text-amber-300">Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
