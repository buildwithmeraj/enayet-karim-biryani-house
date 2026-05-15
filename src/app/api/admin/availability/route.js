import { NextResponse } from "next/server";
import { getServerSession } from "@/lib/auth";
import { getDb } from "@/lib/mongodb";

function normalize(payload) {
  return {
    name: String(payload?.name || "").trim(),
    link: String(payload?.link || "").trim(),
    icon_url: String(payload?.icon_url || "").trim(),
    icon_public_id: String(payload?.icon_public_id || "").trim(),
  };
}

function validate(item) {
  if (!item.name) return "নাম প্রয়োজন";
  if (!item.link) return "লিংক প্রয়োজন";

  try {
    new URL(item.link);
  } catch {
    return "লিংক সঠিক নয়";
  }

  if (item.icon_url) {
    try {
      new URL(item.icon_url);
    } catch {
      return "আইকন URL সঠিক নয়";
    }
  }

  return null;
}

async function requireAdmin() {
  const session = await getServerSession();
  return Boolean(session);
}

export async function GET() {
  if (!(await requireAdmin())) {
    return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
  }

  const db = await getDb();
  const items = await db
    .collection("availability_links")
    .find({}, { projection: { name: 1, link: 1, icon_url: 1, icon_public_id: 1, createdAt: 1, updatedAt: 1 } })
    .sort({ createdAt: -1 })
    .limit(50)
    .toArray();

  return NextResponse.json({ success: true, data: items });
}

export async function POST(request) {
  if (!(await requireAdmin())) {
    return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const item = normalize(body);
  const error = validate(item);

  if (error) {
    return NextResponse.json({ success: false, message: error }, { status: 400 });
  }

  const db = await getDb();
  const now = new Date();

  const result = await db.collection("availability_links").insertOne({
    ...item,
    createdAt: now,
    updatedAt: now,
  });

  return NextResponse.json({
    success: true,
    message: "লিংক যুক্ত হয়েছে",
    data: { _id: result.insertedId },
  });
}
