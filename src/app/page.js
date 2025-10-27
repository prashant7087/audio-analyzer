const handleSendOtp = async () => {
  if (!phoneNumber) {
    setError("Please enter a phone number");
    return;
  }

  try {
    const res = await fetch("/api/send-otp", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ phone: phoneNumber }), // ✅ match backend
    });

    const data = await res.json();

    if (!res.ok) throw new Error(data.error || "Failed to send OTP");

    console.log(data);
    setError("");
    alert("OTP sent successfully!");
  } catch (error) {
    console.error(error);
    setError(error.message);
  }
};

  
  const response = await fetch("/api/send-otp", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ phone }),  // <-- this is the important fix
  });

  const data = await response.json();

  if (response.ok) {
    console.log("OTP sent successfully:", data);
    // show success UI
  } else {
    console.error("Error sending OTP:", data);
    // show error UI
  }
