import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";

/** The sign-in lives in the code and hosting settings, so it cannot be changed from here. */
export async function POST() {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  return NextResponse.json(
    { error: "The password is set in the hosting settings (ADMIN_PASSWORD_HASH). Change it there." },
    { status: 409 }
  );
}
