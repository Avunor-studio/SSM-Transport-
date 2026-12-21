import { promises as fs } from "fs";
import path from "path";
import crypto from "crypto";

export type MaterialCategory = string;

export interface MaterialVariant {
  id: string;
  name: string;
  subtitle: string;
  unit: string;
  price: number;
  updatedAt: string;
}

export interface Material {
  id: string;
  name: string;
  subtitle: string;
  unit: string;
  price: number;
  updatedAt: string;
  category?: MaterialCategory;
  variants?: MaterialVariant[];
}

export interface MaterialUpdate {
  id: string;
  price: number;
  unit: string;
}

export interface CreateMaterialInput {
  mode: "material" | "variant";
  parentId?: string;
  name: string;
  subtitle: string;
  unit: string;
  price: number;
  category?: MaterialCategory;
}

export interface CreateGroupItemEntry {
  name: string;
  subtitle?: string;
  price: number;
  unit: string;
}

export interface CreateGroupBatchInput {
  target: "new" | "existing";
  parentId?: string;
  groupName?: string;
  groupSubtitle?: string;
  items: CreateGroupItemEntry[];
}

export interface EditMaterialInput {
  id: string;
  name: string;
  subtitle: string;
  unit: string;
  price: number;
  category?: string;
}

export interface ReorderMaterialsInput {
  orderedIds: string[];
  parentId?: string;
}

const DATA_DIR = path.join(process.cwd(), "data");
const MATERIALS_FILE = path.join(DATA_DIR, "materials.json");

let writeQueue: Promise<unknown> = Promise.resolve();

function withWriteLock<T>(fn: () => Promise<T>): Promise<T> {
  const next = writeQueue.then(fn, fn);
  writeQueue = next.catch(() => {});
  return next;
}

function slugify(value: string): string {
  const base = value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return base || "item";
}

function collectAllIds(materials: Material[]): Set<string> {
  const ids = new Set<string>();
  for (const m of materials) {
    ids.add(m.id);
    for (const v of m.variants ?? []) {
      ids.add(v.id);
    }
  }
  return ids;
}

function makeUniqueId(baseSlug: string, existingIds: Set<string>): string {
  if (!existingIds.has(baseSlug)) return baseSlug;
  let suffix = 2;
  while (existingIds.has(`${baseSlug}-${suffix}`)) {
    suffix += 1;
  }
  return `${baseSlug}-${suffix}`;
}

async function writeMaterialsAtomically(materials: Material[]): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  const tmpFile = path.join(
    DATA_DIR,
    `.materials.${process.pid}.${crypto.randomBytes(6).toString("hex")}.tmp`
  );
  const payload = JSON.stringify(materials, null, 2) + "\n";
  await fs.writeFile(tmpFile, payload, "utf8");
  try {
    await fs.rename(tmpFile, MATERIALS_FILE);
  } catch (err) {
    await fs.unlink(tmpFile).catch(() => {});
    throw err;
  }
}

export async function getMaterials(): Promise<Material[]> {
  const raw = await fs.readFile(MATERIALS_FILE, "utf8");
  const parsed: unknown = JSON.parse(raw);
  if (!Array.isArray(parsed)) {
    throw new Error("Invalid materials data format");
  }
  return parsed as Material[];
}

export async function updateMaterialPrices(
  updates: MaterialUpdate[]
): Promise<Material[]> {
  return withWriteLock(async () => updateMaterialPricesUnlocked(updates));
}

async function updateMaterialPricesUnlocked(
  updates: MaterialUpdate[]
): Promise<Material[]> {
  if (!Array.isArray(updates) || updates.length === 0) {
    throw new Error("Updates must be a non-empty array");
  }

  const materials = await getMaterials();
  const existingIds = collectAllIds(materials);

  const updateMap = new Map<string, { price: number; unit: string }>();
  for (const update of updates) {
    if (!existingIds.has(update.id)) {
      throw new Error(`Unknown material id: ${update.id}`);
    }
    if (
      typeof update.price !== "number" ||
      !Number.isFinite(update.price) ||
      update.price <= 0
    ) {
      throw new Error(`Invalid price for material id: ${update.id}`);
    }
    const trimmedUnit =
      typeof update.unit === "string" ? update.unit.trim() : "";
    if (!trimmedUnit) {
      throw new Error(`Invalid unit for material id: ${update.id}`);
    }
    updateMap.set(update.id, { price: update.price, unit: trimmedUnit });
  }

  const now = new Date().toISOString();

  const updated = materials.map((m) => {
    if (m.variants && m.variants.length > 0) {
      let anyVariantUpdated = false;
      const nextVariants = m.variants.map((v) => {
        const u = updateMap.get(v.id);
        if (!u) return v;
        anyVariantUpdated = true;
        return {
          ...v,
          price: u.price,
          unit: u.unit,
          updatedAt: now,
        };
      });

      const directUpdate = updateMap.get(m.id);
      if (!anyVariantUpdated && !directUpdate) {
        return m;
      }

      const leadVariant = nextVariants[0];
      return {
        ...m,
        price: directUpdate ? directUpdate.price : leadVariant.price,
        unit: directUpdate ? directUpdate.unit : leadVariant.unit,
        updatedAt: now,
        variants: nextVariants,
      };
    }

    const directUpdate = updateMap.get(m.id);
    if (!directUpdate) return m;

    return {
      ...m,
      price: directUpdate.price,
      unit: directUpdate.unit,
      updatedAt: now,
    };
  });

  await writeMaterialsAtomically(updated);
  return updated;
}

