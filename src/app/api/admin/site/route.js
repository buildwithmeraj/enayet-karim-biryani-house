import { NextResponse } from "next/server";
import { getServerSession } from "@/lib/auth";
import { getDb } from "@/lib/mongodb";

const SETTINGS_ID = "default";

function normalize(payload) {
  return {
    hero_title_bn: String(payload?.hero_title_bn || "").trim(),
    hero_subtitle_bn: String(payload?.hero_subtitle_bn || "").trim(),
    location_text_bn: String(payload?.location_text_bn || "").trim(),
    opening_time: String(payload?.opening_time || "").trim(),
    closing_time: String(payload?.closing_time || "").trim(),
    maps_link: String(payload?.maps_link || "").trim(),
    phone: String(payload?.phone || "").trim(),
    whatsapp: String(payload?.whatsapp || "").trim(),
  };
}

function validate(data) {
  const hhmm = /^([01]\d|2[0-3]):([0-5]\d)$/;
  if (data.opening_time && !hhmm.test(data.opening_time)) {
    return "খোলার সময় সঠিক নয়";
  }
  if (data.closing_time && !hhmm.test(data.closing_time)) {
    return "বন্ধের সময় সঠিক নয়";
  }

  if (data.maps_link) {
    try {
      new URL(data.maps_link);
    } catch {
      return "ম্যাপ লিংক সঠিক নয়";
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
  const doc = await db.collection("site_settings").findOne({ _id: SETTINGS_ID });

  return NextResponse.json({
    success: true,
    data: doc || {
      _id: SETTINGS_ID,
      hero_title_bn: "",
      hero_subtitle_bn: "",
      location_text_bn: "",
      opening_time: "",
      closing_time: "",
      maps_link: "",
      phone: "",
      whatsapp: "",
    },
  });
}

export async function PUT(request) {
  if (!(await requireAdmin())) {
    return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const data = normalize(body);
  const error = validate(data);

  if (error) {
    return NextResponse.json({ success: false, message: error }, { status: 400 });
  }

  const db = await getDb();
  const now = new Date();

  await db.collection("site_settings").updateOne(
    { _id: SETTINGS_ID },
    {
      $set: {
        ...data,
        updatedAt: now,
      },
      $setOnInsert: {
        _id: SETTINGS_ID,
        createdAt: now,
      },
    },
    { upsert: true },
  );

  return NextResponse.json({ success: true, message: "সাইট তথ্য আপডেট হয়েছে" });
}
