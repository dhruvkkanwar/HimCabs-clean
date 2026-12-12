import React from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from "react-native";
import { useNavigation } from "@react-navigation/native";

export default function EarningsScreen() {
  const navigation = useNavigation();

  const mockTrips = [
    {
      id: "trip-1",
      time: "2:45 PM",
      pickup: "Civil Lines, Dharamshala",
      drop: "McLeod Ganj Main Square",
      fare: "₹280",
      payment: "UPI",
    },
    {
      id: "trip-2",
      time: "1:15 PM",
      pickup: "HPCA Cricket Stadium",
      drop: "Kotwali Bazaar (Bus Stand)",
      fare: "₹120",
      payment: "Cash",
    },
    {
      id: "trip-3",
      time: "11:30 AM",
      pickup: "Gaggal Airport (Kangra)",
      drop: "Bhagsu Nag Temple",
      fare: "₹650",
      payment: "UPI",
    },
    {
      id: "trip-4",
      time: "10:00 AM",
      pickup: "Dharamkot Road",
      drop: "Dharamshala War Memorial",
      fare: "₹220",
      payment: "Cash",
    },
    {
      id: "trip-5",
      time: "8:40 AM",
      pickup: "Kangra Fort Entry",
      drop: "Dharamshala City Center",
      fare: "₹180",
      payment: "UPI",
    },
  ];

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
        <Text style={styles.headerTitle}>Driver Earnings</Text>
        <View style={{ width: 50 }} />
      </View>

      {/* Big Earnings Hero Card */}
      <View style={styles.heroCard}>
        <Text style={styles.heroSub}>TODAY'S EARNINGS</Text>
        <Text style={styles.heroAmount}>₹1,450</Text>
        <Text style={styles.heroMeta}>6 Trips • 4.5 Online Hours</Text>

        <View style={styles.heroDivider} />

        <View style={styles.breakdownRow}>
          <View style={styles.breakdownItem}>
            <Text style={styles.breakdownLabel}>Online / UPI</Text>
            <Text style={styles.breakdownValue}>₹1,050</Text>
          </View>
          <View style={styles.breakdownItem}>
            <Text style={styles.breakdownLabel}>Cash Collected</Text>
            <Text style={styles.breakdownValue}>₹400</Text>
          </View>
          <View style={styles.breakdownItem}>
            <Text style={styles.breakdownLabel}>Platform Fee</Text>
            <Text style={styles.breakdownValue}>-₹145</Text>
          </View>
        </View>
      </View>

      {/* Payout Banner */}
      <View style={styles.payoutCard}>
        <View>
          <Text style={styles.payoutTitle}>Bank Payout Scheduled</Text>
          <Text style={styles.payoutSub}>Weekly settlement every Monday</Text>
        </View>
        <TouchableOpacity style={styles.payoutButton}>
          <Text style={styles.payoutButtonText}>Withdraw Now</Text>
        </TouchableOpacity>
      </View>

      {/* Trip History Header */}
      <Text style={styles.sectionTitle}>Completed Trips Today</Text>

      {/* Trips List */}
      {mockTrips.map((item) => (
        <View key={item.id} style={styles.tripCard}>
          <View style={styles.tripTopRow}>
            <Text style={styles.tripTime}>{item.time}</Text>
            <Text style={styles.tripFare}>{item.fare}</Text>
          </View>

          <View style={styles.tripRoute}>
            <Text style={styles.tripPickup} numberOfLines={1}>
              📍 {item.pickup}
            </Text>
            <Text style={styles.tripDrop} numberOfLines={1}>
              🎯 {item.drop}
            </Text>
          </View>

          <View style={styles.tripFooter}>
            <View style={styles.paymentBadge}>
              <Text style={styles.paymentBadgeText}>Paid via {item.payment}</Text>
            </View>
            <Text style={styles.statusCompleted}>Completed ✅</Text>
          </View>
        </View>
      ))}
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
  heroCard: {
    backgroundColor: "#111827",
    borderRadius: 20,
    padding: 24,
    marginBottom: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 10,
    elevation: 6,
  },
  heroSub: {
    fontSize: 11,
    fontWeight: "800",
    color: "#9CA3AF",
    letterSpacing: 1,
  },
  heroAmount: {
    fontSize: 42,
    fontWeight: "900",
    color: "#34C759",
    marginVertical: 4,
  },
  heroMeta: {
    fontSize: 13,
    color: "#D1D5DB",
    fontWeight: "500",
  },
  heroDivider: {
    height: 1,
    backgroundColor: "#374151",
    marginVertical: 18,
  },
  breakdownRow: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  breakdownItem: {
    alignItems: "flex-start",
  },
  breakdownLabel: {
    fontSize: 11,
    color: "#9CA3AF",
    fontWeight: "600",
  },
  breakdownValue: {
    fontSize: 15,
    color: "#FFFFFF",
    fontWeight: "700",
    marginTop: 2,
  },
  payoutCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    padding: 16,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#E5E7EB",
    marginBottom: 24,
  },
  payoutTitle: {
    fontSize: 14,
    fontWeight: "700",
    color: "#111827",
  },
  payoutSub: {
    fontSize: 12,
    color: "#6B7280",
    marginTop: 2,
  },
  payoutButton: {
    backgroundColor: "#007AFF",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
  },
  payoutButtonText: {
    color: "#FFFFFF",
    fontSize: 12,
    fontWeight: "700",
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "800",
    color: "#111827",
    marginBottom: 12,
  },
  tripCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#E5E7EB",
  },
  tripTopRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  tripTime: {
    fontSize: 12,
    fontWeight: "700",
    color: "#6B7280",
  },
  tripFare: {
    fontSize: 18,
    fontWeight: "800",
    color: "#16A34A",
  },
  tripRoute: {
    marginBottom: 10,
  },
  tripPickup: {
    fontSize: 13,
    color: "#374151",
    fontWeight: "600",
    marginBottom: 4,
  },
  tripDrop: {
    fontSize: 13,
    color: "#374151",
    fontWeight: "600",
  },
  tripFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderTopWidth: 1,
    borderTopColor: "#F3F4F6",
    paddingTop: 8,
  },
  paymentBadge: {
    backgroundColor: "#F3F4F6",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  paymentBadgeText: {
    fontSize: 11,
    fontWeight: "600",
    color: "#4B5563",
  },
  statusCompleted: {
    fontSize: 12,
    fontWeight: "700",
    color: "#16A34A",
  },
});
