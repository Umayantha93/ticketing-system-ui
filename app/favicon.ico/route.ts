import { NextResponse } from "next/server";

export function GET() {
  // Force old favicon consumers and bots to the official logo asset.
  return NextResponse.redirect("https://bookkara.com/bookkara-logo.png?v=20260723", 308);
}
