import { NextResponse } from "next/server";
import { getSearchHistory, deleteAllSearches } from "@/lib/database";

export async function GET() {
  try {
    const history = getSearchHistory();
    return NextResponse.json({ history });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "An unexpected error occurred.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function DELETE() {
  try {
    deleteAllSearches();
    return NextResponse.json({ success: true });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "An unexpected error occurred.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
