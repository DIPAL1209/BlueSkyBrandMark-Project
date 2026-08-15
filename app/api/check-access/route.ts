import { NextResponse } from "next/server";
import { db } from "@/lib/firebaseAdmin";

export async function POST(req: Request) {
  try {
    const { email } = await req.json();

    if (!email) {
      return NextResponse.json(
        { access: false, error: "Email daalna zaroori hai" },
        { status: 400 }
      );
    }

    const normalizedEmail = email.trim().toLowerCase();

    const snapshot = await db
      .collection("registrations")
      .where("email", "==", normalizedEmail)
      .where("status", "==", "success")
      .limit(1)
      .get();

    if (snapshot.empty) {
      return NextResponse.json(
        { access: false, error: "Ye email registered nahi hai" },
        { status: 403 }
      );
    }

    // Video ka link ek chhoti si config document mein rakha hai, taaki
    // seminar ke baad sirf Firebase console se ek field update karke
    // naya video daala ja sake — code change ya redeploy nahi chahiye.
    const configDoc = await db.collection("config").doc("video").get();
    const videoId = configDoc.exists ? configDoc.data()?.youtubeId : null;

    if (!videoId) {
      return NextResponse.json(
        { access: false, error: "Video abhi upload nahi hua hai" },
        { status: 404 }
      );
    }

    return NextResponse.json({ access: true, videoId });
  } catch (err) {
    console.error("check-access error:", err);
    return NextResponse.json(
      { access: false, error: "Kuch galat ho gaya, dubara try karo" },
      { status: 500 }
    );
  }
}
