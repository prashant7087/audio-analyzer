import { NextResponse } from "next/server";
import twilio from "twilio";
import { Redis } from "@upstash/redis";

// --- Initialize Redis ---
const redis = new Redis({
  url: process.env.UPSTASH_REDIS_REST_URL,
  token: process.env.UPSTASH_REDIS_REST_TOKEN,
});

// --- API Route (POST /api/send-otp) ---
export async function POST(request) {
  try {
    const { phone } = await request.json();

    if (!phone) {
      return NextResponse.json({ error: "Phone number is required" }, { status: 400 });
    }

    console.log("📞 Sending OTP to:", phone);

    // --- Generate OTP ---
    const otp = Math.floor(100000 + Math.random() * 900000);

    // --- Initialize Twilio client ---
    const client = twilio(
      process.env.TWILIO_ACCOUNT_SID,
      process.env.TWILIO_AUTH_TOKEN
    );

    // --- Send OTP via SMS ---
    const message = await client.messages.create({
      body: `Your verification code is ${otp}`,
      from: process.env.TWILIO_PHONE_NUMBER,
      to: `+91${phone}`, // adjust this if you support other country codes
    });

    console.log("✅ OTP sent successfully via Twilio. SID:", message.sid);

    // --- Store OTP in Redis for 5 minutes (300s) ---
    await redis.set(phone, otp, { ex: 300 });

    console.log("💾 OTP stored in Redis for", phone);

    return NextResponse.json({ success: true, message: "OTP sent successfully" });
  } catch (error) {
    console.error("❌ Error sending OTP:", error);
    return NextResponse.json(
      {
        error: "Failed to send OTP",
        details: error.message || "Unknown error",
      },
      { status: 500 }
    );
  }
}

// --- Handle unsupported methods ---
export async function GET() {
  return NextResponse.json(
    { error: "Method Not Allowed" },
    { status: 405 }
  );
}
