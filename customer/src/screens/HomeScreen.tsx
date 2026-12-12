import React, { useState, useEffect, useRef } from "react";
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Alert,
  ActivityIndicator,
  Dimensions,
} from "react-native";
import { useNavigation } from "@react-navigation/native";
import MapView, { Marker, UrlTile } from "react-native-maps";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import * as Location from "expo-location";

import { RootStackParamList, BookingDetails } from "../navigation/AppNavigator";
import LocationAutocomplete, { LocationCoords } from "../components/LocationAutocomplete";
import PhoneAuthBottomSheet from "../components/PhoneAuthBottomSheet";
import { useAuth } from "../context/AuthContext";

type HomeScreenNavigationProp = NativeStackNavigationProp<
  RootStackParamList,
  "Home"
>;

/**
 * Reverse-geocodes GPS coordinates into a clean address string.
 * Uses native Apple CoreLocation on iOS as primary (fast & accurate),
 * with OpenStreetMap Nominatim as a comprehensive fallback.
 */
async function reverseGeocodeCoords(latitude: number, longitude: number): Promise<string> {
  // 1. Primary: Native Apple CoreLocation reverse geocoder
  try {
    const results = await Location.reverseGeocodeAsync({ latitude, longitude });
    if (results && results.length > 0) {
      const r = results[0];
      const parts: string[] = [];

      // Combine street number + street name or specific landmark
      const streetPart = [r.streetNumber, r.street || r.name]
        .filter(Boolean)
        .join(" ");
      if (streetPart) parts.push(streetPart);

      // Locality / Suburb / District / City
      if (r.district && !parts.includes(r.district)) parts.push(r.district);
      if (r.city && !parts.includes(r.city)) parts.push(r.city);
      else if (r.subregion && !parts.includes(r.subregion)) parts.push(r.subregion);

      if (!parts.includes("HP") && !parts.includes("Himachal Pradesh")) {
        parts.push("HP");
      }

      const formatted = parts.filter(Boolean).join(", ");
      if (formatted.length > 2) return formatted;
    }
  } catch (error) {
    console.warn("Native reverse geocode error:", error);
  }

  // 2. Fallback: OpenStreetMap Nominatim reverse API
  try {
    const res = await fetch(
      `https://nominatim.openstreetmap.org/reverse?lat=${latitude}&lon=${longitude}&format=json`,
      { headers: { "User-Agent": "HimCabs-App/1.0" } }
    );
    if (res.ok) {
      const data = await res.json();
      if (data && data.address) {
        const a = data.address;
        const parts: string[] = [];
        const street = a.house_number
          ? `${a.house_number}, ${a.road || ""}`
          : (a.road || a.pedestrian);
        if (street) parts.push(street);
        if (a.suburb && !parts.includes(a.suburb)) parts.push(a.suburb);
        if (a.city && !parts.includes(a.city)) parts.push(a.city);
        else if (a.county && !parts.includes(a.county)) parts.push(a.county);
        parts.push("HP");
        const formatted = parts.filter(Boolean).join(", ");
        if (formatted.length > 2) return formatted;
      }
    }
  } catch (error) {
    console.warn("OSM reverse geocode error:", error);
  }

  return `Live Location (${latitude.toFixed(5)}, ${longitude.toFixed(5)})`;
}

