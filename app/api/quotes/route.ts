import { NextResponse } from "next/server";
import { getRecords } from "@/lib/airtable";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const quotes = await getRecords();
    return NextResponse.json(quotes);
  } catch (e) {
    const message = e instanceof Error ? e.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
