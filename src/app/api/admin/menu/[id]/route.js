import { ObjectId } from "mongodb";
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

function parseId(id) {
  if (!ObjectId.isValid(id)) return null;
  return new ObjectId(id);
}

export async function GET(_request, { params }) {
  if (!(await requireAdmin())) {
    return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
  }

  const id = parseId(params.id);
  if (!id) return NextResponse.json({ success: false, message: "Invalid id" }, { status: 400 });

  const db = await getDb();
  const item = await db.collection("menu_items").findOne({ _id: id });

  if (!item) {
    return NextResponse.json({ success: false, message: "আইটেম পাওয়া যায়নি" }, { status: 404 });
  }

  return NextResponse.json({ success: true, data: item });
}

export async function PATCH(request, { params }) {
  if (!(await requireAdmin())) {
    return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
  }

  const id = parseId(params.id);
  if (!id) return NextResponse.json({ success: false, message: "Invalid id" }, { status: 400 });

  const body = await request.json();
  const item = normalizeItem(body);
  const validationError = validateItem(item);

  if (validationError) {
    return NextResponse.json({ success: false, message: validationError }, { status: 400 });
  }

  const db = await getDb();
  const result = await db.collection("menu_items").updateOne(
    { _id: id },
    { $set: { ...item, updatedAt: new Date() } },
  );

  if (!result.matchedCount) {
    return NextResponse.json({ success: false, message: "আইটেম পাওয়া যায়নি" }, { status: 404 });
  }

  return NextResponse.json({ success: true, message: "মেনু আইটেম আপডেট হয়েছে" });
}

export async function DELETE(_request, { params }) {
  if (!(await requireAdmin())) {
    return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
  }

  const id = parseId(params.id);
  if (!id) return NextResponse.json({ success: false, message: "Invalid id" }, { status: 400 });

  const db = await getDb();
  const result = await db.collection("menu_items").deleteOne({ _id: id });

  if (!result.deletedCount) {
    return NextResponse.json({ success: false, message: "আইটেম পাওয়া যায়নি" }, { status: 404 });
  }

  return NextResponse.json({ success: true, message: "মেনু আইটেম মুছে ফেলা হয়েছে" });
}