export async function editMaterialItem(
  input: EditMaterialInput
): Promise<Material[]> {
  return withWriteLock(async () => editMaterialItemUnlocked(input));
}

async function editMaterialItemUnlocked(
  input: EditMaterialInput
): Promise<Material[]> {
  const id = typeof input.id === "string" ? input.id.trim() : "";
  const name = typeof input.name === "string" ? input.name.trim() : "";
  const subtitle =
    typeof input.subtitle === "string" ? input.subtitle.trim().slice(0, 140) : "";
  const unit = typeof input.unit === "string" ? input.unit.trim() : "";
  const price = input.price;

  if (!id) throw new Error("Material id is required");
  if (!name || name.length > 80) {
    throw new Error("Item name must be between 1 and 80 characters");
  }
  if (!unit || unit.length > 40) {
    throw new Error("Unit must be between 1 and 40 characters");
  }
  if (typeof price !== "number" || !Number.isFinite(price) || price <= 0) {
    throw new Error("Price must be a positive number");
  }

  let safeCategory: string | undefined;
  if (input.category !== undefined) {
    const trimmedCategory =
      typeof input.category === "string" ? input.category.trim() : "";
    if (!trimmedCategory || trimmedCategory.length > 50) {
      throw new Error("Category must be between 1 and 50 characters");
    }
    safeCategory = trimmedCategory;
  }

  const materials = await getMaterials();
  const now = new Date().toISOString();
  let found = false;

  const updated = materials.map((m) => {
    if (m.id === id) {
      found = true;
      return {
        ...m,
        name,
        subtitle,
        unit,
        price,
        updatedAt: now,
        ...(safeCategory !== undefined ? { category: safeCategory } : {}),
      };
    }

    if (m.variants && m.variants.length > 0) {
      const variantIndex = m.variants.findIndex((v) => v.id === id);
      if (variantIndex !== -1) {
        found = true;
        const nextVariants = m.variants.map((v, idx) =>
          idx === variantIndex
            ? { ...v, name, subtitle, unit, price, updatedAt: now }
            : v
        );
        if (variantIndex === 0) {
          return {
            ...m,
            price: nextVariants[0].price,
            unit: nextVariants[0].unit,
            updatedAt: now,
            variants: nextVariants,
          };
        }
        return {
          ...m,
          updatedAt: now,
          variants: nextVariants,
        };
      }
    }

    return m;
  });

  if (!found) {
    throw new Error(`Unknown material id: ${id}`);
  }

  await writeMaterialsAtomically(updated);
  return updated;
}

function validateExactPermutation(
  orderedIds: string[],
  currentIds: string[],
  label: string
): void {
  if (!Array.isArray(orderedIds) || orderedIds.length !== currentIds.length) {
    throw new Error(`orderedIds must contain all ${label} ids exactly once`);
  }
  const currentSet = new Set(currentIds);
  const seen = new Set<string>();
  for (const id of orderedIds) {
    if (typeof id !== "string" || !currentSet.has(id) || seen.has(id)) {
      throw new Error(`orderedIds must contain all ${label} ids exactly once`);
    }
    seen.add(id);
  }
}

export async function reorderMaterials(
  input: ReorderMaterialsInput
): Promise<Material[]> {
  return withWriteLock(async () => reorderMaterialsUnlocked(input));
}

