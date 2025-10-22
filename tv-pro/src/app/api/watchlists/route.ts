import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

function json(data: unknown, init?: ResponseInit) {
  return new Response(JSON.stringify(data), {
    headers: { "content-type": "application/json" },
    ...init,
  });
}

const createSchema = z.object({ name: z.string().min(1) });
const addItemSchema = z.object({ symbol: z.string().min(1) });

export async function GET() {
  const userId = "public"; // replace with auth later
  const lists = await prisma.watchlist.findMany({
    where: { userId },
    include: { items: { orderBy: { order: "asc" } } },
    orderBy: { createdAt: "asc" },
  });
  return json({ lists });
}

export async function POST(req: NextRequest) {
  const userId = "public";
  const body = await req.json().catch(() => ({}));
  const p = createSchema.safeParse(body);
  if (!p.success) return json({ error: "invalid" }, { status: 400 });
  const list = await prisma.watchlist.create({ data: { userId, name: p.data.name } });
  return json({ list });
}

export async function PUT(req: NextRequest) {
  const userId = "public";
  const url = new URL(req.url);
  const id = url.searchParams.get("id");
  const body = await req.json().catch(() => ({}));
  const action = url.searchParams.get("action");
  if (!id) return json({ error: "id required" }, { status: 400 });

  if (action === "add") {
    const p = addItemSchema.safeParse(body);
    if (!p.success) return json({ error: "invalid" }, { status: 400 });
    const count = await prisma.watchlistItem.count({ where: { watchlistId: id } });
    const item = await prisma.watchlistItem.create({
      data: { watchlistId: id, symbol: p.data.symbol, order: count },
    });
    return json({ item });
  }

  if (action === "rename") {
    const name = body?.name as string | undefined;
    if (!name) return json({ error: "name required" }, { status: 400 });
    const list = await prisma.watchlist.update({ where: { id }, data: { name } });
    return json({ list });
  }

  return json({ error: "unknown action" }, { status: 400 });
}

export async function DELETE(req: NextRequest) {
  const url = new URL(req.url);
  const id = url.searchParams.get("id");
  if (!id) return json({ error: "id required" }, { status: 400 });
  await prisma.watchlist.delete({ where: { id } });
  return json({ ok: true });
}
