import React, { useState, useEffect, useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  Dimensions,
} from "react-native";
import MapView, { Marker, Circle } from "react-native-maps";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import * as Location from "expo-location";

import { DriverStackParamList } from "../navigation/DriverNavigator";
import IncomingRideModal, { RideRequest } from "../components/IncomingRideModal";

type DriverHomeNavigationProp = NativeStackNavigationProp<
  DriverStackParamList,
  "DriverHome"
>;

export default function DriverHomeScreen() {
  const navigation = useNavigation<DriverHomeNavigationProp>();
  const mapRef = useRef<MapView>(null);

  const [isOnline, setIsOnline] = useState(true);
  const [incomingRequest, setIncomingRequest] = useState<RideRequest | null>(
    null,
  );
  const [driverCoord, setDriverCoord] = useState({
    latitude: 32.2155,
    longitude: 76.3210,
  });

  // Hotspots in Kangra / Dharamshala
  const DEMAND_HOTSPOTS = [
    { id: "h1", name: "McLeod Ganj", surge: "+₹40", lat: 32.2426, lon: 76.3213 },
    { id: "h2", name: "Gaggal Airport", surge: "+₹80", lat: 32.1652, lon: 76.2634 },
    { id: "h3", name: "Kotwali Bus Stand", surge: "+₹25", lat: 32.2173, lon: 76.3235 },
  ];

  // Fetch driver live GPS on mount
  useEffect(() => {
    (async () => {
      try {
        const { status } = await Location.requestForegroundPermissionsAsync();
        if (status === "granted") {
          const pos = await Location.getCurrentPositionAsync({
            accuracy: Location.Accuracy.Balanced,
          });
          if (pos?.coords) {
            setDriverCoord({
              latitude: pos.coords.latitude,
              longitude: pos.coords.longitude,
            });
            mapRef.current?.animateToRegion(
              {
                latitude: pos.coords.latitude,
                longitude: pos.coords.longitude,
                latitudeDelta: 0.02,
                longitudeDelta: 0.02,
              },
              1000,
            );
          }
        }
      } catch {}
    })();
  }, []);

  const toggleDuty = () => {
    const nextState = !isOnline;
    setIsOnline(nextState);
    if (!nextState) {
      setIncomingRequest(null);
    }
  };

  // Trigger test simulated ride request
  const handleSimulateRequest = () => {
    if (!isOnline) {
      Alert.alert(
        "You are Offline",
        "Please switch your duty toggle to ONLINE to receive ride requests.",
      );
      return;
    }

    const mockRequest: RideRequest = {
      id: `ride-${Date.now()}`,
      customerName: "Aarav Sharma",
      customerRating: 4.9,
      pickupLocation: "53, Civil Lines Road, Dharamshala",
      pickupDetails: "Burgers & Kulchas Cafe, Jawahar Nagar",
      dropLocation: "McLeod Ganj Main Square",
      dropDetails: "Near Hotel Pine View",
      vehicleType: "Bike",
      fare: 280,
      distanceKm: 8.5,
      durationMins: 18,
      otp: "4829",
    };

    setIncomingRequest(mockRequest);
  };

  const handleAcceptRide = (request: RideRequest) => {
    setIncomingRequest(null);
    navigation.navigate("ActiveRide", { ride: request });
  };

  const handleDeclineRide = () => {
    setIncomingRequest(null);
  };

  return (
    <View style={styles.container}>
      {/* Map View */}
      <MapView
        ref={mapRef}
        style={StyleSheet.absoluteFill}
        initialRegion={{
          latitude: 32.2173,
          longitude: 76.3235,
          latitudeDelta: 0.03,
          longitudeDelta: 0.03,
        }}
        showsUserLocation={true}
      >
        {/* Driver Marker */}
        <Marker
          coordinate={driverCoord}
          title="🚖 You (HP 01 A 1234)"
          pinColor="blue"
        />

        {/* Hotspots */}
        {DEMAND_HOTSPOTS.map((h) => (
          <React.Fragment key={h.id}>
            <Circle
              center={{ latitude: h.lat, longitude: h.lon }}
              radius={400}
              fillColor="rgba(255, 59, 48, 0.15)"
              strokeColor="#FF3B30"
              strokeWidth={1}
            />
            <Marker
              coordinate={{ latitude: h.lat, longitude: h.lon }}
              title={`🔥 ${h.name} (${h.surge})`}
            />
          </React.Fragment>
        ))}
      </MapView>

      {/* Top Header Bar */}
      <View style={styles.topBar}>
        <TouchableOpacity
          style={styles.profileBadge}
          onPress={() => navigation.navigate("Profile")}
        >
          <View style={styles.avatarMini}>
            <Text style={styles.avatarMiniText}>RK</Text>
          </View>
          <View>
            <Text style={styles.profileName}>Rajesh Kumar</Text>
            <Text style={styles.vehicleNumber}>HP 01 A 1234 • ⭐ 4.9</Text>
          </View>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.earningsButton}
          onPress={() => navigation.navigate("Earnings")}
        >
          <Text style={styles.earningsAmount}>₹1,450</Text>
          <Text style={styles.earningsSub}>Today 📊</Text>
        </TouchableOpacity>
      </View>

      {/* Online / Offline Status Pill */}
      <View style={styles.dutyPillContainer}>
        <View
          style={[
            styles.dutyPill,
            isOnline ? styles.dutyPillOnline : styles.dutyPillOffline,
          ]}
        >
          <View
            style={[
              styles.dutyIndicatorDot,
              isOnline ? styles.dotGreen : styles.dotRed,
            ]}
          />
          <Text style={styles.dutyPillText}>
            {isOnline
              ? "🟢 YOU ARE ONLINE • RECEIVING RIDES"
              : "🔴 YOU ARE OFFLINE • NOT EARNING"}
          </Text>
        </View>
      </View>

      {/* Test Simulation Button */}
      {isOnline && (
        <TouchableOpacity
          style={styles.simulateButton}
          onPress={handleSimulateRequest}
        >
          <Text style={styles.simulateButtonText}>
            ⚡ Test Incoming Customer Ride
          </Text>
        </TouchableOpacity>
      )}

      {/* Bottom Floating Control Panel */}
      <View style={styles.bottomCard}>
        {/* Toggle Switch Button */}
        <TouchableOpacity
          style={[
            styles.dutyToggleButton,
            isOnline ? styles.dutyBtnGoOffline : styles.dutyBtnGoOnline,
          ]}
          onPress={toggleDuty}
          activeOpacity={0.85}
        >
          <Text style={styles.dutyToggleText}>
            {isOnline ? "GO OFFLINE" : "GO ONLINE TO DRIVE"}
          </Text>
        </TouchableOpacity>

        {/* Quick Stats Summary */}
        <View style={styles.statsRow}>
          <View style={styles.statBox}>
            <Text style={styles.statValue}>6</Text>
            <Text style={styles.statLabel}>Trips Done</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statBox}>
            <Text style={styles.statValue}>4.5 hrs</Text>
            <Text style={styles.statLabel}>On Duty</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statBox}>
            <Text style={styles.statValue}>100%</Text>
            <Text style={styles.statLabel}>Acceptance</Text>
          </View>
        </View>
      </View>

      {/* Incoming Ride Request Modal */}
      <IncomingRideModal
        visible={incomingRequest !== null}
        request={incomingRequest}
        onAccept={handleAcceptRide}
        onDecline={handleDeclineRide}
        timeoutSeconds={15}
      />
    </View>
  );
}

