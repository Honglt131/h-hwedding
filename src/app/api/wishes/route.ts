import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

export const dynamic = "force-dynamic";

export type Wish = { id: string; name: string; message: string; createdAt: string };

const FILE = path.join(process.cwd(), "data", "wishes.json");
const MAX_NAME = 60;
const MAX_MESSAGE = 500;
const MAX_WISHES = 1000;

async function readWishes(): Promise<Wish[]> {
  try {
    return JSON.parse(await readFile(FILE, "utf8")) as Wish[];
  } catch {
    return [];
  }
}

// Writes run one after another, so two guests posting at once don't lose a wish.
let queue: Promise<unknown> = Promise.resolve();

export async function GET() {
  return Response.json(await readWishes());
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

  const wish: Wish = {
    id: crypto.randomUUID(),
    name: cleanName,
    message: cleanMessage,
    createdAt: new Date().toISOString(),
  };
  const save = queue.then(async () => {
    const wishes = [wish, ...(await readWishes())].slice(0, MAX_WISHES);
    await mkdir(path.dirname(FILE), { recursive: true });
    await writeFile(FILE, JSON.stringify(wishes, null, 2));
  });
  queue = save.catch(() => {});
  await save;
  return Response.json(wish, { status: 201 });
}
