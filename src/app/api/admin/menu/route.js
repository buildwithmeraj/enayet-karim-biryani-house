import { NextResponse } from "next/server";
import { getServerSession } from "@/lib/auth";
import { getDb } from "@/lib/mongodb";

function normalizeItem(payload) {
  return {
    name_bn: String(payload?.name_bn || "").trim(),
    details_bn: String(payload?.details_bn || "").trim(),
    price: Number(payload?.price || 0),
    total_quantity:
      payload?.total_quantity === "" || payload?.total_quantity === null || payload?.total_quantity === undefined
        ? null
        : Number(payload.total_quantity),
    image_url: String(payload?.image_url || "").trim(),
    image_public_id: String(payload?.image_public_id || "").trim(),
    image_width: payload?.image_width == null ? null : Number(payload.image_width),
    image_height: payload?.image_height == null ? null : Number(payload.image_height),
    image_format: String(payload?.image_format || "").trim(),
    image_bytes: payload?.image_bytes == null ? null : Number(payload.image_bytes),
    featured: Boolean(payload?.featured),
    is_published: Boolean(payload?.is_published),
  };
}

function validateItem(item) {
  if (!item.name_bn) return "আইটেমের নাম প্রয়োজন";
  if (!Number.isFinite(item.price) || item.price < 0) return "দাম সঠিক নয়";
  if (item.total_quantity !== null && (!Number.isFinite(item.total_quantity) || item.total_quantity < 0)) {
    return "মোট পরিমাণ সঠিক নয়";
  }
  if (item.image_url) {
    try {
      new URL(item.image_url);
    } catch {
      return "ইমেজ URL সঠিক নয়";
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
    .collection("menu_items")
    .find(
      {},
      {
        projection: {
          name_bn: 1,
          details_bn: 1,
          price: 1,
          total_quantity: 1,
          image_url: 1,
          image_public_id: 1,
          image_width: 1,
          image_height: 1,
          image_format: 1,
          image_bytes: 1,
          featured: 1,
          is_published: 1,
          createdAt: 1,
          updatedAt: 1,
        },
      },
    )
    .sort({ createdAt: -1 })
    .limit(200)
    .toArray();

  return NextResponse.json({ success: true, data: items });
}

export async function POST(request) {
  if (!(await requireAdmin())) {
    return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const item = normalizeItem(body);
  const validationError = validateItem(item);

  if (validationError) {
    return NextResponse.json({ success: false, message: validationError }, { status: 400 });
  }

  const now = new Date();
  const db = await getDb();
  const result = await db.collection("menu_items").insertOne({ ...item, createdAt: now, updatedAt: now });

  return NextResponse.json({ success: true, message: "মেনু আইটেম যুক্ত হয়েছে", data: { _id: result.insertedId } });
}
