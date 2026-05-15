import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { getServerSession } from "@/lib/auth";

function getEnv() {
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
  const apiKey = process.env.CLOUDINARY_API_KEY;
  const apiSecret = process.env.CLOUDINARY_API_SECRET;
  const folder = process.env.CLOUDINARY_UPLOAD_FOLDER || "menu-items";

  if (!cloudName || !apiKey || !apiSecret) {
    return null;
  }

  return { cloudName, apiKey, apiSecret, folder };
}

export async function POST() {
  const session = await getServerSession();
  if (!session) {
    return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
  }

  const cfg = getEnv();
  if (!cfg) {
    return NextResponse.json({ success: false, message: "Cloudinary config missing" }, { status: 500 });
  }

  const timestamp = Math.floor(Date.now() / 1000);
  const toSign = `folder=${cfg.folder}&timestamp=${timestamp}${cfg.apiSecret}`;
  const signature = crypto.createHash("sha1").update(toSign).digest("hex");

  return NextResponse.json({
    success: true,
    data: {
      cloudName: cfg.cloudName,
      apiKey: cfg.apiKey,
      folder: cfg.folder,
      timestamp,
      signature,
    },
  });
}
