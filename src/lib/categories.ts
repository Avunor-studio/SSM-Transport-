import { promises as fs } from "fs";
import path from "path";
import crypto from "crypto";

export interface CategoryItem {
  id: string;
  label: string;
}

const DEFAULT_CATEGORIES: CategoryItem[] = [
  { id: "sand", label: "M-Sand & P-Sand" },
  { id: "aggregate", label: "Gravel & Aggregates" },
  { id: "masonry", label: "Bricks & Cement" },
];

const RESERVED_CATEGORY_IDS = new Set(["all", "other"]);

const DATA_DIR = path.join(process.cwd(), "data");
const CATEGORIES_FILE = path.join(DATA_DIR, "categories.json");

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
  return base || "category";
}

function makeUniqueId(baseSlug: string, existingIds: Set<string>): string {
  if (!existingIds.has(baseSlug)) return baseSlug;
  let suffix = 2;
  while (existingIds.has(`${baseSlug}-${suffix}`)) {
    suffix += 1;
  }
  return `${baseSlug}-${suffix}`;
}

async function writeCategoriesAtomically(
  categories: CategoryItem[]
): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  const tmpFile = path.join(
    DATA_DIR,
    `.categories.${process.pid}.${crypto.randomBytes(6).toString("hex")}.tmp`
  );
  const payload = JSON.stringify(categories, null, 2) + "\n";
  await fs.writeFile(tmpFile, payload, "utf8");
  try {
    await fs.rename(tmpFile, CATEGORIES_FILE);
  } catch (err) {
    await fs.unlink(tmpFile).catch(() => {});
    throw err;
  }
}

export async function getCategories(): Promise<CategoryItem[]> {
  try {
    const raw = await fs.readFile(CATEGORIES_FILE, "utf8");
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      throw new Error("Invalid categories data format");
    }
    return parsed.filter(
      (item): item is CategoryItem =>
        Boolean(item) &&
        typeof item === "object" &&
        typeof (item as CategoryItem).id === "string" &&
        Boolean((item as CategoryItem).id.trim()) &&
        typeof (item as CategoryItem).label === "string" &&
        Boolean((item as CategoryItem).label.trim())
    );
  } catch (err) {
    if (
      err &&
      typeof err === "object" &&
      "code" in err &&
      (err as NodeJS.ErrnoException).code === "ENOENT"
    ) {
      return DEFAULT_CATEGORIES.map((c) => ({ ...c }));
    }
    throw err;
  }
}

export async function addCategory(label: string): Promise<CategoryItem[]> {
  return withWriteLock(async () => {
    const trimmed = typeof label === "string" ? label.trim() : "";
    if (!trimmed || trimmed.length > 50) {
      throw new Error("Category label must be between 1 and 50 characters");
    }

    const categories = await getCategories();
    const takenIds = new Set<string>(RESERVED_CATEGORY_IDS);
    for (const cat of categories) {
      takenIds.add(cat.id);
    }

    const newId = makeUniqueId(slugify(trimmed), takenIds);
    const updated: CategoryItem[] = [...categories, { id: newId, label: trimmed }];
    await writeCategoriesAtomically(updated);
    return updated;
  });
}

export async function deleteCategory(id: string): Promise<CategoryItem[]> {
  return withWriteLock(async () => {
    const targetId = typeof id === "string" ? id.trim() : "";
    if (!targetId) {
      throw new Error("Category id is required");
    }

    const categories = await getCategories();
    const exists = categories.some((c) => c.id === targetId);
    if (!exists) {
      throw new Error(`Unknown category id: ${targetId}`);
    }
    if (categories.length <= 1) {
      throw new Error("At least one category must remain");
    }

    const updated = categories.filter((c) => c.id !== targetId);
    await writeCategoriesAtomically(updated);
    return updated;
  });
}
