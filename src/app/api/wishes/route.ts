import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { WISHES_SHEET_URL } from "@/components/home/wedding";

export const dynamic = "force-dynamic";

export type Wish = { id: string; name: string; message: string; createdAt: string };

const MAX_NAME = 60;
const MAX_MESSAGE = 500;
const MAX_WISHES = 1000;

/**
 * Wishes live in a Google Sheet when WISHES_SHEET_URL is set (Vercel's disk is read-only),
 * otherwise in data/wishes.json for local development.
 */
async function askSheet(init?: RequestInit): Promise<unknown> {
  // Apps Script answers through a redirect to script.googleusercontent.com, which fetch follows.
  const res = await fetch(WISHES_SHEET_URL, { ...init, cache: "no-store", redirect: "follow" });
  if (!res.ok) throw new Error(`Google Sheet answered ${res.status}`);
  return res.json(); // an HTML page here (e.g. access not set to "Anyone") throws as well
}

const FILE = path.join(process.cwd(), "data", "wishes.json");

async function readFileWishes(): Promise<Wish[]> {
  try {
    return JSON.parse(await readFile(FILE, "utf8")) as Wish[];
  } catch {
    return [];
  }
}

// File writes run one after another, so two guests posting at once don't lose a wish.
let queue: Promise<unknown> = Promise.resolve();

async function listWishes(): Promise<Wish[]> {
  if (!WISHES_SHEET_URL) return readFileWishes();
  const data = await askSheet();
  if (!Array.isArray(data)) throw new Error("Unexpected reply from Google Sheet");
  return data as Wish[];
}

async function addWish(name: string, message: string): Promise<Wish> {
  if (WISHES_SHEET_URL) {
    const data = (await askSheet({
      method: "POST",
      // text/plain keeps it a simple request, which Apps Script reads from e.postData.contents.
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify({ name, message }),
    })) as Partial<Wish> & { error?: string };
    if (data.error || !data.id) throw new Error(data.error ?? "Unexpected reply from Google Sheet");
    return data as Wish;
  }

  const wish: Wish = { id: crypto.randomUUID(), name, message, createdAt: new Date().toISOString() };
  const save = queue.then(async () => {
    const wishes = [wish, ...(await readFileWishes())].slice(0, MAX_WISHES);
    await mkdir(path.dirname(FILE), { recursive: true });
    await writeFile(FILE, JSON.stringify(wishes, null, 2));
  });
  queue = save.catch(() => {});
  await save;
  return wish;
}

export async function GET() {
  try {
    return Response.json(await listWishes());
  } catch (error) {
    console.error("Could not read wishes", error);
    return Response.json([]);
  }
}

export async function POST(request: Request) {
  const body: unknown = await request.json().catch(() => null);
  const { name, message } = (body ?? {}) as Record<string, unknown>;
  if (typeof name !== "string" || typeof message !== "string") {
    return Response.json({ error: "Vui lòng nhập tên và lời chúc." }, { status: 400 });
  }
  const cleanName = name.trim();
  const cleanMessage = message.trim();
  if (!cleanName || !cleanMessage) {
    return Response.json({ error: "Vui lòng nhập tên và lời chúc." }, { status: 400 });
  }
  if (cleanName.length > MAX_NAME || cleanMessage.length > MAX_MESSAGE) {
    return Response.json({ error: "Tên hoặc lời chúc quá dài." }, { status: 400 });
  }

  try {
    return Response.json(await addWish(cleanName, cleanMessage), { status: 201 });
  } catch (error) {
    console.error("Could not save wish", error);
    return Response.json({ error: "Chưa lưu được lời chúc. Vui lòng thử lại sau ít phút." }, { status: 503 });
  }
}