async function reorderMaterialsUnlocked(
  input: ReorderMaterialsInput
): Promise<Material[]> {
  const { orderedIds } = input;
  const parentId =
    typeof input.parentId === "string" ? input.parentId.trim() : "";

  const materials = await getMaterials();
  const now = new Date().toISOString();

  if (parentId) {
    const parent = materials.find((m) => m.id === parentId);
    if (!parent) {
      throw new Error(`Unknown material id: ${parentId}`);
    }
    const currentVariants = parent.variants ?? [];
    validateExactPermutation(
      orderedIds,
      currentVariants.map((v) => v.id),
      "variant"
    );

    const variantMap = new Map(currentVariants.map((v) => [v.id, v]));
    const reorderedVariants = orderedIds.map((id) => variantMap.get(id)!);

    const updated = materials.map((m) => {
      if (m.id !== parentId) return m;
      if (reorderedVariants.length === 0) {
        return { ...m, updatedAt: now };
      }
      return {
        ...m,
        price: reorderedVariants[0].price,
        unit: reorderedVariants[0].unit,
        updatedAt: now,
        variants: reorderedVariants,
      };
    });

    await writeMaterialsAtomically(updated);
    return updated;
  }

  validateExactPermutation(
    orderedIds,
    materials.map((m) => m.id),
    "material"
  );
  const materialMap = new Map(materials.map((m) => [m.id, m]));
  const reordered = orderedIds.map((id) => materialMap.get(id)!);

  await writeMaterialsAtomically(reordered);
  return reordered;
}

export async function addMaterialItem(
  input: CreateMaterialInput
): Promise<Material[]> {
  return withWriteLock(async () => addMaterialItemUnlocked(input));
}

async function addMaterialItemUnlocked(
  input: CreateMaterialInput
): Promise<Material[]> {
  const name = input.name.trim();
  const subtitle = input.subtitle.trim();
  const unit = input.unit.trim();
  const price = input.price;

  if (!name) throw new Error("Item name is required");
  if (!unit) throw new Error("Unit is required");
  if (typeof price !== "number" || !Number.isFinite(price) || price <= 0) {
    throw new Error("Price must be a positive number");
  }

  const materials = await getMaterials();
  const existingIds = collectAllIds(materials);
  const now = new Date().toISOString();

  if (input.mode === "variant") {
    const parentId = input.parentId?.trim();
    if (!parentId) {
      throw new Error("Parent material is required for a variant");
    }
    const parent = materials.find((m) => m.id === parentId);
    if (!parent) {
      throw new Error(`Unknown material id: ${parentId}`);
    }

    const variantId = makeUniqueId(
      `${parent.id}-${slugify(name)}`,
      existingIds
    );
    const newVariant: MaterialVariant = {
      id: variantId,
      name,
      subtitle: subtitle || `${parent.name} • ${unit}`,
      unit,
      price,
      updatedAt: now,
    };

    const updated = materials.map((m) => {
      if (m.id !== parentId) return m;
      const baseVariants: MaterialVariant[] =
        m.variants && m.variants.length > 0
          ? m.variants
          : [
              {
                id: makeUniqueId(`${m.id}-standard`, existingIds),
                name: m.name,
                subtitle: m.subtitle,
                unit: m.unit,
                price: m.price,
                updatedAt: m.updatedAt,
              },
            ];
      return {
        ...m,
        updatedAt: now,
        variants: [...baseVariants, newVariant],
      };
    });

    await writeMaterialsAtomically(updated);
    return updated;
  }

  const newId = makeUniqueId(slugify(name), existingIds);
  const rawCategory =
    typeof input.category === "string" ? input.category.trim() : "";
  const category: MaterialCategory = rawCategory || "other";

  const newMaterial: Material = {
    id: newId,
    name,
    subtitle: subtitle || `Direct quarry & yard supply • ${unit}`,
    unit,
    price,
    updatedAt: now,
    category,
  };

  const updated = [...materials, newMaterial];
  await writeMaterialsAtomically(updated);
  return updated;
}

export async function addMaterialGroupBatch(
  input: CreateGroupBatchInput
): Promise<Material[]> {
  return withWriteLock(async () => addMaterialGroupBatchUnlocked(input));
}

