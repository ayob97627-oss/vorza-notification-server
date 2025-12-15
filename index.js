const express = require("express");
const admin = require("firebase-admin");
const bodyParser = require("body-parser");

const app = express();
app.use(bodyParser.json());

// 🔐 Service Account from ENV
const serviceAccount = JSON.parse(
  process.env.FIREBASE_SERVICE_ACCOUNT
);

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
});

// 🔔 Send Notification
app.post("/send", async (req, res) => {
  const {
    token,
    title,
    body,
    peerId,
    peerName,
    peerPhoto,
    chatId,
  } = req.body;

  if (!token || !title || !body) {
    return res.status(400).json({ error: "Missing fields" });
  }

  try {
    const message = {
      token,
      notification: { title, body },
      android: {
        priority: "high",
        notification: {
          channelId: "chat_messages",
          sound: "default",
        },
      },
      data: {
        peerId: peerId ?? "",
        peerName: peerName ?? "",
        peerPhoto: peerPhoto ?? "",
        chatId: chatId ?? "",
      },
    };

    const response = await admin.messaging().send(message);
    res.json({ success: true, response });
  } catch (e) {
    console.error("❌ Push error:", e);
    res.status(500).json({ error: e.message });
  }
});

// 🔍 Health check
app.get("/", (_, res) => {
  res.send("Vorza Notification Server Running 🚀");
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log("🚀 Server running on port", PORT);
});
