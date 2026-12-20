import { promises as fs } from "fs";
import path from "path";
import crypto from "crypto";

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
  variants?: MaterialVariant[];
}

export interface MaterialUpdate {
  id: string;
  price: number;
  unit: string;
}

const DATA_DIR = path.join(process.cwd(), "data");
const MATERIALS_FILE = path.join(DATA_DIR, "materials.json");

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
  if (!Array.isArray(updates) || updates.length === 0) {
    throw new Error("Updates must be a non-empty array");
  }

  const materials = await getMaterials();
  const topIds = new Set(materials.map((m) => m.id));
  const variantIds = new Set<string>();
  for (const m of materials) {
    for (const v of m.variants ?? []) {
      variantIds.add(v.id);
    }
  }

  const updateMap = new Map<string, { price: number; unit: string }>();
  for (const update of updates) {
    if (!topIds.has(update.id) && !variantIds.has(update.id)) {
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

  // Atomic write: write to temp file in same directory, then rename.
  await fs.mkdir(DATA_DIR, { recursive: true });
  const tmpFile = path.join(
    DATA_DIR,
    `.materials.${process.pid}.${crypto.randomBytes(6).toString("hex")}.tmp`
  );
  const payload = JSON.stringify(updated, null, 2) + "\n";
  await fs.writeFile(tmpFile, payload, "utf8");
  try {
    await fs.rename(tmpFile, MATERIALS_FILE);
  } catch (err) {
    await fs.unlink(tmpFile).catch(() => {});
    throw err;
  }

  return updated;
}
