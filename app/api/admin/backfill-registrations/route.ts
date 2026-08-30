import { NextResponse } from "next/server";
import { db } from "@/lib/firebaseAdmin";

export async function POST(req: Request) {
  try {
    const { password, sessionId } = await req.json();

    if (password !== process.env.ADMIN_PASSWORD) {
      return NextResponse.json({ success: false, error: "Wrong password" }, { status: 401 });
    }
    if (!sessionId) {
      return NextResponse.json({ success: false, error: "Select Session" }, { status: 400 });
    }

    const sessionDoc = await db.collection("sessions").doc(sessionId).get();
    if (!sessionDoc.exists) {
      return NextResponse.json({ success: false, error: "Session NOT FOUND" }, { status: 400 });
    }
    const sessionTitle = sessionDoc.data()?.title || null;

    // All session IDs that currently exist — used to tell a genuinely
    // assigned registration apart from one still pointing at a session
    // that has since been deleted.
    const allSessionsSnap = await db.collection("sessions").get();
    const validSessionIds = new Set(allSessionsSnap.docs.map((d) => d.id));

    const snapshot = await db.collection("registrations").where("status", "==", "success").get();

    const batch = db.batch();
    let count = 0;

    snapshot.docs.forEach((doc) => {
      const data = doc.data();
      const hasNoSession = !data.sessionId;
      const pointsToDeletedSession = data.sessionId && !validSessionIds.has(data.sessionId);

      if (hasNoSession || pointsToDeletedSession) {
        batch.update(doc.ref, { sessionId, sessionTitle });
        count++;
      }
    });

    if (count > 0) await batch.commit();

    return NextResponse.json({ success: true, updated: count });
  } catch (err) {
    console.error("backfill-registrations error:", err);
    return NextResponse.json({ success: false, error: "Something went wrong" }, { status: 500 });
  }
}