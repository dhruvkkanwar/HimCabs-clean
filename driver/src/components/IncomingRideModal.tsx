import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Modal,
  Dimensions,
} from "react-native";

export interface RideRequest {
  id: string;
  customerName: string;
  customerRating: number;
  pickupLocation: string;
  pickupDetails?: string;
  dropLocation: string;
  dropDetails?: string;
  vehicleType: string;
  fare: number;
  distanceKm: number;
  durationMins: number;
  otp: string;
}

interface IncomingRideModalProps {
  visible: boolean;
  request: RideRequest | null;
  onAccept: (request: RideRequest) => void;
  onDecline: () => void;
  timeoutSeconds?: number;
}

export default function IncomingRideModal({
  visible,
  request,
  onAccept,
  onDecline,
  timeoutSeconds = 15,
}: IncomingRideModalProps) {
  const [timeLeft, setTimeLeft] = useState(timeoutSeconds);

  useEffect(() => {
    if (!visible || !request) {
      setTimeLeft(timeoutSeconds);
      return;
    }

    setTimeLeft(timeoutSeconds);
    const interval = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          onDecline();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [visible, request, timeoutSeconds, onDecline]);

  if (!visible || !request) return null;

  const progressPercent = (timeLeft / timeoutSeconds) * 100;

  return (
    <Modal visible={visible} transparent animationType="slide">
      <View style={styles.overlay}>
        <View style={styles.sheet}>
          {/* Top Timer Bar */}
          <View style={styles.timerTrack}>
            <View
              style={[
                styles.timerFill,
                {
                  width: `${progressPercent}%`,
                  backgroundColor: timeLeft <= 5 ? "#FF3B30" : "#34C759",
                },
              ]}
            />
          </View>

          {/* Header Row */}
          <View style={styles.headerRow}>
            <View>
              <Text style={styles.requestBadge}>⚡ NEW RIDE REQUEST</Text>
              <Text style={styles.customerName}>
                {request.customerName} • ⭐ {request.customerRating}
              </Text>
            </View>
            <View style={styles.fareBox}>
              <Text style={styles.fareAmount}>₹{request.fare}</Text>
              <Text style={styles.paymentMethod}>Cash / UPI</Text>
            </View>
          </View>

          {/* Trip Meta: Vehicle, Distance, Time */}
          <View style={styles.metaRow}>
            <View style={styles.metaBadge}>
              <Text style={styles.metaBadgeText}>
                {request.vehicleType === "Bike" ? "🏍️ Bike" : "🛺 Auto"}
              </Text>
            </View>
            <Text style={styles.metaText}>
              📏 {request.distanceKm} km • ⏱️ {request.durationMins} mins
            </Text>
            <View style={styles.countdownBadge}>
              <Text style={styles.countdownText}>{timeLeft}s</Text>
            </View>
          </View>

          {/* Route Details Card */}
          <View style={styles.routeCard}>
            {/* Pickup */}
            <View style={styles.routeItem}>
              <View style={styles.pickupDot} />
              <View style={styles.routeTextContainer}>
                <Text style={styles.routeLabel}>PICKUP</Text>
                <Text style={styles.routeMainText} numberOfLines={1}>
                  {request.pickupLocation}
                </Text>
                {request.pickupDetails ? (
                  <View style={styles.detailsBadge}>
                    <Text style={styles.detailsText} numberOfLines={1}>
                      🏠 {request.pickupDetails}
                    </Text>
                  </View>
                ) : null}
              </View>
            </View>

            <View style={styles.verticalDottedLine} />

            {/* Drop */}
            <View style={styles.routeItem}>
              <View style={styles.dropSquare} />
              <View style={styles.routeTextContainer}>
                <Text style={styles.routeLabel}>DROP</Text>
                <Text style={styles.routeMainText} numberOfLines={1}>
                  {request.dropLocation}
                </Text>
                {request.dropDetails ? (
                  <View style={styles.detailsBadge}>
                    <Text style={styles.detailsText} numberOfLines={1}>
                      🏢 {request.dropDetails}
                    </Text>
                  </View>
                ) : null}
              </View>
            </View>
          </View>

          {/* Action Buttons */}
          <View style={styles.actionRow}>
            <TouchableOpacity
              style={styles.declineButton}
              onPress={onDecline}
              activeOpacity={0.8}
            >
              <Text style={styles.declineText}>DECLINE</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.acceptButton}
              onPress={() => onAccept(request)}
              activeOpacity={0.8}
            >
              <Text style={styles.acceptText}>ACCEPT RIDE ({timeLeft}s)</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const { width } = Dimensions.get("window");

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.6)",
    justifyContent: "flex-end",
  },
  sheet: {
    backgroundColor: "#FFFFFF",
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 20,
    paddingBottom: 36,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.25,
    shadowRadius: 12,
    elevation: 20,
  },
  timerTrack: {
    height: 4,
    backgroundColor: "#E5E7EB",
    borderRadius: 2,
    marginBottom: 16,
    overflow: "hidden",
  },
  timerFill: {
    height: "100%",
  },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  requestBadge: {
    fontSize: 11,
    fontWeight: "800",
    color: "#007AFF",
    letterSpacing: 0.5,
  },
  customerName: {
    fontSize: 18,
    fontWeight: "700",
    color: "#111827",
    marginTop: 2,
  },
  fareBox: {
    alignItems: "flex-end",
    backgroundColor: "#F0FDF4",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#DCFCE7",
  },
  fareAmount: {
    fontSize: 22,
    fontWeight: "800",
    color: "#16A34A",
  },
  paymentMethod: {
    fontSize: 11,
    color: "#65A30D",
    fontWeight: "600",
  },
  metaRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 16,
    gap: 8,
  },
  metaBadge: {
    backgroundColor: "#F3F4F6",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  metaBadgeText: {
    fontSize: 12,
    fontWeight: "700",
    color: "#374151",
  },
  metaText: {
    fontSize: 13,
    color: "#6B7280",
    fontWeight: "500",
    flex: 1,
  },
  countdownBadge: {
    backgroundColor: "#FEF2F2",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  countdownText: {
    fontSize: 12,
    fontWeight: "800",
    color: "#DC2626",
  },
  routeCard: {
    backgroundColor: "#F9FAFB",
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    marginBottom: 20,
  },
  routeItem: {
    flexDirection: "row",
    alignItems: "flex-start",
  },
  pickupDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: "#34C759",
    marginTop: 4,
    marginRight: 10,
  },
  dropSquare: {
    width: 10,
    height: 10,
    backgroundColor: "#EF4444",
    marginTop: 4,
    marginRight: 10,
  },
  verticalDottedLine: {
    width: 2,
    height: 16,
    backgroundColor: "#CBD5E1",
    marginLeft: 4,
    marginVertical: 4,
  },
  routeTextContainer: {
    flex: 1,
  },
  routeLabel: {
    fontSize: 10,
    fontWeight: "700",
    color: "#9CA3AF",
    letterSpacing: 0.5,
  },
  routeMainText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#1F2937",
    marginTop: 1,
  },
  detailsBadge: {
    backgroundColor: "#FFFFFF",
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 4,
    marginTop: 4,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    borderLeftWidth: 3,
    borderLeftColor: "#007AFF",
  },
  detailsText: {
    fontSize: 12,
    color: "#4B5563",
    fontWeight: "500",
  },
  actionRow: {
    flexDirection: "row",
    gap: 12,
  },
  declineButton: {
    flex: 1,
    backgroundColor: "#F3F4F6",
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  declineText: {
    fontSize: 14,
    fontWeight: "700",
    color: "#6B7280",
  },
  acceptButton: {
    flex: 2,
    backgroundColor: "#16A34A",
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#16A34A",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  acceptText: {
    fontSize: 15,
    fontWeight: "800",
    color: "#FFFFFF",
    letterSpacing: 0.5,
  },
});
