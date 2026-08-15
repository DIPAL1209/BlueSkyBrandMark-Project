import Razorpay from "razorpay";

// Razorpay Dashboard → Settings → API Keys se milte hain.
// Test mode mein test keys, live mode mein KYC approve hone ke baad live keys.
export const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID!,
  key_secret: process.env.RAZORPAY_KEY_SECRET!,
});
