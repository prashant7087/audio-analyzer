import { NextResponse } from 'next/server';
import { getOTP, deleteOTP } from '@/lib/otpStore';

export async function POST(request) {
  try {
    const { phoneNumber, otp } = await request.json();

    const storedData = getOTP(phoneNumber);

    if (!storedData) {
      return NextResponse.json(
        { error: 'OTP has expired or phone number is incorrect.' },
        { status: 400 }
      );
    }

    if (Date.now() > storedData.expires) {
      deleteOTP(phoneNumber);
      return NextResponse.json(
        { error: 'OTP has expired.' },
        { status: 400 }
      );
    }

    if (storedData.otp === otp) {
      deleteOTP(phoneNumber);
      console.log(`Successfully verified OTP for ${phoneNumber}`);
      return NextResponse.json({
        success: true,
        message: 'Login successful.'
      });
    } else {
      return NextResponse.json(
        { error: 'Invalid OTP.' },
        { status: 400 }
      );
    }
  } catch (error) {
    console.error('❌ Error verifying OTP:', error);
    return NextResponse.json(
      { error: 'Verification failed.' },
      { status: 500 }
    );
  }
}