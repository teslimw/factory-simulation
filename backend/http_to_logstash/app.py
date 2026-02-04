import paho.mqtt.client as mqtt
import requests
import json
import os
from flask import Flask

app = Flask(__name__)

MQTT_BROKER = os.getenv('MQTT_BROKER', 'mqtt_broker_backend')
MQTT_PORT = int(os.getenv('MQTT_PORT', 1883))
MQTT_TOPIC = os.getenv('MQTT_TOPIC', 'factory/data')
LOGSTASH_URL = os.getenv('LOGSTASH_URL', 'http://logstash:8080')

def on_connect(client, userdata, flags, rc):
    print(f"Connected to MQTT Broker: {MQTT_BROKER}")
    client.subscribe(MQTT_TOPIC)
    print(f"Subscribed to topic: {MQTT_TOPIC}")

def on_message(client, userdata, msg):
    try:
        # MQTT'den gelen veriyi al
        payload = msg.payload.decode()
        data = json.loads(payload)
        
        # HTTP POST ile Logstash'e gönder
        response = requests.post(LOGSTASH_URL, json=data)
        
        if response.status_code == 200:
            print(f"✅ Sent to Logstash: {data}")
        else:
            print(f"❌ Failed: {response.status_code}")
    except Exception as e:
        print(f"Error: {e}")

# MQTT Client başlat
mqtt_client = mqtt.Client()
mqtt_client.on_connect = on_connect
mqtt_client.on_message = on_message

@app.route('/health', methods=['GET'])
def health():
    return {"status": "healthy"}, 200

if __name__ == '__main__':
    # MQTT bağlantısını başlat
    mqtt_client.connect(MQTT_BROKER, MQTT_PORT)
    mqtt_client.loop_start()
    
    # Flask server'ı başlat
    app.run(host='0.0.0.0', port=5001)