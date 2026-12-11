"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, Loader2 } from "lucide-react";
import { FacultyDesignation } from "@prisma/client";
import { signupAction } from "@/server/actions/signup.actions";
import { signupSchema } from "@/validators/signup";

const inputClass = "block w-full rounded-lg border border-slate-700 bg-slate-950/70 px-3 py-2.5 text-sm text-slate-100 placeholder-slate-500 focus:border-amber-500 focus:outline-none focus:ring-1 focus:ring-amber-500 disabled:opacity-60";
const labelClass = "mb-1 block text-xs font-medium text-slate-300";

export function SignupForm({ departments }: {
  departments: { id: string; code: string; name: string }[];
}) {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    const input = Object.fromEntries(new FormData(event.currentTarget));
    const parsed = signupSchema.safeParse(input);
    if (!parsed.success) {
      setError(parsed.error.issues[0].message);
      return;
    }
    setIsLoading(true);
    try {
      const result = await signupAction(parsed.data);
      if (!result.success) {
        setError(result.error);
        setIsLoading(false);
        return;
      }
      router.push("/login?registered=1");
    } catch {
      setError("Unable to create your account right now. Please try again.");
      setIsLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <p className="text-xs text-slate-400">Register to manage and submit your research publications.</p>
      {error && <p role="alert" className="rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-xs text-red-300">{error}</p>}
      {departments.length === 0 && <p role="alert" className="text-xs text-amber-300">Registration is unavailable until an administrator adds an active department.</p>}
      <fieldset disabled={isLoading} className="space-y-4">
        <div>
          <label htmlFor="signup-name" className={labelClass}>Full name</label>
          <input id="signup-name" name="name" autoComplete="name" required minLength={2} maxLength={100} placeholder="Dr. Ramesh Kumar" className={inputClass} />
        </div>
        <div>
          <label htmlFor="signup-email" className={labelClass}>Institutional email</label>
          <input id="signup-email" name="email" type="email" autoComplete="email" required maxLength={254} placeholder="faculty@nie.ac.in" className={inputClass} />
        </div>
        <div>
          <label htmlFor="signup-department" className={labelClass}>Department</label>
          <select id="signup-department" name="departmentId" required defaultValue="" className={inputClass}>
            <option value="" disabled>Select your department</option>
            {departments.map((department) => <option key={department.id} value={department.id}>{department.code} – {department.name}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor="signup-designation" className={labelClass}>Designation</label>
          <select id="signup-designation" name="designation" required defaultValue="" className={inputClass}>
            <option value="" disabled>Select your designation</option>
            {Object.values(FacultyDesignation).map((designation) => <option key={designation} value={designation}>{designation.toLowerCase().split("_").map((word) => word[0].toUpperCase() + word.slice(1)).join(" ")}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor="signup-password" className={labelClass}>Password</label>
          <div className="relative">
            <input id="signup-password" name="password" type={showPassword ? "text" : "password"} autoComplete="new-password" required minLength={8} aria-describedby="password-help" className={`${inputClass} pr-12`} />
            <button type="button" onClick={() => setShowPassword(!showPassword)} aria-label={showPassword ? "Hide passwords" : "Show passwords"} aria-pressed={showPassword} className="absolute inset-y-0 right-0 px-3 text-slate-400 hover:text-white">
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
          <p id="password-help" className="mt-1 text-xs text-slate-400">Use at least 8 characters (up to 72 bytes).</p>
        </div>
        <div>
          <label htmlFor="signup-confirm-password" className={labelClass}>Confirm password</label>
          <input id="signup-confirm-password" name="confirmPassword" type={showPassword ? "text" : "password"} autoComplete="new-password" required minLength={8} className={inputClass} />
        </div>
        <button type="submit" disabled={isLoading || departments.length === 0} className="flex w-full items-center justify-center gap-2 rounded-lg bg-amber-500 px-4 py-2.5 text-sm font-semibold text-slate-950 hover:bg-amber-400 focus:outline-none focus:ring-2 focus:ring-amber-400 focus:ring-offset-2 focus:ring-offset-slate-900 disabled:opacity-50">
          {isLoading && <Loader2 className="h-4 w-4 animate-spin" />}
          {isLoading ? "Creating account..." : "Create faculty account"}
        </button>
      </fieldset>
    </form>
  );
}