export default function HomeScreen() {
  const navigation = useNavigation<HomeScreenNavigationProp>();
  const insets = useSafeAreaInsets();
  const { user, isAuthenticated, addRideToHistory } = useAuth();
  const mapRef = useRef<MapView>(null);

  const [pickupLocation, setPickupLocation] = useState("");
  const [pickupDetails, setPickupDetails] = useState("");
  const [dropLocation, setDropLocation] = useState("");
  const [dropDetails, setDropDetails] = useState("");
  const [vehicleType, setVehicleType] = useState("Bike");
  const [userLocation, setUserLocation] = useState<{
    latitude: number;
    longitude: number;
  } | null>(null);
  const [showDrivers, setShowDrivers] = useState(false);
  const [isLocating, setIsLocating] = useState(false);

  const [authModalVisible, setAuthModalVisible] = useState(false);
  const [pendingBooking, setPendingBooking] = useState<BookingDetails | null>(null);

  // Coordinates selected from the autocomplete — available for future
  // route-calculation features without a second geocode round-trip.
  const [pickupCoords, setPickupCoords] = useState<LocationCoords | null>(null);
  const [dropCoords, setDropCoords] = useState<LocationCoords | null>(null);

  // Location is only requested when the user explicitly taps "Use My Current Location"
  // inside the FullMapScreen. No automatic permission request on HomeScreen load.

  const MOCK_DRIVERS = [
    { id: "1", latitude: 32.2396, longitude: 76.3239 },
    { id: "2", latitude: 32.2432, longitude: 76.3343 },
    { id: "3", latitude: 32.2490, longitude: 76.3600 },
    { id: "4", latitude: 32.2167, longitude: 76.3200 },
    { id: "5", latitude: 32.2100, longitude: 76.3150 },
    { id: "6", latitude: 32.2380, longitude: 76.3210 },
    { id: "7", latitude: 32.0998, longitude: 76.2691 },
    { id: "8", latitude: 32.1050, longitude: 76.2750 },
    { id: "9", latitude: 32.2330, longitude: 76.3300 },
    { id: "10", latitude: 32.2270, longitude: 76.3250 },
    { id: "11", latitude: 32.2205, longitude: 76.3190 },
    { id: "12", latitude: 32.2405, longitude: 76.3355 },
    { id: "13", latitude: 32.2426, longitude: 76.3207 }, // Dalai Lama Temple (Tsuglagkhang)
    { id: "14", latitude: 32.2448, longitude: 76.3310 }, // Bhagsu Temple
    { id: "15", latitude: 32.2465, longitude: 76.3365 }, // Bhagsu Waterfall (more precise)
    { id: "16", latitude: 32.2422, longitude: 76.3276 }, // McLeod Ganj Main Square
    { id: "17", latitude: 32.2335, longitude: 76.3290 }, // Naddi Sunset Point
    { id: "18", latitude: 32.2370, longitude: 76.3215 }, // Dal Lake Dharamshala (refined)
    { id: "19", latitude: 32.2190, longitude: 76.3234 }, // HPCA Cricket Stadium
    { id: "20", latitude: 32.2253, longitude: 76.3180 }, // Dharamshala War Memorial
    { id: "21", latitude: 32.2305, longitude: 76.3162 }, // Tea Gardens Dharamshala
    { id: "22", latitude: 32.2640, longitude: 76.3750 }, // Triund Trek Base Area
    { id: "23", latitude: 32.1006, longitude: 76.2697 }, // Kangra Fort (refined)
    { id: "24", latitude: 32.1145, longitude: 76.2835 }, // Masroor Rock Cut Temple
    { id: "25", latitude: 32.2282, longitude: 76.3195 }, // St. John in the Wilderness Church
    { id: "26", latitude: 32.2355, longitude: 76.3228 }, // Dharamkot Meditation Area
    { id: "27", latitude: 32.2388, longitude: 76.3272 }, // Tibetan Museum
    { id: "28", latitude: 32.2105, longitude: 76.3155 }, // Dharamshala Market
    { id: "29", latitude: 32.2468, longitude: 76.3322 }, // Shiva Cafe (popular spot)
    { id: "30", latitude: 32.2535, longitude: 76.3605 }, // Triund Hill Top
  ];

  // Hardcoded drivers for a while.

  const [drivers, setDrivers] = useState(MOCK_DRIVERS);

  // 🚀 NEW: simulate driver movement
  useEffect(() => {
    if (!showDrivers) return;

    const interval = setInterval(() => {
      setDrivers((prevDrivers) =>
        prevDrivers.map((driver) => {
          const randomOffset = () => (Math.random() - 0.5) * 0.0007;

          return {
            ...driver,
            latitude: driver.latitude + randomOffset(),
            longitude: driver.longitude + randomOffset(),
          };
        })
      );
    }, 2000);

    return () => clearInterval(interval);
  }, [showDrivers]);

  const handleMyLocation = async () => {
    setIsLocating(true);
    try {
      // Step 1: Check / Request foreground permissions
      const { status: existingStatus } =
        await Location.getForegroundPermissionsAsync();
      let finalStatus = existingStatus;

      if (existingStatus !== "granted") {
        const { status: requestedStatus } =
          await Location.requestForegroundPermissionsAsync();
        finalStatus = requestedStatus;
      }

      if (finalStatus !== "granted") {
        Alert.alert(
          "Location Permission Needed",
          "HimCabs needs location access to automatically set your current location as pickup point.",
        );
        setIsLocating(false);
        return;
      }

      // Step 2: Fetch accurate live position with Highest GPS accuracy (no hardcoding)
      let position: Location.LocationObject | null = null;
      try {
        position = await Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.Highest,
        });
      } catch (err) {
        try {
          position = await Location.getLastKnownPositionAsync();
        } catch {}
      }

      if (!position?.coords) {
        Alert.alert(
          "Location Unavailable",
          "Could not retrieve accurate GPS coordinates. Please ensure Location Services are enabled on your device.",
        );
        setIsLocating(false);
        return;
      }

      const { latitude, longitude } = position.coords;

      setUserLocation({ latitude, longitude });
      setPickupCoords({ latitude, longitude });

      // Animate map camera smoothly to accurate live coordinates
      if (mapRef.current) {
        mapRef.current.animateToRegion(
          {
            latitude,
            longitude,
            latitudeDelta: 0.01,
            longitudeDelta: 0.01,
          },
          1000,
        );
      }

      // Step 3: Reverse geocode to exact street & locality
      const address = await reverseGeocodeCoords(latitude, longitude);
      setPickupLocation(address);
    } catch (err) {
      console.warn("Location error:", err);
      Alert.alert(
        "Location Error",
        "An unexpected error occurred while fetching your live location.",
      );
    } finally {
      setIsLocating(false);
    }
  };

  const handleShowDrivers = () => {
    setShowDrivers(true);
    if (mapRef.current) {
      mapRef.current.animateToRegion(
        {
          latitude: 32.22,
          longitude: 76.324,
          latitudeDelta: 0.03,
          longitudeDelta: 0.03,
        },
        1000,
      );
    }
  };

  const handleFullMap = () => {
    navigation.navigate("FullMap");
  };

  const handleProfilePress = () => {
    if (isAuthenticated) {
      navigation.navigate("Profile");
    } else {
      setPendingBooking(null);
      setAuthModalVisible(true);
    }
  };

  const dispatchBooking = (booking: BookingDetails) => {
    addRideToHistory(booking);
    navigation.navigate("Searching", { booking });
  };

  const handleBookRide = () => {
    if (!pickupLocation.trim() || !dropLocation.trim()) {
      Alert.alert(
        "Missing Locations",
        "Please enter both pickup and drop locations to continue.",
      );
      return;
    }

    const booking: BookingDetails = {
      pickupLocation: pickupLocation.trim(),
      pickupDetails: pickupDetails.trim(),
      dropLocation: dropLocation.trim(),
      dropDetails: dropDetails.trim(),
      vehicleType,
    };

    if (isAuthenticated) {
      dispatchBooking(booking);
    } else {
      setPendingBooking(booking);
      setAuthModalVisible(true);
    }
  };

  const handleAuthSuccess = () => {
    setAuthModalVisible(false);
    if (pendingBooking) {
      const bookingToDispatch = pendingBooking;
      setPendingBooking(null);
      dispatchBooking(bookingToDispatch);
    }
  };

  const handleAuthClose = () => {
    setAuthModalVisible(false);
    setPendingBooking(null);
  };

  const userInitials = user?.fullName
    ? user.fullName
        .trim()
        .split(/\s+/)
        .map((p) => p[0])
        .join("")
        .slice(0, 2)
        .toUpperCase()
    : "";

  return (
    <View style={styles.wrapper}>
      <MapView
        ref={mapRef}
        style={StyleSheet.absoluteFill}
        mapType="standard" // ✅ FIXED (was "none")
        initialRegion={{  // This coordinates will start from dshala everytime.
          latitude: 32.219,
          longitude: 76.3234,
          latitudeDelta: 0.05,
          longitudeDelta: 0.05,
        }}
        showsUserLocation={true}
        scrollEnabled={true}
        zoomEnabled={true}
        pitchEnabled={true}
        rotateEnabled={true}
        userInterfaceStyle="light"
      >
        <UrlTile
          urlTemplate="https://a.tile.openstreetmap.fr/hot/{z}/{x}/{y}.png" // ✅ more reliable server
          maximumZ={19}
          zIndex={-1}
        />
        <Marker
          coordinate={{ latitude: 32.219, longitude: 76.3234 }}
          title="Default Location"
          description="Himachal Pradesh"
        />
        {userLocation && (
          <Marker
            coordinate={{
              latitude: userLocation.latitude,
              longitude: userLocation.longitude,
            }}
            title="📍 Your Location"
            description={pickupLocation || "Pickup Point"}
            pinColor="green"
          />
        )}
        {showDrivers &&
          drivers.map((driver) => (
            <Marker
              key={driver.id}
              coordinate={{
                latitude: driver.latitude,
                longitude: driver.longitude,
              }}
              title={`Driver ${driver.id}`}
              pinColor="blue"
            />
          ))}
      </MapView>

      {/* Top Floating Header: Drivers (Left) • Full Map (Center) • Profile (Right) */}
      <View
        style={[
          styles.mapControls,
          { top: Math.max(insets.top, 12) + 8 },
        ]}
        pointerEvents="box-none"
      >
        <TouchableOpacity
          style={[styles.controlButton, showDrivers && styles.controlButtonActive]}
          onPress={handleShowDrivers}
          activeOpacity={0.85}
        >
          <Text style={styles.controlButtonText}>🚕 Drivers</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.controlButton}
          onPress={handleFullMap}
          activeOpacity={0.85}
        >
          <Text style={styles.controlButtonText}>🗺️ Full Map</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.profileCircleButton}
          onPress={handleProfilePress}
          activeOpacity={0.85}
          accessibilityLabel={
            isAuthenticated ? "Open account profile" : "Sign in or sign up"
          }
          accessibilityRole="button"
        >
          {isAuthenticated && userInitials ? (
            <Text style={styles.profileInitialsText}>{userInitials}</Text>
          ) : (
            <View style={styles.profileIcon}>
              <View style={styles.profileIconHead} />
              <View style={styles.profileIconShoulders} />
            </View>
          )}
          {isAuthenticated ? <View style={styles.onlineDot} /> : null}
        </TouchableOpacity>
      </View>

      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={styles.bookingPanel}
        pointerEvents="box-none"
      >
        <ScrollView
          style={styles.bookingScroll}
          contentContainerStyle={[
            styles.scrollContainer,
            { paddingBottom: Math.max(insets.bottom, 16) + 12 },
          ]}
          keyboardShouldPersistTaps="handled"
          bounces={false}
          showsVerticalScrollIndicator={false}
        >
          {/* Floating "My Location" pill directly on map canvas above top-right of booking card */}
          <View style={styles.floatingLocationRow} pointerEvents="box-none">
            <TouchableOpacity
              style={[
                styles.myLocationPill,
                isLocating && styles.controlButtonActive,
              ]}
              onPress={handleMyLocation}
              disabled={isLocating}
              activeOpacity={0.85}
              accessibilityLabel="Use my current location"
              accessibilityRole="button"
            >
              {isLocating ? (
                <ActivityIndicator
                  size="small"
                  color="#007AFF"
                  style={{ marginRight: 6 }}
                />
              ) : null}
              <Text style={styles.controlButtonText}>
                {isLocating ? "Locating..." : "📍 My Location"}
              </Text>
            </TouchableOpacity>
          </View>

          <View style={styles.card}>
              <Text style={styles.logo}>🚕 HimCabs</Text>
              <Text style={styles.tagline}>Book bikes & rides easily</Text>

              <View style={styles.inputContainer}>
                {/* Pickup Section */}
                <View style={[styles.locationGroup, { zIndex: 40 }]}>
                  <LocationAutocomplete
                    label="Pickup Location"
                    placeholder="Search pickup — e.g. Dharamshala Bus Stand"
                    value={pickupLocation}
                    onSelectSuggestion={(name, coords) => {
                      setPickupLocation(name);
                      if (coords) setPickupCoords(coords);
                    }}
                    dropdownZIndex={50}
                  />
                  <View style={styles.detailInputWrapper}>
                    <Text style={styles.detailLabel}>
                      🏠 Pickup Details / Landmark (House No., Street)
                    </Text>
                    <TextInput
                      style={styles.detailInput}
                      placeholder="e.g. 52, Civil Lines Road, Jawahar Nagar"
                      placeholderTextColor="#999999"
                      value={pickupDetails}
                      onChangeText={setPickupDetails}
                      autoCorrect={false}
                    />
                  </View>
                </View>

                {/* Drop Section */}
                <View style={[styles.locationGroup, { zIndex: 20 }]}>
                  <LocationAutocomplete
                    label="Drop Location"
                    placeholder="Search destination — e.g. McLeod Ganj"
                    value={dropLocation}
                    onSelectSuggestion={(name, coords) => {
                      setDropLocation(name);
                      if (coords) setDropCoords(coords);
                    }}
                    dropdownZIndex={30}
                  />
                  <View style={styles.detailInputWrapper}>
                    <Text style={styles.detailLabel}>
                      🏢 Drop Details / Landmark (House / Hotel No.)
                    </Text>
                    <TextInput
                      style={styles.detailInput}
                      placeholder="e.g. Near Hotel Pine View, Room 102"
                      placeholderTextColor="#999999"
                      value={dropDetails}
                      onChangeText={setDropDetails}
                      autoCorrect={false}
                    />
                  </View>
                </View>
              </View>

              <Text style={styles.label}>Select Vehicle</Text>
              <View style={styles.vehicleContainer}>
                <TouchableOpacity
                  style={[
                    styles.vehicleButton,
                    vehicleType === "Bike" && styles.vehicleButtonSelected,
                  ]}
                  onPress={() => setVehicleType("Bike")}
                >
                  <Text
                    style={[
                      styles.vehicleText,
                      vehicleType === "Bike" && styles.vehicleTextSelected,
                    ]}
                  >
                    🏍️ Bike
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[
                    styles.vehicleButton,
                    vehicleType === "Auto" && styles.vehicleButtonSelected,
                  ]}
                  onPress={() => setVehicleType("Auto")}
                >
                  <Text
                    style={[
                      styles.vehicleText,
                      vehicleType === "Auto" && styles.vehicleTextSelected,
                    ]}
                  >
                    🛺 Auto
                  </Text>
                </TouchableOpacity>
              </View>

              <TouchableOpacity
                style={styles.bookButton}
                onPress={handleBookRide}
              >
                <Text style={styles.bookButtonText}>Book a Ride</Text>
              </TouchableOpacity>
            </View>
          </ScrollView>
      </KeyboardAvoidingView>

      <PhoneAuthBottomSheet
        visible={authModalVisible}
        onClose={handleAuthClose}
        onAuthSuccess={handleAuthSuccess}
        hasPendingBooking={!!pendingBooking}
      />
    </View>
  );
}

