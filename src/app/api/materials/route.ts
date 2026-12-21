import { NextResponse } from "next/server";
import {
  addMaterialGroupBatch,
  addMaterialItem,
  deleteMaterialItem,
  editMaterialItem,
  getMaterials,
  reorderMaterials,
  updateMaterialPrices,
  type MaterialCategory,
  type MaterialUpdate,
} from "@/lib/materials";
import { isOwnerAuthenticated } from "@/lib/auth";
import { verifySameOrigin } from "@/lib/csrf";

const NO_STORE_HEADERS = {
  "Cache-Control": "no-store",
};

const MAX_BATCH_ITEMS = 50;
const MAX_PRICE_UPDATES = 200;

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

  const raw = body as Record<string, unknown>;

  // Batch group + items creation flow (Category/Group without price + 1..N priced items)
  if (raw.target === "new" || raw.target === "existing") {
    const rawItems = raw.items;
    if (!Array.isArray(rawItems) || rawItems.length === 0) {
      return NextResponse.json(
        { error: "Add at least one item with price and unit" },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }
    if (rawItems.length > MAX_BATCH_ITEMS) {
      return NextResponse.json(
        { error: `Maximum ${MAX_BATCH_ITEMS} items per batch` },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    const validatedItems: {
      name: string;
      subtitle: string;
      price: number;
      unit: string;
    }[] = [];

    for (let i = 0; i < rawItems.length; i += 1) {
      const entry = rawItems[i];
      if (!entry || typeof entry !== "object") {
        return NextResponse.json(
          { error: `Item #${i + 1} must be an object` },
          { status: 400, headers: NO_STORE_HEADERS }
        );
      }
      const { name: itemName, subtitle: itemSub, price: itemPrice, unit: itemUnit } =
        entry as Record<string, unknown>;

      if (
        typeof itemName !== "string" ||
        !itemName.trim() ||
        itemName.trim().length > 80
      ) {
        return NextResponse.json(
          { error: `Item #${i + 1} name must be between 1 and 80 characters` },
          { status: 400, headers: NO_STORE_HEADERS }
        );
      }
      if (
        typeof itemUnit !== "string" ||
        !itemUnit.trim() ||
        itemUnit.trim().length > 40
      ) {
        return NextResponse.json(
          {
            error: `Unit for "${itemName.trim()}" must be between 1 and 40 characters`,
          },
          { status: 400, headers: NO_STORE_HEADERS }
        );
      }
      const numericItemPrice =
        typeof itemPrice === "number" ? itemPrice : Number(itemPrice);
      if (!Number.isFinite(numericItemPrice) || numericItemPrice <= 0) {
        return NextResponse.json(
          { error: `Price for "${itemName.trim()}" must be a positive number` },
          { status: 400, headers: NO_STORE_HEADERS }
        );
      }

      validatedItems.push({
        name: itemName.trim(),
        subtitle:
          typeof itemSub === "string" ? itemSub.trim().slice(0, 140) : "",
        price: numericItemPrice,
        unit: itemUnit.trim(),
      });
    }

    const groupName =
      typeof raw.groupName === "string" ? raw.groupName.trim() : "";
    const groupSubtitle =
      typeof raw.groupSubtitle === "string"
        ? raw.groupSubtitle.trim().slice(0, 140)
        : "";
    const parentId =
      typeof raw.parentId === "string" ? raw.parentId.trim() : undefined;

    if (raw.target === "new" && (!groupName || groupName.length > 80)) {
      return NextResponse.json(
        { error: "Category name must be between 1 and 80 characters" },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }
    if (raw.target === "existing" && !parentId) {
      return NextResponse.json(
        { error: "Parent material is required" },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    try {
      const updated = await addMaterialGroupBatch({
        target: raw.target,
        parentId,
        groupName,
        groupSubtitle,
        items: validatedItems,
      });
      return NextResponse.json(updated, {
        status: 201,
        headers: NO_STORE_HEADERS,
      });
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Failed to add items";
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

  const { mode, parentId, name, subtitle, unit, price, category } = raw;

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
  let safeCategory: MaterialCategory = "other";
  if (category !== undefined && category !== null && category !== "") {
    if (typeof category !== "string" || !category.trim() || category.trim().length > 50) {
      return NextResponse.json(
        { error: "Category must be between 1 and 50 characters" },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }
    safeCategory = category.trim();
  }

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

  if (
    body &&
    typeof body === "object" &&
    !Array.isArray(body) &&
    "edit" in body
  ) {
    const rawEdit = (body as { edit: unknown }).edit;
    if (!rawEdit || typeof rawEdit !== "object") {
      return NextResponse.json(
        { error: "edit must be an object" },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    const { id, name, subtitle, unit, price, category } = rawEdit as Record<
      string,
      unknown
    >;

    if (typeof id !== "string" || !id.trim()) {
      return NextResponse.json(
        { error: "Material id is required" },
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

    let safeCategory: string | undefined;
    if (category !== undefined) {
      if (
        typeof category !== "string" ||
        !category.trim() ||
        category.trim().length > 50
      ) {
        return NextResponse.json(
          { error: "Category must be between 1 and 50 characters" },
          { status: 400, headers: NO_STORE_HEADERS }
        );
      }
      safeCategory = category.trim();
    }

    const safeSubtitle =
      typeof subtitle === "string" ? subtitle.trim().slice(0, 140) : "";

    try {
      const updated = await editMaterialItem({
        id: id.trim(),
        name: name.trim(),
        subtitle: safeSubtitle,
        unit: unit.trim(),
        price: numericPrice,
        ...(safeCategory !== undefined ? { category: safeCategory } : {}),
      });
      return NextResponse.json(updated, { headers: NO_STORE_HEADERS });
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Failed to edit material";
      const status =
        message.startsWith("Unknown material id") ||
        message.includes("required") ||
        message.includes("between 1 and") ||
        message.includes("positive number")
          ? 400
          : 500;
      return NextResponse.json(
        { error: message },
        { status, headers: NO_STORE_HEADERS }
      );
    }
  }

  if (
    body &&
    typeof body === "object" &&
    !Array.isArray(body) &&
    "reorder" in body
  ) {
    const rawReorder = (body as { reorder: unknown }).reorder;
    if (!rawReorder || typeof rawReorder !== "object") {
      return NextResponse.json(
        { error: "reorder must be an object" },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    const { orderedIds, parentId } = rawReorder as Record<string, unknown>;
    if (
      !Array.isArray(orderedIds) ||
      !orderedIds.every((item) => typeof item === "string" && item.trim())
    ) {
      return NextResponse.json(
        { error: "orderedIds must be an array of non-empty strings" },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    if (parentId !== undefined && typeof parentId !== "string") {
      return NextResponse.json(
        { error: "parentId must be a string" },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    try {
      const updated = await reorderMaterials({
        orderedIds: orderedIds.map((item) => item.trim()),
        parentId: typeof parentId === "string" ? parentId.trim() : undefined,
      });
      return NextResponse.json(updated, { headers: NO_STORE_HEADERS });
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Failed to reorder materials";
      const status =
        message.startsWith("Unknown material id") ||
        message.includes("orderedIds must contain")
          ? 400
          : 500;
      return NextResponse.json(
        { error: message },
        { status, headers: NO_STORE_HEADERS }
      );
    }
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
  if (rawUpdates.length > MAX_PRICE_UPDATES) {
    return NextResponse.json(
      { error: `Maximum ${MAX_PRICE_UPDATES} updates per request` },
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

    if (typeof unit !== "string" || !unit.trim() || unit.trim().length > 40) {
      return NextResponse.json(
        { error: `Unit for "${id}" must be between 1 and 40 characters` },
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
