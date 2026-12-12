import React from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
} from "react-native";
import { useNavigation } from "@react-navigation/native";

export default function ProfileScreen() {
  const navigation = useNavigation();

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.backButtonText}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Driver Profile</Text>
        <View style={{ width: 50 }} />
      </View>

      {/* Profile Card */}
      <View style={styles.profileCard}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>RK</Text>
        </View>
        <Text style={styles.driverName}>Rajesh Kumar</Text>
        <Text style={styles.driverPhone}>+91 98765 43210</Text>
        <View style={styles.ratingBadge}>
          <Text style={styles.ratingText}>⭐ 4.9 (142 rides)</Text>
        </View>
      </View>

      {/* Vehicle Info */}
      <View style={styles.sectionCard}>
        <Text style={styles.sectionHeader}>VEHICLE INFORMATION</Text>
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Vehicle Model</Text>
          <Text style={styles.infoValue}>Royal Enfield Hunter 350</Text>
        </View>
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Registration No.</Text>
          <Text style={styles.infoValue}>HP 01 A 1234</Text>
        </View>
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Vehicle Type</Text>
          <Text style={styles.infoValue}>🏍️ Bike Taxi</Text>
        </View>
        <View style={[styles.infoRow, { borderBottomWidth: 0 }]}>
          <Text style={styles.infoLabel}>Operating City</Text>
          <Text style={styles.infoValue}>Dharamshala & Kangra</Text>
        </View>
      </View>

      {/* Verification Status */}
      <View style={styles.sectionCard}>
        <Text style={styles.sectionHeader}>DOCUMENT STATUS</Text>
        <View style={styles.verifiedRow}>
          <Text style={styles.verifiedText}>Driving License (Commercial)</Text>
          <Text style={styles.badgeSuccess}>VERIFIED ✅</Text>
        </View>
        <View style={styles.verifiedRow}>
          <Text style={styles.verifiedText}>Vehicle RC Certificate</Text>
          <Text style={styles.badgeSuccess}>VERIFIED ✅</Text>
        </View>
        <View style={styles.verifiedRow}>
          <Text style={styles.verifiedText}>Himachal Transport Permit</Text>
          <Text style={styles.badgeSuccess}>ACTIVE ✅</Text>
        </View>
        <View style={[styles.verifiedRow, { borderBottomWidth: 0 }]}>
          <Text style={styles.verifiedText}>Vehicle Insurance</Text>
          <Text style={styles.badgeSuccess}>VALID TILL 2027 ✅</Text>
        </View>
      </View>

      {/* Support & Logout */}
      <TouchableOpacity
        style={styles.supportButton}
        onPress={() =>
          Alert.alert("HimCabs Partner Helpline", "Calling +91 1800-HIMCABS-SUPPORT")
        }
      >
        <Text style={styles.supportButtonText}>🛟 24x7 Driver Support Hotline</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F9FAFB" },
  content: { padding: 20, paddingTop: 56, paddingBottom: 40 },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
  },
  backButton: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    backgroundColor: "#E5E7EB",
    borderRadius: 8,
  },
  backButtonText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#1F2937",
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "800",
    color: "#111827",
  },
  profileCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    padding: 24,
    alignItems: "center",
    marginBottom: 20,
    borderWidth: 1,
    borderColor: "#E5E7EB",
  },
  avatar: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: "#007AFF",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 12,
  },
  avatarText: {
    color: "#FFFFFF",
    fontSize: 26,
    fontWeight: "800",
  },
  driverName: {
    fontSize: 22,
    fontWeight: "800",
    color: "#111827",
  },
  driverPhone: {
    fontSize: 14,
    color: "#6B7280",
    marginTop: 2,
  },
  ratingBadge: {
    backgroundColor: "#FEF3C7",
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
    marginTop: 10,
  },
  ratingText: {
    fontSize: 13,
    fontWeight: "700",
    color: "#92400E",
  },
  sectionCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: "#E5E7EB",
  },
  sectionHeader: {
    fontSize: 11,
    fontWeight: "800",
    color: "#9CA3AF",
    letterSpacing: 0.8,
    marginBottom: 12,
  },
  infoRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: "#F3F4F6",
  },
  infoLabel: {
    fontSize: 13,
    color: "#6B7280",
    fontWeight: "500",
  },
  infoValue: {
    fontSize: 14,
    color: "#111827",
    fontWeight: "700",
  },
  verifiedRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: "#F3F4F6",
  },
  verifiedText: {
    fontSize: 13,
    color: "#374151",
    fontWeight: "600",
  },
  badgeSuccess: {
    fontSize: 11,
    fontWeight: "700",
    color: "#16A34A",
    backgroundColor: "#F0FDF4",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  supportButton: {
    backgroundColor: "#111827",
    borderRadius: 14,
    paddingVertical: 16,
    alignItems: "center",
    marginTop: 10,
  },
  supportButtonText: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "700",
  },
});
