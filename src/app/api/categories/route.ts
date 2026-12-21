import { NextResponse } from "next/server";
import { addCategory, deleteCategory, getCategories } from "@/lib/categories";
import { isOwnerAuthenticated } from "@/lib/auth";
import { verifySameOrigin } from "@/lib/csrf";

const NO_STORE_HEADERS = {
  "Cache-Control": "no-store",
};

export async function GET() {
  try {
    const categories = await getCategories();
    return NextResponse.json(categories, { headers: NO_STORE_HEADERS });
  } catch (err) {
    console.error("Failed to read categories:", err);
    return NextResponse.json(
      { error: "Failed to load categories" },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}

export async function POST(request: Request) {
  if (!verifySameOrigin(request)) {
    return NextResponse.json(
      { error: "Forbidden origin" },
      { status: 403, headers: NO_STORE_HEADERS }
    );
  }

  const authenticated = await isOwnerAuthenticated();
  if (!authenticated) {
    return NextResponse.json(
      { error: "Unauthorized" },
      { status: 401, headers: NO_STORE_HEADERS }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON body" },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }

  if (!body || typeof body !== "object") {
    return NextResponse.json(
      { error: "Request body must be an object" },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }

  const { label } = body as Record<string, unknown>;
  if (typeof label !== "string" || !label.trim() || label.trim().length > 50) {
    return NextResponse.json(
      { error: "Category label must be between 1 and 50 characters" },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }

  try {
    const updated = await addCategory(label);
    return NextResponse.json(updated, {
      status: 201,
      headers: NO_STORE_HEADERS,
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to add category";
    const status = message.includes("between 1 and 50") ? 400 : 500;
    return NextResponse.json(
      { error: message },
      { status, headers: NO_STORE_HEADERS }
    );
  }
}

export async function DELETE(request: Request) {
  if (!verifySameOrigin(request)) {
    return NextResponse.json(
      { error: "Forbidden origin" },
      { status: 403, headers: NO_STORE_HEADERS }
    );
  }

  const authenticated = await isOwnerAuthenticated();
  if (!authenticated) {
    return NextResponse.json(
      { error: "Unauthorized" },
      { status: 401, headers: NO_STORE_HEADERS }
    );
  }

  const url = new URL(request.url);
  let targetId = url.searchParams.get("id")?.trim() || "";

  if (!targetId) {
    try {
      const body = (await request.json()) as { id?: unknown };
      if (body && typeof body.id === "string") {
        targetId = body.id.trim();
      }
    } catch {
      // ignore missing JSON body when query param was expected
    }
  }

  if (!targetId) {
    return NextResponse.json(
      { error: "Category id is required" },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }

  try {
    const updated = await deleteCategory(targetId);
    return NextResponse.json(updated, { headers: NO_STORE_HEADERS });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to delete category";
    const status =
      message.startsWith("Unknown category id") ||
      message.includes("At least one") ||
      message.includes("required")
        ? 400
        : 500;
    return NextResponse.json(
      { error: message },
      { status, headers: NO_STORE_HEADERS }
    );
  }
}
