// import { NextResponse } from "next/server";
// import { db } from "@/lib/firebaseAdmin";

// export async function POST(req: Request) {
//   try {
//     const { password, sessionId, videoId } = await req.json();

//     if (password !== process.env.ADMIN_PASSWORD) {
//       return NextResponse.json({ success: false, error: "Galat password" }, { status: 401 });
//     }
//     if (!sessionId || !videoId?.trim()) {
//       return NextResponse.json({ success: false, error: "Seminar aur video link dono chahiye" }, { status: 400 });
//     }

//     const idMatch = videoId.match(/(?:youtu\.be\/|v=|embed\/)([a-zA-Z0-9_-]{11})/);
//     const cleanId = idMatch ? idMatch[1] : videoId.trim();

//     await db.collection("sessions").doc(sessionId).update({
//       youtubeId: cleanId,
//       videoUpdatedAt: new Date().toISOString(),
//     });

//     return NextResponse.json({ success: true, videoId: cleanId });
//   } catch (err) {
//     console.error("update-video error:", err);
//     return NextResponse.json({ success: false, error: "Kuch galat ho gaya" }, { status: 500 });
//   }
// }



import { NextResponse } from "next/server";
import { db } from "@/lib/firebaseAdmin";
import { randomUUID } from "crypto";

export async function POST(req: Request) {
  try {
    const { password, sessionId, videoId, videoTitle } = await req.json();

    if (password !== process.env.ADMIN_PASSWORD) {
      return NextResponse.json({ success: false, error: "Galat password" }, { status: 401 });
    }
    if (!sessionId || !videoId?.trim()) {
      return NextResponse.json({ success: false, error: "Seminar aur video link dono chahiye" }, { status: 400 });
    }

    // Ab normal videos, youtu.be, embed, AUR Shorts links (shorts/) sab handle hote hain
    const idMatch = videoId.match(/(?:youtu\.be\/|v=|embed\/|shorts\/)([a-zA-Z0-9_-]{11})/);
    const cleanId = idMatch ? idMatch[1] : videoId.trim();

    const sessionRef = db.collection("sessions").doc(sessionId);
    const sessionDoc = await sessionRef.get();
    if (!sessionDoc.exists) {
      return NextResponse.json({ success: false, error: "Session nahi mila" }, { status: 400 });
    }

    const existingVideos = sessionDoc.data()?.videos || [];
    const newVideo = {
      id: randomUUID(),
      title: videoTitle?.trim() || `Video ${existingVideos.length + 1}`,
      youtubeId: cleanId,
      uploadedAt: new Date().toISOString(),
    };

    await sessionRef.update({ videos: [...existingVideos, newVideo] });

    return NextResponse.json({ success: true, video: newVideo });
  } catch (err) {
    console.error("update-video error:", err);
    return NextResponse.json({ success: false, error: "Kuch galat ho gaya" }, { status: 500 });
  }
}