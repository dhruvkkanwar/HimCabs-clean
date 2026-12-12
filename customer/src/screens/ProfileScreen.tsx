import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Switch,
  Alert,
} from "react-native";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { RootStackParamList } from "../navigation/AppNavigator";
import { useAuth } from "../context/AuthContext";

type ProfileNavigationProp = NativeStackNavigationProp<
  RootStackParamList,
  "Profile"
>;

function getInitials(name?: string): string {
  if (!name) return "HC";
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export default function ProfileScreen() {
  const navigation = useNavigation<ProfileNavigationProp>();
  const insets = useSafeAreaInsets();
  const { user, rideHistory, logout } = useAuth();

  const [rideUpdatesEnabled, setRideUpdatesEnabled] = useState(true);

  const handleLogout = () => {
    Alert.alert("Log Out", "Are you sure you want to log out of HimCabs?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Log Out",
        style: "destructive",
        onPress: () => {
          logout();
          navigation.goBack();
        },
      },
    ]);
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={[
        styles.content,
        { paddingTop: Math.max(insets.top, 16) + 12 },
      ]}
    >
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
          activeOpacity={0.8}
        >
          <Text style={styles.backButtonText}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Account</Text>
        <View style={styles.headerSpacer} />
      </View>

      {/* Profile Card */}
      <View style={styles.profileCard}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{getInitials(user?.fullName)}</Text>
        </View>
        <Text style={styles.userName}>{user?.fullName || "HimCabs Rider"}</Text>
        <Text style={styles.userPhone}>{user?.phone || "+91"}</Text>
        {user?.email ? (
          <Text style={styles.userEmail}>{user.email}</Text>
        ) : null}
      </View>

      {/* Ride History */}
      <View style={styles.sectionCard}>
        <Text style={styles.sectionTitle}>RIDE HISTORY</Text>
        {rideHistory.length === 0 ? (
          <Text style={styles.emptyHistoryText}>
            No rides yet. Your booked rides will appear here.
          </Text>
        ) : (
          rideHistory.map((ride, index) => (
            <View
              key={ride.id}
              style={[
                styles.rideRow,
                index === rideHistory.length - 1 && styles.noBorder,
              ]}
            >
              <View style={styles.rideHeader}>
                <Text style={styles.rideVehicle}>
                  {ride.vehicleType === "Bike" ? "🏍️ Bike" : "🛺 Auto"}
                </Text>
                <Text style={styles.rideTime}>{ride.createdAt}</Text>
              </View>
              <Text style={styles.rideRoute} numberOfLines={1}>
                From: {ride.pickupLocation}
              </Text>
              <Text style={styles.rideRoute} numberOfLines={1}>
                To: {ride.dropLocation}
              </Text>
            </View>
          ))
        )}
      </View>

      {/* Settings */}
      <View style={styles.sectionCard}>
        <Text style={styles.sectionTitle}>SETTINGS</Text>

        <View style={styles.settingRow}>
          <View>
            <Text style={styles.settingLabel}>Ride Status Alerts</Text>
            <Text style={styles.settingSublabel}>
              Driver arrival & trip notifications
            </Text>
          </View>
          <Switch
            value={rideUpdatesEnabled}
            onValueChange={setRideUpdatesEnabled}
            trackColor={{ false: "#D1D5DB", true: "#000000" }}
            thumbColor="#FFFFFF"
          />
        </View>

        <TouchableOpacity
          style={[styles.settingRow, styles.noBorder]}
          onPress={() =>
            Alert.alert(
              "HimCabs Support",
              "24x7 Customer Care: +91 1800-HIMCABS\nEmail: support@himcabs.in",
            )
          }
        >
          <Text style={styles.settingLabel}>Help & Support</Text>
          <Text style={styles.chevron}>›</Text>
        </TouchableOpacity>
      </View>

      {/* Logout Button */}
      <TouchableOpacity
        style={styles.logoutButton}
        onPress={handleLogout}
        activeOpacity={0.85}
      >
        <Text style={styles.logoutButtonText}>Log Out</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F8F9FA",
  },
  content: {
    paddingHorizontal: 20,
    paddingBottom: 40,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 20,
  },
  backButton: {
    backgroundColor: "#FFFFFF",
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "#E5E7EB",
  },
  backButtonText: {
    fontSize: 13,
    fontWeight: "700",
    color: "#111111",
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "800",
    color: "#111111",
  },
  headerSpacer: {
    width: 70,
  },
  profileCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    padding: 24,
    alignItems: "center",
    marginBottom: 16,
    borderWidth: 1,
    borderColor: "#E5E7EB",
  },
  avatar: {
    width: 68,
    height: 68,
    borderRadius: 34,
    backgroundColor: "#000000",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 12,
  },
  avatarText: {
    color: "#FFFFFF",
    fontSize: 24,
    fontWeight: "800",
  },
  userName: {
    fontSize: 20,
    fontWeight: "800",
    color: "#111111",
  },
  userPhone: {
    fontSize: 14,
    color: "#6B7280",
    marginTop: 4,
    fontWeight: "500",
  },
  userEmail: {
    fontSize: 13,
    color: "#9CA3AF",
    marginTop: 2,
  },
  sectionCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 18,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: "#E5E7EB",
  },
  sectionTitle: {
    fontSize: 12,
    fontWeight: "700",
    color: "#6B7280",
    letterSpacing: 0.6,
    marginBottom: 12,
  },
  emptyHistoryText: {
    fontSize: 14,
    color: "#9CA3AF",
    lineHeight: 20,
  },
  rideRow: {
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: "#F3F4F6",
  },
  rideHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 4,
  },
  rideVehicle: {
    fontSize: 14,
    fontWeight: "700",
    color: "#111111",
  },
  rideTime: {
    fontSize: 12,
    color: "#9CA3AF",
  },
  rideRoute: {
    fontSize: 13,
    color: "#4B5563",
    marginTop: 2,
  },
  settingRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#F3F4F6",
  },
  noBorder: {
    borderBottomWidth: 0,
  },
  settingLabel: {
    fontSize: 15,
    fontWeight: "600",
    color: "#111111",
  },
  settingSublabel: {
    fontSize: 12,
    color: "#6B7280",
    marginTop: 2,
  },
  chevron: {
    fontSize: 20,
    color: "#9CA3AF",
    fontWeight: "600",
  },
  logoutButton: {
    backgroundColor: "#000000",
    borderRadius: 12,
    paddingVertical: 15,
    alignItems: "center",
    marginTop: 4,
  },
  logoutButtonText: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "700",
  },
});
