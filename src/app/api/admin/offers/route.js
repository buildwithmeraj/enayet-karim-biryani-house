import { NextResponse } from "next/server";
import { getServerSession } from "@/lib/auth";
import { getDb } from "@/lib/mongodb";

function normalizeOffer(payload) {
  return {
    title_bn: String(payload?.title_bn || "").trim(),
    details_bn: String(payload?.details_bn || "").trim(),
    start_at: payload?.start_at ? new Date(payload.start_at) : null,
    end_at: payload?.end_at ? new Date(payload.end_at) : null,
    is_enabled: Boolean(payload?.is_enabled),
  };
}

function validateOffer(offer) {
  if (!offer.title_bn) return "অফারের শিরোনাম প্রয়োজন";
  if (!offer.start_at || Number.isNaN(offer.start_at.getTime())) return "শুরুর সময় সঠিক নয়";
  if (!offer.end_at || Number.isNaN(offer.end_at.getTime())) return "শেষের সময় সঠিক নয়";
  if (offer.end_at <= offer.start_at) return "শেষের সময় শুরুর সময়ের পরে হতে হবে";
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
  const offers = await db
    .collection("offers")
    .find({}, { projection: { title_bn: 1, details_bn: 1, start_at: 1, end_at: 1, is_enabled: 1, createdAt: 1, updatedAt: 1 } })
    .sort({ createdAt: -1 })
    .limit(100)
    .toArray();

  return NextResponse.json({ success: true, data: offers });
}

export async function POST(request) {
  if (!(await requireAdmin())) {
    return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const offer = normalizeOffer(body);
  const validationError = validateOffer(offer);

  if (validationError) {
    return NextResponse.json({ success: false, message: validationError }, { status: 400 });
  }

  const now = new Date();
  const db = await getDb();

  const result = await db.collection("offers").insertOne({
    ...offer,
    createdAt: now,
    updatedAt: now,
  });

  return NextResponse.json({ success: true, message: "অফার যুক্ত হয়েছে", data: { _id: result.insertedId } });
}
