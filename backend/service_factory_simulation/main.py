import pandas as pd
import time
import json
import logging
import paho.mqtt.client as mqtt
import os
import sys

logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(levelname)s - %(message)s')

class FactoryStreamer:
    def __init__(self):
        self.broker = os.getenv("MQTT_BROKER", "localhost")
        self.port = int(os.getenv("MQTT_PORT", 1883))
        self.topic = os.getenv("MQTT_TOPIC", "factory/data")
        self.csv_path = os.getenv("CSV_PATH", "./data/mydata.csv")
        self.interval = float(os.getenv("PUBLISH_INTERVAL", 1.0))
        
        # Paho MQTT v2 istemcisi
        self.client = mqtt.Client(mqtt.CallbackAPIVersion.VERSION2)
        
        # Otomatik yeniden bağlanma ayarları
        self.client.on_connect = self.on_connect
        self.client.on_disconnect = self.on_disconnect

    def on_connect(self, client, userdata, flags, rc, properties=None):
        if rc == 0:
            logging.info("✅ Broker'a başarıyla bağlandı.")
        else:
            logging.error(f"❌ Bağlantı hatası! Kod: {rc}")

    def on_disconnect(self, client, userdata, disconnect_flags, rc, properties=None):
        logging.warning(f"⚠️ Bağlantı kesildi! Kod: {rc}. Yeniden bağlanmaya çalışılıyor...")

    def run(self):
        # 1. Veriyi hazırla
        try:
            df = pd.read_csv(self.csv_path).fillna(0)
            data_list = df.to_dict(orient='records')
        except Exception as e:
            logging.error(f"CSV okuma hatası: {e}")
            return

        # 2. Bağlan ve Döngüyü Başlat (EN ÖNEMLİ KISIM)
        try:
            self.client.connect(self.broker, self.port, keepalive=60)
            self.client.loop_start()  # Arka planda ağ trafiğini yönetir
        except Exception as e:
            logging.error(f"Broker'a ulaşılamıyor: {e}")
            return

        # 3. Yayın Döngüsü
        while True:
            for row in data_list:
                try:
                    payload = json.dumps(row)
                    
                    # publish sonucunu al
                    result = self.client.publish(self.topic, payload, qos=0)
                    
                    # Eğer bağlantı o an kopuksa rc != 0 olur
                    if result.rc != mqtt.MQTT_ERR_SUCCESS:
                        logging.error(f"❌ Mesaj kuyruğa alınamadı! Hata kodu: {result.rc}")
                    else:
                        logging.info(f"📤 Gönderildii (Sıradaki: {row.get('defect_id')})")
                    
                    time.sleep(self.interval)
                except Exception as e:
                    print("Hata veri gitmiyo : ",e)
            
            logging.info("🔄 CSV bitti, başa dönüyor...")

if __name__ == "__main__":
    streamer = FactoryStreamer()
    streamer.run()