import { NextResponse } from "next/server";
import { db } from "@/lib/firebaseAdmin";

export async function POST(req: Request) {
  try {
    const { password, sessionId, videoId } = await req.json();

    if (password !== process.env.ADMIN_PASSWORD) {
      return NextResponse.json({ success: false, error: "Wrong password" }, { status: 401 });
    }
    if (!sessionId || !videoId) {
      return NextResponse.json({ success: false, error: "Seminar and video are required" }, { status: 400 });
    }

    const sessionRef = db.collection("sessions").doc(sessionId);
    const sessionDoc = await sessionRef.get();
    if (!sessionDoc.exists) {
      return NextResponse.json({ success: false, error: "Seminar not found" }, { status: 400 });
    }

    const existingVideos = sessionDoc.data()?.videos || [];
    const updatedVideos = existingVideos.filter((v: any) => v.id !== videoId);

    await sessionRef.update({ videos: updatedVideos });

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("delete-video error:", err);
    return NextResponse.json({ success: false, error: "Something went wrong" }, { status: 500 });
  }
}