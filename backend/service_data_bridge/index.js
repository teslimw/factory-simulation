const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const mqtt = require("mqtt");
const { addRawData } = require("./rawDataService");

const app = express();
const server = http.createServer(app);

// ✅ Socket.IO doğru şekilde
const io = new Server(server, {
  cors: { origin: "*" },
});

// ✅ Socket server SADECE 1 KEZ başlar
server.listen(4002, () => {
  console.log("🚀 Data Bridge Socket Server 4002 portunda");
});

io.on("connection", (socket) => {
  console.log("🟢 UI (RAW DATA) bağlandı:", socket.id);
});

const MQTT_BROKER = process.env.MQTT_BROKER || "mqtt";
const MQTT_PORT = process.env.MQTT_PORT || 1883;
const MQTT_TOPIC = process.env.MQTT_TOPIC || "#";

const client = mqtt.connect(`mqtt://${MQTT_BROKER}:${MQTT_PORT}`);

client.on("connect", () => {
  console.log("✅ Data Bridge MQTT’ye bağlandı");
  console.log("📡 SUBSCRIBE:", MQTT_TOPIC);

  client.subscribe(MQTT_TOPIC);
});

client.on("message", (topic, message) => {
  console.log("🔥 MESSAGE EVENT GELDİ");
  console.log("🔥 TOPIC:", topic);

  try {
    const payload = JSON.parse(message.toString());

    // ✅ HAM VERİ BUFFER
    const last15RawData = addRawData(payload);

    // ✅ UI'a gönder
    io.emit("raw_data_update", last15RawData);

    console.log("🔥 BUFFER LENGTH:", last15RawData.length);
    console.table(last15RawData);
  } catch (err) {
    console.error("❌ JSON parse hatası:", err);
    console.log("RAW MESSAGE:", message.toString());
  }

  console.log("------------------------------------------------");
});

client.on("error", (err) => {
  console.error("❌ MQTT Error:", err);
});
