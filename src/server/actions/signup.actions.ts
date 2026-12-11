"use server";

import { registerFaculty } from "@/server/services/signup.service";

export async function signupAction(input: unknown) {
  return registerFaculty(input);
}
