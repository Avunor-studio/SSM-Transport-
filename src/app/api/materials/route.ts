import { NextResponse } from "next/server";
import {
  getMaterials,
  updateMaterialPrices,
  type MaterialUpdate,
} from "@/lib/materials";
import { isOwnerAuthenticated } from "@/lib/auth";

const NO_STORE_HEADERS = {
  "Cache-Control": "no-store",
};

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
