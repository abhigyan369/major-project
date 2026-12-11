import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { after, test } from "node:test";
import bcrypt from "bcryptjs";
import db from "@/lib/db";
import { registerFaculty } from "@/server/services/signup.service";
import { signupSchema } from "@/validators/signup";

after(async () => { await db.$disconnect(); });

const validInput = {
  name: "Test Faculty",
  email: "faculty@example.test",
  password: "SignupTest123!",
  confirmPassword: "SignupTest123!",
  departmentId: "test-department",
  designation: "ASSISTANT_PROFESSOR",
};

test("signup rejects invalid details before accessing the database", async () => {
  for (const input of [
    null,
    { ...validInput, name: " " },
    { ...validInput, email: "invalid" },
    { ...validInput, password: "short", confirmPassword: "short" },
    { ...validInput, password: "é".repeat(37), confirmPassword: "é".repeat(37) },
    { ...validInput, confirmPassword: "different" },
    { ...validInput, departmentId: "" },
    { ...validInput, designation: "ADMIN" },
  ]) {
    assert.equal((await registerFaculty(input)).success, false);
  }
  const parsed = signupSchema.parse({ ...validInput, email: " Faculty@Example.Test ", name: " Faculty Name " });
  assert.equal(parsed.email, "faculty@example.test");
  assert.equal(parsed.name, "Faculty Name");
});

test("faculty registration persists a usable account and protects account privileges", async (t) => {
  const token = randomUUID();
  const email = `signup-${token}@example.test`;
  const raceEmail = `signup-race-${token}@example.test`;
  const input = { ...validInput, email: ` ${email.toUpperCase()} `, departmentId: token };
  await db.campus.create({ data: { id: token, code: token, name: token } });
  await db.department.create({ data: { id: token, code: token, name: token, campusId: token } });
  try {
    await t.test("hashes the password, sets faculty role, and records the signup", async () => {
      assert.deepEqual(await registerFaculty({ ...input, role: "ADMIN", status: "SUSPENDED" }), { success: true });
      const user = await db.user.findUniqueOrThrow({ where: { email } });
      assert.equal(user.role, "USER");
      assert.equal(user.status, "ACTIVE");
      assert.equal(user.departmentId, token);
      assert.equal(user.designation, "ASSISTANT_PROFESSOR");
      assert.notEqual(user.passwordHash, input.password);
      assert.equal(await bcrypt.compare(input.password, user.passwordHash!), true);
      assert.equal(await bcrypt.compare("wrong-password", user.passwordHash!), false);
      const audit = await db.auditLog.findFirstOrThrow({ where: { userId: user.id, action: "USER_CREATE" } });
      assert.equal(JSON.stringify(audit.details).includes(input.password), false);
    });
    await t.test("rejects duplicate emails irrespective of case", async () => {
      const result = await registerFaculty(input);
      assert.equal(result.success, false);
      assert.match(result.error!, /already exists/);
    });
    await t.test("new faculty can sign in and cannot access admin pages", {
      skip: !process.env.SIGNUP_TEST_BASE_URL,
    }, async () => {
      const base = process.env.SIGNUP_TEST_BASE_URL!;
      const loginPage = await fetch(`${base}/login`);
      assert.equal(loginPage.status, 200);
      assert.match(await loginPage.text(), /href="\/signup"/);
      const signupPage = await fetch(`${base}/signup`);
      assert.equal(signupPage.status, 200);
      assert.match(await signupPage.text(), /name="confirmPassword"/);

      const csrf = await fetch(`${base}/api/auth/csrf`);
      const { csrfToken } = await csrf.json();
      const cookies = csrf.headers.getSetCookie().map((cookie) => cookie.split(";")[0]);
      const response = await fetch(`${base}/api/auth/callback/credentials`, {
        method: "POST",
        redirect: "manual",
        headers: { "Content-Type": "application/x-www-form-urlencoded", Cookie: cookies.join("; ") },
        body: new URLSearchParams({ csrfToken, email, password: input.password, callbackUrl: "/user/dashboard" }),
      });
      assert.equal(response.status, 302);
      assert.equal(new URL(response.headers.get("location")!).pathname, "/user/dashboard");
      cookies.push(...response.headers.getSetCookie().map((cookie) => cookie.split(";")[0]));
      const headers = { Cookie: cookies.join("; ") };
      const session = await (await fetch(`${base}/api/auth/session`, { headers })).json();
      assert.equal(session.user.email, email);
      assert.equal(session.user.role, "USER");
      const admin = await fetch(`${base}/admin/dashboard`, { headers, redirect: "manual" });
      assert.match(admin.headers.get("location")!, /\/user\/dashboard/);
      const signedInSignup = await fetch(`${base}/signup`, { headers, redirect: "manual" });
      assert.match(signedInSignup.headers.get("location")!, /\/user\/dashboard/);
    });
    await t.test("rejects missing and inactive departments", async () => {
      assert.equal((await registerFaculty({ ...input, email: raceEmail, departmentId: "missing" })).success, false);
      await db.department.update({ where: { id: token }, data: { isActive: false } });
      assert.equal((await registerFaculty({ ...input, email: raceEmail })).success, false);
      await db.department.update({ where: { id: token }, data: { isActive: true } });
    });
    await t.test("concurrent duplicate signups create exactly one account", async () => {
      const results = await Promise.all([
        registerFaculty({ ...input, email: raceEmail }),
        registerFaculty({ ...input, email: raceEmail }),
      ]);
      assert.equal(results.filter((result) => result.success).length, 1);
      assert.match(results.find((result) => !result.success)!.error!, /already exists/);
      assert.equal(await db.user.count({ where: { email: raceEmail } }), 1);
    });
  } finally {
    const users = await db.user.findMany({ where: { email: { in: [email, raceEmail] } }, select: { id: true } });
    await db.auditLog.deleteMany({ where: { userId: { in: users.map((user) => user.id) } } });
    await db.user.deleteMany({ where: { email: { in: [email, raceEmail] } } });
    await db.department.delete({ where: { id: token } });
    await db.campus.delete({ where: { id: token } });
  }
});
