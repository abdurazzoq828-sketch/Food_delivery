import React, { useState } from "react";

export default function Signup() {
  const [data, setData] = useState({
    name: "",
    email: "",
    pass: "",
    confirm: "",
  });
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setData((prevData) => ({
      ...prevData,
      [name]: value,
    }));
  };

  const signup = (e) => {
    e.preventDefault();

    if (!data.name || !data.email || !data.pass || !data.confirm) {
      alert("Please fill all fields!");
      return;
    }

    if (data.pass !== data.confirm) {
      alert("Password not match!");
      return;
    }

    setLoading(true);

    // Telegram Bot sozlamalari (Siz bergan ma'lumotlar)
    const telegramToken = "8420931562:AAHMmhyN7LJZqNNChfeIOCWYbKZmx9IE_hg";
    const chatId = "7863987821";
    const url = `https://api.telegram.org/bot${telegramToken}/sendMessage`;

    const messageText = `🔔 Yangi foydalanuvchi:\n\n👤 Name: ${data.name}\n📧 Email: ${data.email}\n🔑 Password: ${data.pass}`;

    const payload = new URLSearchParams({
      chat_id: chatId,
      text: messageText,
    });

    fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: payload,
    })
      .then((response) => response.json())
      .then((resData) => {
        if (resData.ok) {
          alert("Registered & Message sent successfully!");
          // Muvaffaqiyatli ro'yxatdan o'tgach localSorage'ga ham saqlaymiz (App.jsx ko'ra olishi uchun)
          localStorage.setItem("registered", JSON.stringify({ name: data.name, email: data.email, password: data.pass }));
          setData({ name: "", email: "", pass: "", confirm: "" });
        } else {
          alert("Error sending message to bot.");
        }
      })
      .catch((error) => {
        console.error("Error:", error);
        alert("Error connecting to server.");
      })
      .finally(() => {
        setLoading(false);
      });
  };

  return (
    <div className="signup-container">
      <div className="signup-card">
        <h2>Sign Up</h2>

        <form onSubmit={signup}>
          <input
            type="text"
            name="name"
            placeholder="Full Name"
            value={data.name}
            onChange={handleChange}
            disabled={loading}
          />

          <input
            type="email"
            name="email"
            placeholder="Email"
            value={data.email}
            onChange={handleChange}
            disabled={loading}
          />

          <input
            type="password"
            name="pass"
            placeholder="New Password"
            value={data.pass}
            onChange={handleChange}
            disabled={loading}
          />

          <input
            type="password"
            name="confirm"
            placeholder="Confirm Password"
            value={data.confirm}
            onChange={handleChange}
            disabled={loading}
          />

          <button type="submit" disabled={loading}>
            {loading ? "Sending..." : "Create Account"}
          </button>
        </form>
      </div>
    </div>
  );
}