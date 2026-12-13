import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
export async function POST() {
  if (!(await getSession())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  return NextResponse.json({ error: "Rotate ADMIN_PASSWORD_HASH and JWT_SECRET in the deployment environment to change the administrator password." }, { status: 409 });
}
