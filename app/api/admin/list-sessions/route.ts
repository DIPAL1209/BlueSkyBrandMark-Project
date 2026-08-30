import { NextResponse } from "next/server";
import { db } from "@/lib/firebaseAdmin";

export async function POST(req: Request) {
  try {
    const { password } = await req.json();
    if (password !== process.env.ADMIN_PASSWORD) {
      return NextResponse.json({ success: false, error: "Wrong password" }, { status: 401 });
    }

    const snapshot = await db.collection("sessions").orderBy("createdAt", "desc").get();
    const sessions = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));

    return NextResponse.json({ success: true, sessions });
  } catch (err) {
    console.error("list-sessions error:", err);
    return NextResponse.json({ success: false, error: "Something went wrong" }, { status: 500 });
  }
}