// In-memory OTP storage (use Redis in production)
const otpStore = {};

export const saveOTP = (phoneNumber, otp) => {
  otpStore[phoneNumber] = {
    otp,
    expires: Date.now() + 300000 // 5 minutes
  };
};

export const getOTP = (phoneNumber) => {
  return otpStore[phoneNumber];
};

export const deleteOTP = (phoneNumber) => {
  delete otpStore[phoneNumber];
};