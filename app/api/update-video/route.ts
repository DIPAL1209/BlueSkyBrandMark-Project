import { NextResponse } from "next/server";
import { db } from "@/lib/firebaseAdmin";

// Simple shared-password protection — theek hai chhote use-case ke liye
// (sirf client ko video link update karna hai). Enterprise-grade login
// nahi hai, isliye password kisi aur ko mat batana.
export async function POST(req: Request) {
  try {
    const { password, videoId } = await req.json();

    if (password !== process.env.ADMIN_PASSWORD) {
      return NextResponse.json(
        { success: false, error: "Galat password" },
        { status: 401 }
      );
    }

    if (!videoId || !videoId.trim()) {
      return NextResponse.json(
        { success: false, error: "Video ID/link daalna zaroori hai" },
        { status: 400 }
      );
    }

    // Poora YouTube URL diya ho ya sirf ID, dono handle kar lete hain.
    const idMatch = videoId.match(
      /(?:youtu\.be\/|v=|embed\/)([a-zA-Z0-9_-]{11})/
    );
    const cleanId = idMatch ? idMatch[1] : videoId.trim();

    await db.collection("config").doc("video").set({
      youtubeId: cleanId,
      updatedAt: new Date().toISOString(),
    });

    return NextResponse.json({ success: true, videoId: cleanId });
  } catch (err) {
    console.error("update-video error:", err);
    return NextResponse.json(
      { success: false, error: "Kuch galat ho gaya" },
      { status: 500 }
    );
  }
}
