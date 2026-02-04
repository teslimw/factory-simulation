const mqtt = require("mqtt");
const { Server } = require("socket.io");
const { calculateAnalytics } = require("./analytics");

// ==========================
// 1️⃣ Socket.IO server
// ==========================
const io = new Server(4000, { cors: { origin: "*" } });

io.on("connection", (socket) => {
  console.log("✅ Frontend bağlandı:", socket.id);
});

// ==========================
// 2️⃣ MQTT client
// ==========================
const client = mqtt.connect("mqtt://mqtt_broker_backend:1883");

// 🔹 Yeni eklenen global array
const defects = [];

// 🔹 Maksimum veri sayısı
const MAX_DEFECTS = 200;

client.on("connect", () => {
  console.log("✅ MQTT bağlantısı başarılı");
  client.subscribe("factory/data", (err) => {
    if (!err) {
      console.log("✅ factory/data topic'ine subscribe olundu\n");
      console.log("⏳ Veriler bekleniyor...\n");
    } else {
      console.error("❌ Subscribe hatası:", err.message);
    }
  });
});

client.on("error", (err) => {
  console.error("❌ MQTT Hatası:", err.message);
});

// ==========================
// 3️⃣ Mesaj geldiğinde
// ==========================
client.on("message", (topic, message) => {
  try {
    const data = JSON.parse(message.toString());

    if (typeof data.repair_cost === "string") {
      data.repair_cost = parseFloat(data.repair_cost);
    }

    // 🔹 Yeni veriyi ekle
    defects.push(data);

    // 🔹 Eğer MAX_DEFECTS'i geçtiyse en eski veriyi sil
    if (defects.length > MAX_DEFECTS) {
      defects.shift();
    }

    const analyticsResult = calculateAnalytics(defects);

    console.log("━".repeat(70));
    console.log(
      `📦 Yeni Defect Geldi! (Toplam: ${analyticsResult.defectCount})`
    );
    console.log("━".repeat(70));
    console.log(`🆔 Defect ID       : ${data.defect_id}`);
    console.log(`📦 Product ID      : ${data.product_id}`);
    console.log(`🔧 Defect Type     : ${data.defect_type}`);
    console.log(`📍 Location        : ${data.defect_location}`);
    console.log(`⚠️  Severity        : ${data.severity}`);
    console.log(`💰 Repair Cost     : $${data.repair_cost.toFixed(2)}`);
    console.log("");

    console.log("📊 GÜNCEL ANALİTİKLER:");
    console.log("─".repeat(70));
    console.log(`   📈 Toplam Defect      : ${analyticsResult.defectCount}`);
    console.log(
      `   💵 Toplam Maliyet     : $${analyticsResult.totalRepairCost.toFixed(
        2
      )}`
    );
    console.log(
      `   💸 Ortalama Maliyet   : $${analyticsResult.averageRepairCost.toFixed(
        2
      )}`
    );
    console.log("");

    console.log("🔧 DEFECT TÜRLERİ:");
    Object.entries(analyticsResult.defectTypeDistribution).forEach(
      ([type, count]) => {
        const percentage = (
          (count / analyticsResult.defectCount) *
          100
        ).toFixed(1);
        console.log(`   • ${type.padEnd(20)} : ${count} adet (${percentage}%)`);
      }
    );
    console.log("");

    console.log("⚠️  SEVERITY DAĞILIMI:");
    Object.entries(analyticsResult.severityDistribution).forEach(
      ([severity, count]) => {
        const percentage = (
          (count / analyticsResult.defectCount) *
          100
        ).toFixed(1);
        console.log(
          `   • ${severity.padEnd(20)} : ${count} adet (${percentage}%)`
        );
      }
    );
    console.log("━".repeat(70));
    console.log("");

    // 🔹 Frontend’e Gönderilecek Veri
    const frontendAnalytics = {
      defectTypeDistribution: analyticsResult.defectTypeDistribution,
      severityDistribution: analyticsResult.severityDistribution,
      totalDefects: analyticsResult.defectCount,
      totalRepairCost: analyticsResult.totalRepairCost,
      averageRepairCost: analyticsResult.averageRepairCost,
      avgRepairCostByType: analyticsResult.avgRepairCostByType,
      defectLocationDistribution: analyticsResult.defectLocationDistribution,
      avgRepairCostBySeverity: analyticsResult.avgRepairCostBySeverity,
    };

    io.emit("analytics_update", frontendAnalytics);
  } catch (err) {
    console.error("❌ HATA:", err.message);
    console.error("❌ Mesaj:", message.toString());
  }
});

console.log("🚀 Service Analytics başlatıldı...");
console.log("🌐 Socket.IO: http://localhost:4000");
console.log("📡 MQTT Topic: factory/data\n");
