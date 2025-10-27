export default async function handler(req, res) {
  if (req.method !== 'POST')
    return res.status(405).json({ error: 'Method not allowed' });

  const { phoneNumber, otp } = req.body;
  if (!phoneNumber || !otp)
    return res.status(400).json({ error: 'Phone number and OTP are required' });

  try {
    // Fetch OTP from Upstash KV
    const response = await fetch(`${process.env.KV_REST_API_URL}/get/otp:${phoneNumber}`, {
      headers: {
        Authorization: `Bearer ${process.env.KV_REST_API_TOKEN}`,
      },
    });

    const data = await response.json();
    const storedOtp = data.result;

    if (!storedOtp)
      return res.status(400).json({ error: 'OTP has expired or phone number is incorrect.' });

    if (storedOtp !== otp)
      return res.status(400).json({ error: 'Invalid OTP' });

    // Delete OTP after successful verification
    await fetch(`${process.env.KV_REST_API_URL}/del/otp:${phoneNumber}`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${process.env.KV_REST_API_TOKEN}`,
      },
    });

    return res.status(200).json({ message: 'OTP verified successfully' });
  } catch (error) {
    console.error('Error verifying OTP:', error);
    return res.status(500).json({ error: 'Failed to verify OTP. Please try again.' });
  }
}
