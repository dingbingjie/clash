import { NextResponse } from "next/server";
import { SESSION_COOKIE } from "@/lib/admin/session";

export const runtime = "nodejs";

export async function GET(req: Request) {
  const url = new URL(req.url);
  url.pathname = "/admin/login";
  url.search = "";
  const res = NextResponse.redirect(url);
  res.cookies.set({
    name: SESSION_COOKIE,
    value: "",
    maxAge: 0,
    path: "/",
    httpOnly: true,
    sameSite: "strict",
    secure: process.env.NODE_ENV === "production",
  });
  return res;
}
