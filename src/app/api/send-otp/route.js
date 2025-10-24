import { NextResponse } from 'next/server';
import twilio from 'twilio';
import { saveOTP } from '@/lib/otpStore';

const client = twilio(
  process.env.TWILIO_ACCOUNT_SID,
  process.env.TWILIO_AUTH_TOKEN
);

export async function POST(request) {
  try {
    const { phoneNumber } = await request.json();

    if (!phoneNumber) {
      return NextResponse.json(
        { error: 'Phone number is required' },
        { status: 400 }
      );
    }

    // Generate 6-digit OTP
    const otp = Math.floor(100000 + Math.random() * 900000).toString();

    // Send SMS via Twilio
    await client.messages.create({
      body: `Your Audio Analyzer login code is: ${otp}`,
      from: process.env.TWILIO_PHONE_NUMBER,
      to: phoneNumber
    });

    // Save OTP with 5-minute expiry
    saveOTP(phoneNumber, otp);

    console.log(`Sent OTP ${otp} to ${phoneNumber}`);

    return NextResponse.json({
      success: true,
      message: 'OTP sent successfully.'
    });
  } catch (error) {
    console.error('❌ Error sending OTP:', error);
    return NextResponse.json(
      { error: 'Failed to send OTP. Please try again.' },
      { status: 500 }
    );
  }
}