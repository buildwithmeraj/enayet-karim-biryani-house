import bcrypt from "bcryptjs";
import { NextResponse } from "next/server";
import {
  createSessionToken,
  getSessionCookieName,
  getSessionMaxAgeSeconds,
} from "@/lib/auth";

export async function POST(request) {
  try {
    const body = await request.json();
    const password = body?.password;

    if (!password || typeof password !== "string") {
      return NextResponse.json(
        { success: false, message: "পাসওয়ার্ড প্রয়োজন" },
        { status: 400 },
      );
    }

    const hash = process.env.ADMIN_PASSWORD_HASH;
    if (!hash) {
      console.log(
        "ADMIN_PASSWORD_HASH",
        Boolean(process.env.ADMIN_PASSWORD_HASH),
      );
      return NextResponse.json(
        { success: false, message: "সার্ভার কনফিগারেশন অসম্পূর্ণ" },
        { status: 500 },
      );
    }

    const isValid = await bcrypt.compare(password, hash);
    if (!isValid) {
      return NextResponse.json(
        { success: false, message: "ভুল পাসওয়ার্ড" },
        { status: 401 },
      );
    }

    const token = createSessionToken();
    const response = NextResponse.json({ success: true, message: "লগইন সফল" });

    response.cookies.set({
      name: getSessionCookieName(),
      value: token,
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: getSessionMaxAgeSeconds(),
    });

    return response;
  } catch {
    return NextResponse.json(
      { success: false, message: "অনুরোধ প্রক্রিয়া করা যায়নি" },
      { status: 500 },
    );
  }
}