const { width } = Dimensions.get("window");

const styles = StyleSheet.create({
  container: { flex: 1 },
  topBar: {
    position: "absolute",
    top: 56,
    left: 16,
    right: 16,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    zIndex: 10,
  },
  profileBadge: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderRadius: 30,
    paddingVertical: 8,
    paddingHorizontal: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 6,
    elevation: 4,
  },
  avatarMini: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "#007AFF",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 10,
  },
  avatarMiniText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "800",
  },
  profileName: {
    fontSize: 14,
    fontWeight: "800",
    color: "#111827",
  },
  vehicleNumber: {
    fontSize: 11,
    color: "#6B7280",
    fontWeight: "600",
  },
  earningsButton: {
    backgroundColor: "#111827",
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 20,
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 6,
    elevation: 4,
  },
  earningsAmount: {
    color: "#34C759",
    fontSize: 16,
    fontWeight: "800",
  },
  earningsSub: {
    color: "#9CA3AF",
    fontSize: 10,
    fontWeight: "600",
  },
  dutyPillContainer: {
    position: "absolute",
    top: 124,
    left: 20,
    right: 20,
    alignItems: "center",
    zIndex: 9,
  },
  dutyPill: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 7,
    paddingHorizontal: 16,
    borderRadius: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 5,
    elevation: 3,
  },
  dutyPillOnline: {
    backgroundColor: "#ECFDF5",
    borderWidth: 1,
    borderColor: "#A7F3D0",
  },
  dutyPillOffline: {
    backgroundColor: "#FEF2F2",
    borderWidth: 1,
    borderColor: "#FECACA",
  },
  dutyIndicatorDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 8,
  },
  dotGreen: { backgroundColor: "#10B981" },
  dotRed: { backgroundColor: "#EF4444" },
  dutyPillText: {
    fontSize: 11,
    fontWeight: "800",
    letterSpacing: 0.5,
    color: "#1F2937",
  },
  simulateButton: {
    position: "absolute",
    top: 170,
    alignSelf: "center",
    backgroundColor: "#007AFF",
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    shadowColor: "#007AFF",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 4,
    zIndex: 9,
  },
  simulateButtonText: {
    color: "#FFFFFF",
    fontSize: 12,
    fontWeight: "700",
  },
  bottomCard: {
    position: "absolute",
    bottom: 24,
    left: 16,
    right: 16,
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    padding: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 10,
    elevation: 8,
  },
  dutyToggleButton: {
    paddingVertical: 16,
    borderRadius: 14,
    alignItems: "center",
    marginBottom: 14,
  },
  dutyBtnGoOnline: {
    backgroundColor: "#16A34A",
  },
  dutyBtnGoOffline: {
    backgroundColor: "#111827",
  },
  dutyToggleText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "800",
    letterSpacing: 0.8,
  },
  statsRow: {
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "center",
    paddingTop: 6,
  },
  statBox: {
    alignItems: "center",
  },
  statValue: {
    fontSize: 16,
    fontWeight: "800",
    color: "#111827",
  },
  statLabel: {
    fontSize: 11,
    color: "#6B7280",
    fontWeight: "500",
    marginTop: 2,
  },
  statDivider: {
    width: 1,
    height: 24,
    backgroundColor: "#E5E7EB",
  },
});
