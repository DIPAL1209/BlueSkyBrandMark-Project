// import { NextResponse } from "next/server";
// import { db } from "@/lib/firebaseAdmin";

// export async function POST(req: Request) {
//   try {
//     const { password, title, date } = await req.json();

//     if (password !== process.env.ADMIN_PASSWORD) {
//       return NextResponse.json({ success: false, error: "Galat password" }, { status: 401 });
//     }
//     if (!title?.trim()) {
//       return NextResponse.json({ success: false, error: "Seminar ka title daalo" }, { status: 400 });
//     }

//     const sessionRef = await db.collection("sessions").add({
//       title: title.trim(),
//       date: date || null,
//       youtubeId: null,
//       createdAt: new Date().toISOString(),
//     });

//     await db.collection("config").doc("activeSession").set({
//       sessionId: sessionRef.id,
//       title: title.trim(),
//     });

//     return NextResponse.json({ success: true, sessionId: sessionRef.id });
//   } catch (err) {
//     console.error("create-session error:", err);
//     return NextResponse.json({ success: false, error: "Kuch galat ho gaya" }, { status: 500 });
//   }
// }


import { NextResponse } from "next/server";
import { db } from "@/lib/firebaseAdmin";

export async function POST(req: Request) {
  try {
    const { password, title, date } = await req.json();

    if (password !== process.env.ADMIN_PASSWORD) {
      return NextResponse.json({ success: false, error: "Wrong password" }, { status: 401 });
    }
    if (!title?.trim()) {
      return NextResponse.json({ success: false, error: "Give title of the seminar" }, { status: 400 });
    }

    const sessionRef = await db.collection("sessions").add({
      title: title.trim(),
      date: date || null,
      videos: [],
      createdAt: new Date().toISOString(),
    });

    await db.collection("config").doc("activeSession").set({
      sessionId: sessionRef.id,
      title: title.trim(),
    });

    return NextResponse.json({ success: true, sessionId: sessionRef.id });
  } catch (err) {
    console.error("create-session error:", err);
    return NextResponse.json({ success: false, error: "Something went wrong" }, { status: 500 });
  }
}