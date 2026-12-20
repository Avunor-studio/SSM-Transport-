import { NextResponse } from "next/server";
import {
  addMaterialItem,
  deleteMaterialItem,
  getMaterials,
  updateMaterialPrices,
  type MaterialCategory,
  type MaterialUpdate,
} from "@/lib/materials";
import { isOwnerAuthenticated } from "@/lib/auth";

const NO_STORE_HEADERS = {
  "Cache-Control": "no-store",
};

const VALID_CATEGORIES = new Set<MaterialCategory>([
  "sand",
  "aggregate",
  "masonry",
  "other",
]);

export async function GET() {
  try {
    const materials = await getMaterials();
    return NextResponse.json(materials, { headers: NO_STORE_HEADERS });
  } catch (err) {
    console.error("Failed to read materials:", err);
    return NextResponse.json(
      { error: "Failed to load materials" },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}

export async function POST(request: Request) {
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

  const { mode, parentId, name, subtitle, unit, price, category } =
    body as Record<string, unknown>;

  if (mode !== "material" && mode !== "variant") {
    return NextResponse.json(
      { error: "Mode must be 'material' or 'variant'" },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }

  if (typeof name !== "string" || !name.trim() || name.trim().length > 80) {
    return NextResponse.json(
      { error: "Item name must be between 1 and 80 characters" },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }

  if (typeof unit !== "string" || !unit.trim() || unit.trim().length > 40) {
    return NextResponse.json(
      { error: "Unit must be between 1 and 40 characters" },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }

  const numericPrice = typeof price === "number" ? price : Number(price);
  if (!Number.isFinite(numericPrice) || numericPrice <= 0) {
    return NextResponse.json(
      { error: "Price must be a positive number" },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }

  const safeSubtitle =
    typeof subtitle === "string" ? subtitle.trim().slice(0, 140) : "";
  const safeParentId =
    typeof parentId === "string" ? parentId.trim() : undefined;
  const safeCategory: MaterialCategory =
    typeof category === "string" &&
    VALID_CATEGORIES.has(category as MaterialCategory)
      ? (category as MaterialCategory)
      : "other";

  try {
    const updated = await addMaterialItem({
      mode,
      parentId: safeParentId,
      name: name.trim(),
      subtitle: safeSubtitle,
      unit: unit.trim(),
      price: numericPrice,
      category: safeCategory,
    });
    return NextResponse.json(updated, {
      status: 201,
      headers: NO_STORE_HEADERS,
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to add material item";
    const status =
      message.startsWith("Unknown material id") ||
      message.includes("required")
        ? 400
        : 500;
    return NextResponse.json(
      { error: message },
      { status, headers: NO_STORE_HEADERS }
    );
  }
}

export async function PATCH(request: Request) {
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

  const rawUpdates = Array.isArray(body)
    ? body
    : body && typeof body === "object" && "updates" in body
      ? (body as { updates: unknown }).updates
      : null;

  if (!Array.isArray(rawUpdates) || rawUpdates.length === 0) {
    return NextResponse.json(
      { error: "Request must provide a non-empty updates array" },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }

  const validated: MaterialUpdate[] = [];
  for (const item of rawUpdates) {
    if (!item || typeof item !== "object") {
      return NextResponse.json(
        { error: "Each update must be an object" },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    const { id, price, unit } = item as Record<string, unknown>;
    if (typeof id !== "string" || !id.trim()) {
      return NextResponse.json(
        { error: "Each update must include a valid material id" },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    const numericPrice = typeof price === "number" ? price : Number(price);
    if (!Number.isFinite(numericPrice) || numericPrice <= 0) {
      return NextResponse.json(
        { error: `Price for "${id}" must be a positive number` },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    if (typeof unit !== "string" || !unit.trim()) {
      return NextResponse.json(
        { error: `Unit for "${id}" must be a non-empty string` },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    validated.push({
      id: id.trim(),
      price: numericPrice,
      unit: unit.trim(),
    });
  }

  try {
    const updated = await updateMaterialPrices(validated);
    return NextResponse.json(updated, { headers: NO_STORE_HEADERS });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to update materials";
    const status = message.startsWith("Unknown material id") ? 400 : 500;
    return NextResponse.json(
      { error: message },
      { status, headers: NO_STORE_HEADERS }
    );
  }
}

export async function DELETE(request: Request) {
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
      { error: "Material id is required" },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }

  try {
    const updated = await deleteMaterialItem(targetId);
    return NextResponse.json(updated, { headers: NO_STORE_HEADERS });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to delete material item";
    const status =
      message.startsWith("Unknown material id") ||
      message.includes("At least one")
        ? 400
        : 500;
    return NextResponse.json(
      { error: message },
      { status, headers: NO_STORE_HEADERS }
    );
  }
}
