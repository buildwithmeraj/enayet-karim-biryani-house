import { ObjectId } from "mongodb";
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
  const offer = await db.collection("offers").findOne({ _id: id });

  if (!offer) {
    return NextResponse.json({ success: false, message: "অফার পাওয়া যায়নি" }, { status: 404 });
  }

  return NextResponse.json({ success: true, data: offer });
}

export async function PATCH(request, { params }) {
  if (!(await requireAdmin())) {
    return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
  }

  const id = parseId(params.id);
  if (!id) return NextResponse.json({ success: false, message: "Invalid id" }, { status: 400 });

  const body = await request.json();
  const offer = normalizeOffer(body);
  const validationError = validateOffer(offer);

  if (validationError) {
    return NextResponse.json({ success: false, message: validationError }, { status: 400 });
  }

  const db = await getDb();
  const result = await db.collection("offers").updateOne(
    { _id: id },
    { $set: { ...offer, updatedAt: new Date() } },
  );

  if (!result.matchedCount) {
    return NextResponse.json({ success: false, message: "অফার পাওয়া যায়নি" }, { status: 404 });
  }

  return NextResponse.json({ success: true, message: "অফার আপডেট হয়েছে" });
}

export async function DELETE(_request, { params }) {
  if (!(await requireAdmin())) {
    return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
  }

  const id = parseId(params.id);
  if (!id) return NextResponse.json({ success: false, message: "Invalid id" }, { status: 400 });

  const db = await getDb();
  const result = await db.collection("offers").deleteOne({ _id: id });

  if (!result.deletedCount) {
    return NextResponse.json({ success: false, message: "অফার পাওয়া যায়নি" }, { status: 404 });
  }

  return NextResponse.json({ success: true, message: "অফার মুছে ফেলা হয়েছে" });
}