async function addMaterialGroupBatchUnlocked(
  input: CreateGroupBatchInput
): Promise<Material[]> {
  if (!Array.isArray(input.items) || input.items.length === 0) {
    throw new Error("Add at least one item with price and unit");
  }

  const normalizedItems = input.items.map((item, idx) => {
    const itemName = typeof item.name === "string" ? item.name.trim() : "";
    const itemSubtitle =
      typeof item.subtitle === "string" ? item.subtitle.trim() : "";
    const itemUnit = typeof item.unit === "string" ? item.unit.trim() : "";
    const itemPrice = item.price;

    if (!itemName) {
      throw new Error(`Item #${idx + 1} name is required`);
    }
    if (
      typeof itemPrice !== "number" ||
      !Number.isFinite(itemPrice) ||
      itemPrice <= 0
    ) {
      throw new Error(`Item "${itemName}" must have a positive price`);
    }
    if (!itemUnit) {
      throw new Error(`Item "${itemName}" unit is required`);
    }

    return {
      name: itemName,
      subtitle: itemSubtitle,
      unit: itemUnit,
      price: itemPrice,
    };
  });

  const materials = await getMaterials();
  const existingIds = collectAllIds(materials);
  const now = new Date().toISOString();

  if (input.target === "existing") {
    const parentId = input.parentId?.trim();
    if (!parentId) {
      throw new Error("Parent material is required");
    }
    const parent = materials.find((m) => m.id === parentId);
    if (!parent) {
      throw new Error(`Unknown material id: ${parentId}`);
    }

    const newVariants: MaterialVariant[] = normalizedItems.map((item) => {
      const id = makeUniqueId(
        `${parent.id}-${slugify(item.name)}`,
        existingIds
      );
      existingIds.add(id);
      return {
        id,
        name: item.name,
        subtitle: item.subtitle || `${parent.name} • ${item.unit}`,
        unit: item.unit,
        price: item.price,
        updatedAt: now,
      };
    });

    const updated = materials.map((m) => {
      if (m.id !== parentId) return m;
      const baseVariants: MaterialVariant[] =
        m.variants && m.variants.length > 0
          ? m.variants
          : [
              {
                id: makeUniqueId(`${m.id}-standard`, existingIds),
                name: m.name,
                subtitle: m.subtitle,
                unit: m.unit,
                price: m.price,
                updatedAt: m.updatedAt,
              },
            ];
      return {
        ...m,
        updatedAt: now,
        variants: [...baseVariants, ...newVariants],
      };
    });

    await writeMaterialsAtomically(updated);
    return updated;
  }

  const groupName = input.groupName?.trim() || "";
  const groupSubtitle = input.groupSubtitle?.trim() || "";
  if (!groupName) {
    throw new Error("Category / material group name is required");
  }

  const groupId = makeUniqueId(slugify(groupName), existingIds);
  existingIds.add(groupId);

  const variants: MaterialVariant[] = normalizedItems.map((item) => {
    const id = makeUniqueId(`${groupId}-${slugify(item.name)}`, existingIds);
    existingIds.add(id);
    return {
      id,
      name: item.name,
      subtitle: item.subtitle || `${groupName} • ${item.unit}`,
      unit: item.unit,
      price: item.price,
      updatedAt: now,
    };
  });

  const lead = variants[0];
  const newGroup: Material = {
    id: groupId,
    name: groupName,
    subtitle:
      groupSubtitle ||
      `${variants.map((v) => v.name).join(", ")} • ${lead.unit}`,
    unit: lead.unit,
    price: lead.price,
    updatedAt: now,
    category: "other",
    variants,
  };

  const updated = [...materials, newGroup];
  await writeMaterialsAtomically(updated);
  return updated;
}

export async function deleteMaterialItem(id: string): Promise<Material[]> {
  return withWriteLock(async () => deleteMaterialItemUnlocked(id));
}

async function deleteMaterialItemUnlocked(id: string): Promise<Material[]> {
  const targetId = id.trim();
  if (!targetId) {
    throw new Error("Material id is required");
  }

  const materials = await getMaterials();
  const isTopLevel = materials.some((m) => m.id === targetId);

  if (isTopLevel) {
    if (materials.length <= 1) {
      throw new Error("At least one material must remain on the storefront");
    }
    const updated = materials.filter((m) => m.id !== targetId);
    await writeMaterialsAtomically(updated);
    return updated;
  }

  let foundVariant = false;
  const updated = materials.map((m) => {
    if (!m.variants || m.variants.length === 0) return m;
    if (!m.variants.some((v) => v.id === targetId)) return m;
    foundVariant = true;
    const remaining = m.variants.filter((v) => v.id !== targetId);
    if (remaining.length === 0) {
      return {
        id: m.id,
        name: m.name,
        subtitle: m.subtitle,
        unit: m.unit,
        price: m.price,
        updatedAt: new Date().toISOString(),
        ...(m.category ? { category: m.category } : {}),
      };
    }
    return {
      ...m,
      price: remaining[0].price,
      unit: remaining[0].unit,
      updatedAt: new Date().toISOString(),
      variants: remaining,
    };
  });

  if (!foundVariant) {
    throw new Error(`Unknown material id: ${targetId}`);
  }

  await writeMaterialsAtomically(updated);
  return updated;
}
