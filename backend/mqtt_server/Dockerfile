# Resmi Mosquitto imajını kullanıyoruz
FROM eclipse-mosquitto:2.0

# Config ve veri klasörlerini container'a kopyala
COPY mosquitto.conf /mosquitto/config/mosquitto.conf
VOLUME ["/mosquitto/data", "/mosquitto/log"]

# Port 1883 ve 9001 aç (MQTT ve WebSocket için)
EXPOSE 1883 9001