const MAX_BOOKING_HEIGHT = Dimensions.get("window").height * 0.78;

const styles = StyleSheet.create({
  wrapper: { flex: 1 },
  bookingPanel: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: "flex-end",
  },
  bookingScroll: {
    maxHeight: MAX_BOOKING_HEIGHT,
  },
  mapControls: {
    position: "absolute",
    left: 16,
    right: 16,
    zIndex: 10,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  controlButton: {
    backgroundColor: "#FFFFFF",
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.14,
    shadowRadius: 6,
    elevation: 4,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },
  profileCircleButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#FFFFFF",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.14,
    shadowRadius: 6,
    elevation: 4,
    alignItems: "center",
    justifyContent: "center",
  },
  profileIcon: {
    alignItems: "center",
    justifyContent: "center",
  },
  profileIconHead: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "#111111",
    marginBottom: 2,
  },
  profileIconShoulders: {
    width: 15,
    height: 7,
    borderTopLeftRadius: 8,
    borderTopRightRadius: 8,
    borderBottomLeftRadius: 2,
    borderBottomRightRadius: 2,
    backgroundColor: "#111111",
  },
  profileInitialsText: {
    fontSize: 13,
    fontWeight: "800",
    color: "#111111",
  },
  onlineDot: {
    position: "absolute",
    top: 2,
    right: 2,
    width: 9,
    height: 9,
    borderRadius: 4.5,
    backgroundColor: "#10B981",
    borderWidth: 1.5,
    borderColor: "#FFFFFF",
  },
  controlButtonActive: {
    backgroundColor: "#F0F7FF",
    borderColor: "#007AFF",
    borderWidth: 1,
  },
  controlButtonText: {
    fontSize: 13,
    fontWeight: "700",
    color: "#111111",
  },
  floatingLocationRow: {
    flexDirection: "row",
    justifyContent: "flex-end",
    marginBottom: 10,
  },
  myLocationPill: {
    backgroundColor: "#FFFFFF",
    paddingVertical: 9,
    paddingHorizontal: 14,
    borderRadius: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 6,
    elevation: 5,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },
  scrollContainer: {
    paddingHorizontal: 20,
    paddingTop: 6,
  },
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    padding: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 5,
    // Required so the autocomplete dropdown (position:absolute) is not
    // clipped by the card's borderRadius
    overflow: "visible",
  },
  logo: {
    fontSize: 32,
    fontWeight: "bold",
    textAlign: "center",
    marginBottom: 8,
  },
  tagline: {
    fontSize: 16,
    color: "#666",
    textAlign: "center",
    marginBottom: 30,
  },
  inputContainer: {
    // zIndex lets the autocomplete dropdown float above the vehicle
    // selector and book button that come after it in the flex layout.
    zIndex: 20,
    marginBottom: 20,
  },
  locationGroup: {
    marginBottom: 10,
  },
  detailInputWrapper: {
    marginTop: -8,
    marginBottom: 8,
    backgroundColor: "#F8F9FA",
    borderRadius: 10,
    padding: 10,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    borderLeftWidth: 3,
    borderLeftColor: "#007AFF",
  },
  detailLabel: {
    fontSize: 12,
    fontWeight: "600",
    color: "#555555",
    marginBottom: 6,
  },
  detailInput: {
    backgroundColor: "#FFFFFF",
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    color: "#1a1a1a",
    borderWidth: 1,
    borderColor: "#E2E4E8",
  },
  // Used by the "Select Vehicle" label below the autocomplete inputs
  label: {
    fontSize: 14,
    fontWeight: "600",
    marginBottom: 8,
    color: "#333",
  },
  vehicleContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 30,
  },
  vehicleButton: {
    flex: 1,
    backgroundColor: "#F0F2F5",
    paddingVertical: 15,
    borderRadius: 10,
    alignItems: "center",
    marginHorizontal: 5,
  },
  vehicleButtonSelected: {
    backgroundColor: "#E8F0FE",
    borderColor: "#000",
    borderWidth: 1,
  },
  vehicleText: { fontSize: 16, color: "#555" },
  vehicleTextSelected: { fontWeight: "700", color: "#000" },
  bookButton: {
    backgroundColor: "#000",
    paddingVertical: 16,
    borderRadius: 10,
    alignItems: "center",
  },
  bookButtonText: {
    color: "#FFF",
    fontSize: 18,
    fontWeight: "600",
  },
});
