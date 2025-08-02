import React, { useState, useEffect, useRef } from "react";
import {
  View,
  Text,
  TextInput,
  Switch,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
} from "react-native";
import dgram from "react-native-udp";
import { Buffer } from "buffer";

const REMOTE_HOST = "esptest.local";
const REMOTE_PORT = 8888;
const LISTEN_PORT = 12345;

const Dashboard = () => {
  const [isConnected, setIsConnected] = useState(false);
  const [wheelDiameter, setWheelDiameter] = useState("0");
  const [distanceCovered, setDistanceCovered] = useState(0);
  const [rotationalSpeed, setRotationalSpeed] = useState(0);
  const [speed, setSpeed] = useState(0);
  const [dimensions] = useState(Dimensions.get("window"));
  const socketRef = useRef(null);
  const lastTimestampRef = useRef(null);

  const isMobile = dimensions.width < 768;

  useEffect(() => {
    const s = dgram.createSocket("udp4");
    socketRef.current = s;

    s.on("error", (err) => {
      console.error("Socket error:", err);
    });

    s.bind(LISTEN_PORT, () => {
      console.log(`UDP socket bound on port ${LISTEN_PORT}`);
    });

    s.on("message", (msg, rinfo) => {
      try {
        const data = new Uint8Array(msg);
        console.log(`Received ${data.length} bytes from ${rinfo.address}:`, data);

        if (data.length >= 2) {
          const command = data[0];
          const value = data[1];

          setRotationalSpeed(value);

          const diameterInMeters = parseFloat(wheelDiameter) * 0.0254;
          let currentSpeed = 0;
          if (diameterInMeters > 0) {
            const circumference = diameterInMeters * Math.PI;
            const mPerMinute = value * circumference;
            const mPerHour = mPerMinute * 60;
            const kmPerHour = mPerHour / 1000;
            currentSpeed = Number(kmPerHour.toFixed(1));
            setSpeed(currentSpeed);
          } else {
            setSpeed(0);
          }

          const now = Date.now();
          if (lastTimestampRef.current) {
            const deltaSec = (now - lastTimestampRef.current) / 1000;
            const speedMps = currentSpeed / 3.6;
            const deltaDist = speedMps * deltaSec;
            setDistanceCovered(prev => Number((prev + deltaDist).toFixed(2)));
          }
          lastTimestampRef.current = now;
        }
      } catch (error) {
        console.error("Message processing error:", error);
      }
    });

    return () => {
      s.close();
      console.log("Socket closed");
    };
  }, [wheelDiameter]);

  const sendCommand = (command, value) => {
    const socket = socketRef.current;
    if (!socket) {
      console.warn("Socket not initialized");
      return;
    }
    const msg = Buffer.from([command, value]);
    socket.send(msg, 0, msg.length, REMOTE_PORT, REMOTE_HOST, (err) => {
      if (err) console.error("UDP send error:", err);
      else console.log("UDP message sent:", msg);
    });
  };

  const handleSetWheelDiameter = () => {
    const val = parseInt(wheelDiameter, 10) || 0;
    console.log("Wheel Diameter Set:", val);
    sendCommand(0xC6, val);
    setDistanceCovered(0);
    lastTimestampRef.current = null;
  };

  return (
    <View style={styles.outerContainer}>
      <View style={styles.mainContainer}>
        {/* Left Section - Stats */}
        <View style={[styles.statsContainer, isMobile && styles.statsContainerMobile]}>
          <View style={styles.infoBox}>
            <Text style={styles.label}>Distance Covered</Text>
            <Text style={styles.value}>{distanceCovered} m</Text>
          </View>
          <View style={styles.infoBox}>
            <Text style={styles.label}>RPM</Text>
            <Text style={styles.value}>{rotationalSpeed} rpm</Text>
          </View>
        </View>

        {/* Center Speed Indicator */}
        <View style={styles.speedContainer}>
          <View style={styles.speedCircle}>
            <Text style={styles.speedValue}>{speed}</Text>
            <Text style={styles.speedUnit}>km/h</Text>
          </View>
        </View>

        {/* Right Section - Controls */}
        <View style={[styles.controlBox, isMobile && styles.controlBoxMobile]}>
          <View style={styles.controlRow}>
            <Text style={styles.label}>Connect</Text>
            <Switch
              value={isConnected}
              onValueChange={(value) => {
                setIsConnected(value);
                sendCommand(0xC5, value ? 1 : 0);
              }}
            />
          </View>
          <Text style={styles.label}>Wheel Diameter (inches)</Text>
          <TextInput
            style={styles.input}
            keyboardType="numeric"
            value={wheelDiameter}
            onChangeText={setWheelDiameter}
          />
          <TouchableOpacity style={styles.setButton} onPress={handleSetWheelDiameter}>
            <Text style={styles.setButtonText}>Set</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  outerContainer: {
    flex: 1,
    backgroundColor: "#3E1D7A",
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  mainContainer: {
    width: "100%",
    maxWidth: 1000,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    flexWrap: "wrap",
  },
  statsContainer: {
    flex: 1,
    minWidth: 200,
    marginRight: 15,
  },
  statsContainerMobile: {
    flexDirection: "row",
    marginRight: 0,
    marginBottom: 20,
    width: "100%",
  },
  infoBox: {
    backgroundColor: "#5A2BAF",
    borderRadius: 20,
    padding: 20,
    marginBottom: 15,
    minWidth: 150,
  },
  label: {
    color: "#FFF",
    fontSize: 16,
    fontWeight: "600",
    marginBottom: 5,
  },
  value: {
    color: "#FFF",
    fontSize: 18,
    fontWeight: "bold",
  },
  speedContainer: {
    marginHorizontal: 15,
  },
  speedCircle: {
    width: 150,
    height: 150,
    borderRadius: 75,
    backgroundColor: "#5A2BAF",
    borderWidth: 4,
    borderColor: "#FFC72C",
    justifyContent: "center",
    alignItems: "center",
  },
  speedValue: {
    color: "#FFF",
    fontSize: 40,
    fontWeight: "bold",
  },
  speedUnit: {
    color: "#FFF",
    fontSize: 16,
  },
  controlBox: {
    flex: 1,
    minWidth: 200,
    backgroundColor: "#5A2BAF",
    borderRadius: 20,
    padding: 20,
    marginLeft: 15,
  },
  controlBoxMobile: {
    marginLeft: 0,
    width: "100%",
  },
  controlRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
  },
  input: {
    backgroundColor: "#3E1D7A",
    borderRadius: 10,
    padding: 10,
    color: "#FFF",
    marginBottom: 15,
  },
  setButton: {
    backgroundColor: "#FF5A87",
    borderRadius: 15,
    paddingVertical: 12,
    alignItems: "center",
  },
  setButtonText: {
    color: "#FFF",
    fontSize: 18,
    fontWeight: "bold",
  },
});

export default Dashboard;
