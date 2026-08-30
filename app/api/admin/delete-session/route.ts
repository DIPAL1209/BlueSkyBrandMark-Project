import { NextResponse } from "next/server";
import { db } from "@/lib/firebaseAdmin";

export async function POST(req: Request) {
  try {
    const { password, sessionId } = await req.json();

    if (password !== process.env.ADMIN_PASSWORD) {
      return NextResponse.json({ success: false, error: "Wrong password" }, { status: 401 });
    }
    if (!sessionId) {
      return NextResponse.json({ success: false, error: "Seminar is required" }, { status: 400 });
    }

    const sessionRef = db.collection("sessions").doc(sessionId);
    const sessionDoc = await sessionRef.get();
    if (!sessionDoc.exists) {
      return NextResponse.json({ success: false, error: "Seminar not found" }, { status: 400 });
    }

    await sessionRef.delete();

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("delete-session error:", err);
    return NextResponse.json({ success: false, error: "Something went wrong" }, { status: 500 });
  }
}