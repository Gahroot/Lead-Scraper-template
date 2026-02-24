import { NextResponse } from "next/server";
import { getLeadsForSearch, deleteSearch } from "@/lib/database";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const searchId = parseInt(id, 10);

    if (isNaN(searchId)) {
      return NextResponse.json(
        { error: "Invalid search ID." },
        { status: 400 }
      );
    }

    const leads = getLeadsForSearch(searchId);

    if (!leads) {
      return NextResponse.json(
        { error: "Search not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({ leads });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "An unexpected error occurred.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const searchId = parseInt(id, 10);

    if (isNaN(searchId)) {
      return NextResponse.json(
        { error: "Invalid search ID." },
        { status: 400 }
      );
    }

    const deleted = deleteSearch(searchId);

    if (!deleted) {
      return NextResponse.json(
        { error: "Search not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "An unexpected error occurred.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
