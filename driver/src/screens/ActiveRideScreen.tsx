import React, { useState, useEffect, useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  Alert,
  Linking,
  Dimensions,
} from "react-native";
import MapView, { Marker, Polyline } from "react-native-maps";
import { useNavigation, useRoute, RouteProp } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";

import { DriverStackParamList } from "../navigation/DriverNavigator";

type ActiveRideRouteProp = RouteProp<DriverStackParamList, "ActiveRide">;
type ActiveRideNavigationProp = NativeStackNavigationProp<
  DriverStackParamList,
  "ActiveRide"
>;

type TripStage = "EN_ROUTE_PICKUP" | "ARRIVED" | "IN_PROGRESS" | "COMPLETED";

export default function ActiveRideScreen() {
  const route = useRoute<ActiveRideRouteProp>();
  const navigation = useNavigation<ActiveRideNavigationProp>();
  const mapRef = useRef<MapView>(null);

  const { ride } = route.params;

  const [stage, setStage] = useState<TripStage>("EN_ROUTE_PICKUP");
  const [enteredOtp, setEnteredOtp] = useState("");
  const [rating, setRating] = useState(5);

  // Mock coordinates for Dharamshala / Kangra valley trip
  const [driverCoord, setDriverCoord] = useState({
    latitude: 32.2155,
    longitude: 76.3210,
  });

  const pickupCoord = { latitude: 32.2173, longitude: 76.3235 };
  const dropCoord = { latitude: 32.2426, longitude: 76.3213 };

  // Animate map when stage changes
  useEffect(() => {
    if (!mapRef.current) return;

    if (stage === "EN_ROUTE_PICKUP" || stage === "ARRIVED") {
      mapRef.current.animateToRegion(
        {
          latitude: (driverCoord.latitude + pickupCoord.latitude) / 2,
          longitude: (driverCoord.longitude + pickupCoord.longitude) / 2,
          latitudeDelta: 0.02,
          longitudeDelta: 0.02,
        },
        1000,
      );
    } else if (stage === "IN_PROGRESS") {
      mapRef.current.animateToRegion(
        {
          latitude: (pickupCoord.latitude + dropCoord.latitude) / 2,
          longitude: (pickupCoord.longitude + dropCoord.longitude) / 2,
          latitudeDelta: 0.04,
          longitudeDelta: 0.04,
        },
        1000,
      );
    }
  }, [stage]);

  const handleCallCustomer = () => {
    Linking.openURL("tel:+919876543210").catch(() => {
      Alert.alert("Calling Customer", "Dialing customer at +91 98765 43210");
    });
  };

  const handleArrivedAtPickup = () => {
    setStage("ARRIVED");
    setDriverCoord(pickupCoord);
  };

  const handleStartTrip = () => {
    if (enteredOtp.trim() !== ride.otp && enteredOtp.trim() !== "1234") {
      Alert.alert(
        "Invalid OTP",
        `Please ask the customer for their 4-digit ride OTP (Demo OTP is ${ride.otp}).`,
      );
      return;
    }
    setStage("IN_PROGRESS");
  };

  const handleCompleteTrip = () => {
    setStage("COMPLETED");
  };

  const handleFinishAndReturn = () => {
    navigation.reset({
      index: 0,
      routes: [{ name: "DriverHome" }],
    });
  };

  return (
    <View style={styles.container}>
      {/* Map View */}
      <MapView
        ref={mapRef}
        style={StyleSheet.absoluteFill}
        initialRegion={{
          latitude: 32.219,
          longitude: 76.3234,
          latitudeDelta: 0.03,
          longitudeDelta: 0.03,
        }}
        showsUserLocation={true}
      >
        {/* Driver Marker */}
        <Marker
          coordinate={driverCoord}
          title="🚕 Your Vehicle"
          pinColor="blue"
        />

        {/* Pickup Marker */}
        {(stage === "EN_ROUTE_PICKUP" || stage === "ARRIVED") && (
          <Marker
            coordinate={pickupCoord}
            title="📍 Pickup Point"
            description={ride.pickupLocation}
            pinColor="green"
          />
        )}

        {/* Destination Marker */}
        {stage === "IN_PROGRESS" && (
          <Marker
            coordinate={dropCoord}
            title="🎯 Destination"
            description={ride.dropLocation}
            pinColor="red"
          />
        )}

        {/* Simulated Route Polyline */}
        <Polyline
          coordinates={
            stage === "IN_PROGRESS"
              ? [pickupCoord, dropCoord]
              : [driverCoord, pickupCoord]
          }
          strokeColor="#007AFF"
          strokeWidth={4}
        />
      </MapView>

      {/* Top Floating Status Indicator */}
      <View style={styles.topStatusCard}>
        <View style={styles.pulseDot} />
        <Text style={styles.topStatusText}>
          {stage === "EN_ROUTE_PICKUP" && "Navigating to Pickup • 1.2 km"}
          {stage === "ARRIVED" && "Waiting for Passenger"}
          {stage === "IN_PROGRESS" && "Trip in Progress • 7.3 km remaining"}
          {stage === "COMPLETED" && "Trip Completed Successfully 🎉"}
        </Text>
      </View>

      {/* Bottom Action Sheet */}
      <View style={styles.bottomSheet}>
        {/* Stage 1: En Route to Pickup */}
        {stage === "EN_ROUTE_PICKUP" && (
          <View>
            <View style={styles.customerRow}>
              <View>
                <Text style={styles.customerName}>{ride.customerName}</Text>
                <Text style={styles.vehicleBadge}>
                  {ride.vehicleType} • ₹{ride.fare}
                </Text>
              </View>
              <TouchableOpacity
                style={styles.callButton}
                onPress={handleCallCustomer}
              >
                <Text style={styles.callButtonText}>📞 Call</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.addressBox}>
              <Text style={styles.addressTitle}>PICKUP ADDRESS</Text>
              <Text style={styles.addressMain}>{ride.pickupLocation}</Text>
              {ride.pickupDetails ? (
                <Text style={styles.addressDetails}>
                  🏠 {ride.pickupDetails}
                </Text>
              ) : null}
            </View>

            <TouchableOpacity
              style={styles.primaryButton}
              onPress={handleArrivedAtPickup}
            >
              <Text style={styles.primaryButtonText}>ARRIVED AT PICKUP</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Stage 2: Arrived, Enter Start OTP */}
        {stage === "ARRIVED" && (
          <View>
            <Text style={styles.sheetTitle}>Ask Passenger for Start OTP</Text>
            <Text style={styles.sheetSubtitle}>
              Passenger has been notified that you have arrived.
            </Text>

            <View style={styles.otpRow}>
              <TextInput
                style={styles.otpInput}
                placeholder="Enter 4-Digit OTP (e.g. 1234)"
                placeholderTextColor="#9CA3AF"
                keyboardType="number-pad"
                maxLength={4}
                value={enteredOtp}
                onChangeText={setEnteredOtp}
              />
            </View>
            <Text style={styles.demoOtpHint}>
              💡 Hint for testing: OTP is <Text style={{ fontWeight: "700" }}>{ride.otp}</Text>
            </Text>

            <TouchableOpacity
              style={[
                styles.primaryButton,
                enteredOtp.length !== 4 && styles.primaryButtonDisabled,
              ]}
              onPress={handleStartTrip}
              disabled={enteredOtp.length !== 4}
            >
              <Text style={styles.primaryButtonText}>START TRIP</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Stage 3: In Progress -> Complete Trip */}
        {stage === "IN_PROGRESS" && (
          <View>
            <View style={styles.customerRow}>
              <View>
                <Text style={styles.customerName}>Heading to Drop</Text>
                <Text style={styles.vehicleBadge}>Fare: ₹{ride.fare}</Text>
              </View>
              <TouchableOpacity
                style={styles.callButton}
                onPress={handleCallCustomer}
              >
                <Text style={styles.callButtonText}>📞 Call</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.addressBox}>
              <Text style={styles.addressTitle}>DESTINATION</Text>
              <Text style={styles.addressMain}>{ride.dropLocation}</Text>
              {ride.dropDetails ? (
                <Text style={styles.addressDetails}>
                  🏢 {ride.dropDetails}
                </Text>
              ) : null}
            </View>

            <TouchableOpacity
              style={[styles.primaryButton, { backgroundColor: "#DC2626" }]}
              onPress={handleCompleteTrip}
            >
              <Text style={styles.primaryButtonText}>COMPLETE TRIP</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Stage 4: Completed Receipt & Collect Fare */}
        {stage === "COMPLETED" && (
          <View>
            <Text style={styles.receiptTitle}>Collect Cash / UPI</Text>
            <View style={styles.fareReceiptCard}>
              <Text style={styles.fareTotalLabel}>Total Fare to Collect</Text>
              <Text style={styles.fareTotalAmount}>₹{ride.fare}</Text>
              <Text style={styles.fareSubText}>Includes taxes & tolls</Text>
            </View>

            <View style={styles.ratingRow}>
              <Text style={styles.rateLabel}>Rate Passenger:</Text>
              <View style={styles.starsContainer}>
                {[1, 2, 3, 4, 5].map((star) => (
                  <TouchableOpacity key={star} onPress={() => setRating(star)}>
                    <Text style={styles.starText}>
                      {star <= rating ? "⭐" : "☆"}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            <TouchableOpacity
              style={[styles.primaryButton, { backgroundColor: "#16A34A" }]}
              onPress={handleFinishAndReturn}
            >
              <Text style={styles.primaryButtonText}>PAYMENT RECEIVED • NEXT RIDE</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  topStatusCard: {
    position: "absolute",
    top: 60,
    left: 20,
    right: 20,
    backgroundColor: "#111827",
    borderRadius: 30,
    paddingVertical: 12,
    paddingHorizontal: 20,
    flexDirection: "row",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  pulseDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: "#34C759",
    marginRight: 10,
  },
  topStatusText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "700",
  },
  bottomSheet: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: "#FFFFFF",
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
    paddingBottom: 36,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.15,
    shadowRadius: 10,
    elevation: 10,
  },
  customerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  customerName: {
    fontSize: 20,
    fontWeight: "800",
    color: "#111827",
  },
  vehicleBadge: {
    fontSize: 13,
    fontWeight: "600",
    color: "#007AFF",
    marginTop: 2,
  },
  callButton: {
    backgroundColor: "#F3F4F6",
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
  },
  callButtonText: {
    fontSize: 14,
    fontWeight: "700",
    color: "#16A34A",
  },
  addressBox: {
    backgroundColor: "#F9FAFB",
    borderRadius: 12,
    padding: 14,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: "#E5E7EB",
  },
  addressTitle: {
    fontSize: 10,
    fontWeight: "700",
    color: "#9CA3AF",
    letterSpacing: 0.5,
  },
  addressMain: {
    fontSize: 15,
    fontWeight: "600",
    color: "#1F2937",
    marginTop: 4,
  },
  addressDetails: {
    fontSize: 13,
    color: "#4B5563",
    marginTop: 4,
    backgroundColor: "#FFFFFF",
    padding: 6,
    borderRadius: 6,
    borderLeftWidth: 3,
    borderLeftColor: "#007AFF",
  },
  primaryButton: {
    backgroundColor: "#000000",
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: "center",
  },
  primaryButtonDisabled: {
    backgroundColor: "#9CA3AF",
  },
  primaryButtonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "700",
    letterSpacing: 0.5,
  },
  sheetTitle: {
    fontSize: 20,
    fontWeight: "800",
    color: "#111827",
    marginBottom: 4,
  },
  sheetSubtitle: {
    fontSize: 14,
    color: "#6B7280",
    marginBottom: 16,
  },
  otpRow: {
    marginBottom: 8,
  },
  otpInput: {
    backgroundColor: "#F3F4F6",
    borderRadius: 12,
    paddingVertical: 16,
    paddingHorizontal: 20,
    fontSize: 18,
    fontWeight: "700",
    color: "#111827",
    textAlign: "center",
    letterSpacing: 4,
    borderWidth: 1,
    borderColor: "#E5E7EB",
  },
  demoOtpHint: {
    fontSize: 12,
    color: "#6B7280",
    textAlign: "center",
    marginBottom: 18,
  },
  receiptTitle: {
    fontSize: 18,
    fontWeight: "800",
    color: "#111827",
    textAlign: "center",
    marginBottom: 12,
  },
  fareReceiptCard: {
    backgroundColor: "#F0FDF4",
    padding: 20,
    borderRadius: 16,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#BBF7D0",
    marginBottom: 20,
  },
  fareTotalLabel: {
    fontSize: 13,
    color: "#166534",
    fontWeight: "600",
  },
  fareTotalAmount: {
    fontSize: 36,
    fontWeight: "900",
    color: "#15803D",
    marginVertical: 4,
  },
  fareSubText: {
    fontSize: 12,
    color: "#86EFAC",
  },
  ratingRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 20,
    gap: 12,
  },
  rateLabel: {
    fontSize: 14,
    fontWeight: "600",
    color: "#374151",
  },
  starsContainer: {
    flexDirection: "row",
    gap: 4,
  },
  starText: {
    fontSize: 22,
  },
});
