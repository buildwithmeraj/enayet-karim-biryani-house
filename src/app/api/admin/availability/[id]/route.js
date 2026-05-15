import { ObjectId } from "mongodb";
import { NextResponse } from "next/server";
import { getServerSession } from "@/lib/auth";
import { getDb } from "@/lib/mongodb";

async function requireAdmin() {
  const session = await getServerSession();
  return Boolean(session);
}

function parseId(id) {
  if (!ObjectId.isValid(id)) return null;
  return new ObjectId(id);
}

export async function DELETE(_request, { params }) {
  if (!(await requireAdmin())) {
    return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
  }

  const id = parseId(params.id);
  if (!id) {
    return NextResponse.json({ success: false, message: "Invalid id" }, { status: 400 });
  }

  const db = await getDb();
  const result = await db.collection("availability_links").deleteOne({ _id: id });

  if (!result.deletedCount) {
    return NextResponse.json({ success: false, message: "আইটেম পাওয়া যায়নি" }, { status: 404 });
  }

  return NextResponse.json({ success: true, message: "লিংক মুছে ফেলা হয়েছে" });
}
