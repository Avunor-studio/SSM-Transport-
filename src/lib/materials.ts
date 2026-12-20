import { promises as fs } from "fs";
import path from "path";
import crypto from "crypto";

export interface Material {
  id: string;
  name: string;
  subtitle: string;
  unit: string;
  price: number;
  updatedAt: string;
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
  const byId = new Map(materials.map((m) => [m.id, m]));
  const now = new Date().toISOString();

  for (const update of updates) {
    const existing = byId.get(update.id);
    if (!existing) {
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

    byId.set(update.id, {
      ...existing,
      price: update.price,
      unit: trimmedUnit,
      updatedAt: now,
    });
  }

  const updated = materials.map((m) => byId.get(m.id)!);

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
