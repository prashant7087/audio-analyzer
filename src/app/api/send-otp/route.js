import twilio from 'twilio';

export default async function handler(req, res) {
  if (req.method !== 'POST')
    return res.status(405).json({ error: 'Method not allowed' });

  const { phoneNumber } = req.body;
  if (!phoneNumber)
    return res.status(400).json({ error: 'Phone number is required' });

  const accountSid = process.env.TWILIO_ACCOUNT_SID;
  const authToken = process.env.TWILIO_AUTH_TOKEN;
  const fromNumber = process.env.TWILIO_PHONE_NUMBER;

  const client = twilio(accountSid, authToken);

  // Generate 6-digit OTP
  const otp = Math.floor(100000 + Math.random() * 900000).toString();

  try {
    // Store OTP in Upstash KV
    await fetch(`${process.env.KV_REST_API_URL}/set/otp:${phoneNumber}/${otp}?EX=300`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${process.env.KV_REST_API_TOKEN}`,
      },
    });

    // Send OTP via Twilio
    await client.messages.create({
      body: `Your verification code is ${otp}`,
      from: fromNumber,
      to: phoneNumber,
    });

    return res.status(200).json({ message: 'OTP sent successfully' });
  } catch (error) {
    console.error('Error sending OTP:', error);
    return res.status(500).json({ error: 'Failed to send OTP. Please try again.' });
  }
}
