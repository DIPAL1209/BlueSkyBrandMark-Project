import { NextResponse } from "next/server";
import { razorpay } from "@/lib/razorpay";

// Amount hamesha backend pe fixed rehta hai — frontend se kabhi amount
// accept mat karna, warna koi bhi apne aap se amount badal sakta hai.
const SEMINAR_PRICE_INR = 499;

export async function POST() {
  try {
    const order = await razorpay.orders.create({
      amount: SEMINAR_PRICE_INR * 100, // Razorpay paise mein amount leta hai
      currency: "INR",
      receipt: `receipt_${Date.now()}`,
    });

    return NextResponse.json({
      orderId: order.id,
      amount: order.amount,
      keyId: process.env.RAZORPAY_KEY_ID,
    });
  } catch (err) {
    console.error("create-order error:", err);
    return NextResponse.json(
      { error: "Order create nahi ho paya, dubara try karo" },
      { status: 500 }
    );
  }
}
