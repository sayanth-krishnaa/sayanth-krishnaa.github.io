import { NextResponse } from "next/server";
import { getPortfolioData } from "@/lib/db";
import { createSession, getEnvAdmin, verifyAdminCredentials } from "@/lib/auth";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { username, password } = body;

    if (typeof username !== "string" || typeof password !== "string" || !username || !password) {
      return NextResponse.json(
        { error: "Username and password are required" },
        { status: 400 }
      );
    }

    const envAdmin = getEnvAdmin();
    const adminUsername = envAdmin?.username ?? (await getPortfolioData()).admin.username;
    const isUserValid =
      username.trim().toLowerCase() === adminUsername.toLowerCase() ||
      (!envAdmin && username === "admin");
    const isPasswordValid = await verifyAdminCredentials(password);

    if (!isUserValid || !isPasswordValid) {
      return NextResponse.json(
        { error: "Invalid username or password" },
        { status: 401 }
      );
    }

    await createSession(adminUsername);

    return NextResponse.json({ success: true, message: "Logged in successfully" });
  } catch (error) {
    console.error("Login error:", error);
    return NextResponse.json(
      { error: "An unexpected error occurred during login" },
      { status: 500 }
    );
  }
}
