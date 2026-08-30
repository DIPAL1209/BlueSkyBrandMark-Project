// import { NextResponse } from "next/server";
// import crypto from "crypto";
// import { db } from "@/lib/firebaseAdmin";

// export async function POST(req: Request) {
//   try {
//     const body = await req.json();
//     const {
//       razorpay_order_id,
//       razorpay_payment_id,
//       razorpay_signature,
//       name,
//       phone,
//       email,
//     } = body;

//     if (
//       !razorpay_order_id ||
//       !razorpay_payment_id ||
//       !razorpay_signature ||
//       !name ||
//       !phone ||
//       !email
//     ) {
//       return NextResponse.json(
//         { success: false, error: "Zaroori details missing hain" },
//         { status: 400 }
//       );
//     }

//     // Yahi woh security check hai jo confirm karta hai payment genuine hai.
//     // Frontend pe kabhi bharosa mat karna, hamesha yahan verify karo.
//     const expectedSignature = crypto
//       .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET!)
//       .update(`${razorpay_order_id}|${razorpay_payment_id}`)
//       .digest("hex");

//     if (expectedSignature !== razorpay_signature) {
//       return NextResponse.json(
//         { success: false, error: "Payment verify nahi hua" },
//         { status: 400 }
//       );
//     }

//     await db.collection("registrations").add({
//       name,
//       phone,
//       email,
//       orderId: razorpay_order_id,
//       paymentId: razorpay_payment_id,
//       amount: 499,
//       status: "success",
//       createdAt: new Date().toISOString(),
//     });

//     // Verify successful hone ke baad hi WhatsApp link return hota hai.
//     // Isse koi bina payment kiye seedha link nahi nikal sakta.
//     return NextResponse.json({
//       success: true,
//       whatsappLink: process.env.WHATSAPP_GROUP_LINK,
//     });
//   } catch (err) {
//     console.error("verify-payment error:", err);
//     return NextResponse.json(
//       { success: false, error: "Kuch galat ho gaya, dubara try karo" },
//       { status: 500 }
//     );
//   }
// }





import { NextResponse } from "next/server";
import crypto from "crypto";
import { db } from "@/lib/firebaseAdmin";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature, name, phone, email } = body;

    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature || !name || !phone || !email) {
      return NextResponse.json({ success: false, error: "Important details are missing" }, { status: 400 });
    }

    const expectedSignature = crypto
      .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET!)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest("hex");

    if (expectedSignature !== razorpay_signature) {
      return NextResponse.json({ success: false, error: "Payment not verify" }, { status: 400 });
    }

    const activeSessionDoc = await db.collection("config").doc("activeSession").get();
    const activeSession = activeSessionDoc.exists ? activeSessionDoc.data() : null;

    await db.collection("registrations").add({
      name,
      phone,
      email,
      orderId: razorpay_order_id,
      paymentId: razorpay_payment_id,
      amount: 499,
      status: "success",
      sessionId: activeSession?.sessionId || null,
      sessionTitle: activeSession?.title || null,
      createdAt: new Date().toISOString(),
    });

    return NextResponse.json({
      success: true,
      whatsappLink: process.env.WHATSAPP_GROUP_LINK,
    });
  } catch (err) {
    console.error("verify-payment error:", err);
    return NextResponse.json({ success: false, error: "Something went wrong, please try again" }, { status: 500 });
  }
}