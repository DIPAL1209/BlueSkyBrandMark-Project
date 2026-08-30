// // import { NextResponse } from "next/server";
// // import { db } from "@/lib/firebaseAdmin";

// // export async function POST(req: Request) {
// //   try {
// //     const { email } = await req.json();
// //     const normalizedEmail = email?.trim().toLowerCase();

// //     if (!normalizedEmail) {
// //       return NextResponse.json({ access: false }, { status: 400 });
// //     }

// //     const snapshot = await db
// //       .collection("registrations")
// //       .where("email", "==", normalizedEmail)
// //       .where("status", "==", "success")
// //       .limit(1)
// //       .get();

// //     if (snapshot.empty) {
// //       return NextResponse.json({ access: false });
// //     }

// //     return NextResponse.json({
// //       access: true,
// //       videoId: process.env.SEMINAR_VIDEO_ID || null,
// //     });
// //   } catch (err) {
// //     console.error("check-access error:", err);
// //     return NextResponse.json({ access: false }, { status: 500 });
// //   }
// // }



// import { NextResponse } from "next/server";
// import { db } from "@/lib/firebaseAdmin";

// const EXPIRY_DAYS = 30;

// export async function POST(req: Request) {
//   try {
//     const { email } = await req.json();
//     const normalizedEmail = email?.trim().toLowerCase();

//     if (!normalizedEmail) {
//       return NextResponse.json({ access: false }, { status: 400 });
//     }

//     const snapshot = await db
//       .collection("registrations")
//       .where("email", "==", normalizedEmail)
//       .where("status", "==", "success")
//       .get();

//     if (snapshot.empty) {
//       return NextResponse.json({ access: false });
//     }

//     const sessionIds = [
//       ...new Set(snapshot.docs.map((doc) => doc.data().sessionId).filter(Boolean)),
//     ];

//     const now = Date.now();

//     const sessions = await Promise.all(
//       sessionIds.map(async (id) => {
//         const doc = await db.collection("sessions").doc(id as string).get();
//         if (!doc.exists) return null;
//         const data = doc.data()!;

//         let expired = false;
//         if (data.videoUpdatedAt) {
//           const daysPassed = (now - new Date(data.videoUpdatedAt).getTime()) / (1000 * 60 * 60 * 24);
//           expired = daysPassed > EXPIRY_DAYS;
//         }

//         return {
//           id: doc.id,
//           title: data.title,
//           date: data.date || null,
//           youtubeId: expired ? null : data.youtubeId || null,
//           hasVideo: Boolean(data.youtubeId),
//           expired,
//           videoUpdatedAt: data.videoUpdatedAt || null,
//         };
//       })
//     );

//     const validSessions = sessions
//       .filter(Boolean)
//       .sort((a, b) => (b!.videoUpdatedAt || "").localeCompare(a!.videoUpdatedAt || ""));

//     return NextResponse.json({ access: true, sessions: validSessions });
//   } catch (err) {
//     console.error("check-access error:", err);
//     return NextResponse.json({ access: false }, { status: 500 });
//   }
// }



import { NextResponse } from "next/server";
import { db } from "@/lib/firebaseAdmin";

const EXPIRY_DAYS = 30;

export async function POST(req: Request) {
  try {
    const { email } = await req.json();
    const normalizedEmail = email?.trim().toLowerCase();
    if (!normalizedEmail) return NextResponse.json({ access: false }, { status: 400 });

    const snapshot = await db
      .collection("registrations")
      .where("email", "==", normalizedEmail)
      .where("status", "==", "success")
      .get();

    if (snapshot.empty) return NextResponse.json({ access: false });

    const sessionIds = [
      ...new Set(snapshot.docs.map((doc) => doc.data().sessionId).filter(Boolean)),
    ];
    const now = Date.now();

    const sessions = await Promise.all(
      sessionIds.map(async (id) => {
        const doc = await db.collection("sessions").doc(id as string).get();
        if (!doc.exists) return null;
        const data = doc.data()!;

        const videos = (data.videos || []).map((v: any) => {
          const daysPassed = (now - new Date(v.uploadedAt).getTime()) / (1000 * 60 * 60 * 24);
          const expired = daysPassed > EXPIRY_DAYS;
          return {
            id: v.id,
            title: v.title,
            youtubeId: expired ? null : v.youtubeId,
            expired,
          };
        });

        return { id: doc.id, title: data.title, date: data.date || null, videos };
      })
    );

    return NextResponse.json({ access: true, sessions: sessions.filter(Boolean) });
  } catch (err) {
    console.error("check-access error:", err);
    return NextResponse.json({ access: false }, { status: 500 });
  }
}