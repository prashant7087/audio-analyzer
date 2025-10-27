const handleSendOtp = async () => {
  // your phone input state is something like: const [phone, setPhone] = useState("")
  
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
};
