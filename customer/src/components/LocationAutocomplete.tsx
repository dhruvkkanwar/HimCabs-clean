/**
 * LocationAutocomplete
 *
 * High-performance, local-first location search for Himachal Pradesh.
 *
 * Key features:
 *  - 0ms Instant Response: Curated offline Himachal Pradesh dataset (cities,
 *    transit hubs, temples, tourist attractions, and towns).
 *  - On-Focus Quick Picks: Instantly shows top popular HP hubs (Dharamshala,
 *    McLeod Ganj, Shimla, Manali, etc.) when the input is tapped.
 *  - Instant Keystroke Search: Fast in-memory filtering responds from the
 *    very first character with zero network delay.
 *  - Background Photon Fallback: If query >= 3 characters, asynchronously
 *    supplements with OSM/Photon results for granular addresses.
 *  - Clear button (✕) for rapid resetting.
 *  - Safe dropdown stacking with custom dropdownZIndex.
 */

import React, {
  useState,
  useEffect,
  useRef,
  useCallback,
} from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
  Keyboard,
} from "react-native";

import {
  HPLocation,
  searchHPLocations,
} from "../data/hpLocations";

// ─── Types ────────────────────────────────────────────────────────────────────

export interface LocationCoords {
  latitude: number;
  longitude: number;
}

export interface Suggestion {
  id: string;
  primaryName: string;
  secondaryName: string;
  fullName: string;
  coords: LocationCoords;
  category?: string;
  isPopular?: boolean;
}

export interface LocationAutocompleteProps {
  label: string;
  placeholder: string;
  value: string;
  onSelectSuggestion: (name: string, coords?: LocationCoords) => void;
  dropdownZIndex?: number;
}

interface PhotonFeature {
  geometry: {
    type: "Point";
    coordinates: [number, number]; // [longitude, latitude]
  };
  properties: {
    osm_id?: number;
    name?: string;
    city?: string;
    district?: string;
    county?: string;
    state?: string;
    street?: string;
  };
}

interface PhotonResponse {
  type: "FeatureCollection";
  features: PhotonFeature[];
}

// ─── Constants ────────────────────────────────────────────────────────────────

const PHOTON_URL = "https://photon.komoot.io/api/";
const HP_BBOX = "75.5,30.3,79.1,33.3";
const DEBOUNCE_MS = 350;
const MIN_PHOTON_QUERY_LENGTH = 3;

const HP_STATE_NAMES = new Set([
  "Himachal Pradesh",
  "Himachal  Pradesh",
]);

// ─── Helpers ──────────────────────────────────────────────────────────────────

function hpLocationToSuggestion(loc: HPLocation): Suggestion {
  return {
    id: loc.id,
    primaryName: loc.primaryName,
    secondaryName: loc.secondaryName,
    fullName: loc.fullName,
    coords: { latitude: loc.latitude, longitude: loc.longitude },
    category: loc.category,
    isPopular: loc.isPopular,
  };
}

function photonFeatureToSuggestion(feature: PhotonFeature, index: number): Suggestion {
  const p = feature.properties;
  const primary = p.name ?? p.street ?? "Unknown location";

  const breadcrumbParts: string[] = [];
  if (p.city && p.city !== primary) breadcrumbParts.push(p.city);
  else if (p.district && p.district !== primary) breadcrumbParts.push(p.district);
  if (p.county && p.county !== primary && !breadcrumbParts.includes(p.county)) {
    breadcrumbParts.push(p.county);
  }
  breadcrumbParts.push("HP");

  const secondary = breadcrumbParts.join(", ");
  const fullName = secondary ? `${primary}, ${secondary}` : primary;
  const [lng, lat] = feature.geometry.coordinates;

  return {
    id: `osm-${p.osm_id ?? index}-${lat}-${lng}`,
    primaryName: primary,
    secondaryName: secondary,
    fullName,
    coords: { latitude: lat, longitude: lng },
  };
}

// ─── Component ────────────────────────────────────────────────────────────────

export default function LocationAutocomplete({
  label,
  placeholder,
  value,
  onSelectSuggestion,
  dropdownZIndex = 10,
}: LocationAutocompleteProps) {
  const [query, setQuery] = useState(value);
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [loading, setLoading] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);

  const fetchIdRef = useRef(0);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Sync internal query when parent updates value
  useEffect(() => {
    setQuery(value);
  }, [value]);

  useEffect(() => {
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, []);

  // ── Background Photon fetch for unindexed local street addresses ──────────────
  const fetchPhotonFallback = useCallback(
    async (text: string, currentLocalResults: Suggestion[]) => {
      const currentFetchId = ++fetchIdRef.current;
      setLoading(true);

      try {
        const params = new URLSearchParams({
          q: text,
          limit: "6",
          bbox: HP_BBOX,
          lang: "en",
        });

        const response = await fetch(`${PHOTON_URL}?${params.toString()}`);
        if (!response.ok) return;

        const data: PhotonResponse = await response.json();
        if (currentFetchId !== fetchIdRef.current) return;

        const hpFeatures = (data.features || []).filter((f) => {
          const state = f.properties.state ?? "";
          return HP_STATE_NAMES.has(state) || !state;
        });

        const photonSuggestions = hpFeatures.map((f, i) =>
          photonFeatureToSuggestion(f, i),
        );

        // Merge: keep local matches first, append new unique photon places
        const existingNames = new Set(
          currentLocalResults.map((s) => s.primaryName.toLowerCase()),
        );
        const filteredPhoton = photonSuggestions.filter(
          (p) => !existingNames.has(p.primaryName.toLowerCase()),
        );

        const combined = [...currentLocalResults, ...filteredPhoton].slice(0, 8);
        if (combined.length > 0) {
          setSuggestions(combined);
          setShowDropdown(true);
        }
      } catch {
        // Silently ignore background network errors; user already has local matches
      } finally {
        if (currentFetchId === fetchIdRef.current) setLoading(false);
      }
    },
    [],
  );

  // ── Keystroke handler (instant local search + background photon) ─────────────
  const handleChangeText = useCallback(
    (text: string) => {
      setQuery(text);
      onSelectSuggestion(text);

      if (debounceRef.current) clearTimeout(debounceRef.current);

      const trimmed = text.trim();

      if (!trimmed) {
        // Empty query: do not open dropdown
        setSuggestions([]);
        setShowDropdown(false);
        setLoading(false);
        return;
      }

      // 1. Instant local HP search (0ms)
      const localMatches = searchHPLocations(trimmed, 6).map(
        hpLocationToSuggestion,
      );
      setSuggestions(localMatches);
      setShowDropdown(localMatches.length > 0);

      // 2. If length >= 3, trigger debounced background fetch for deep street names
      if (trimmed.length >= MIN_PHOTON_QUERY_LENGTH) {
        debounceRef.current = setTimeout(() => {
          fetchPhotonFallback(trimmed, localMatches);
        }, DEBOUNCE_MS);
      } else {
        setLoading(false);
      }
    },
    [fetchPhotonFallback, onSelectSuggestion],
  );

  // ── Focus handler: only re-open dropdown if query already has text ───────────
  const handleFocus = useCallback(() => {
    const trimmed = query.trim();
    if (trimmed) {
      const localMatches = searchHPLocations(trimmed, 6).map(
        hpLocationToSuggestion,
      );
      setSuggestions(localMatches);
      setShowDropdown(localMatches.length > 0);
    } else {
      setSuggestions([]);
      setShowDropdown(false);
    }
  }, [query]);

  // ── Clear text handler: resets query and closes dropdown ─────────────────────
  const handleClear = useCallback(() => {
    setQuery("");
    onSelectSuggestion("");
    setSuggestions([]);
    setShowDropdown(false);
    setLoading(false);
    if (debounceRef.current) clearTimeout(debounceRef.current);
  }, [onSelectSuggestion]);

  // ── Selection handler ────────────────────────────────────────────────────────
  const handleSelect = useCallback(
    (suggestion: Suggestion) => {
      setQuery(suggestion.fullName);
      onSelectSuggestion(suggestion.fullName, suggestion.coords);
      setSuggestions([]);
      setShowDropdown(false);
      Keyboard.dismiss();
    },
    [onSelectSuggestion],
  );

  // ── Blur handler ─────────────────────────────────────────────────────────────
  const handleBlur = useCallback(() => {
    setTimeout(() => setShowDropdown(false), 200);
  }, []);

  return (
    <View style={[styles.wrapper, { zIndex: dropdownZIndex }]}>
      <Text style={styles.label}>{label}</Text>

      <View style={styles.inputRow}>
        <TextInput
          style={styles.input}
          placeholder={placeholder}
          placeholderTextColor="#AAAAAA"
          value={query}
          onFocus={handleFocus}
          onChangeText={handleChangeText}
          onBlur={handleBlur}
          autoCorrect={false}
          autoCapitalize="words"
          returnKeyType="search"
        />

        {loading && (
          <ActivityIndicator style={styles.spinner} size="small" color="#007AFF" />
        )}

        {query.length > 0 && !loading && (
          <TouchableOpacity
            style={styles.clearButton}
            onPress={handleClear}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <Text style={styles.clearButtonText}>✕</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Dropdown with instant suggestions */}
      {showDropdown && suggestions.length > 0 && (
        <View style={styles.dropdown}>
          <View style={styles.dropdownHeader}>
            <Text style={styles.dropdownHeaderText}>
              📍 Suggested Locations
            </Text>
          </View>

          <ScrollView
            keyboardShouldPersistTaps="handled"
            nestedScrollEnabled={true}
            style={styles.dropdownScroll}
          >
            {suggestions.map((item, index) => (
              <TouchableOpacity
                key={item.id}
                style={[
                  styles.suggestionRow,
                  index < suggestions.length - 1 && styles.suggestionRowBorder,
                ]}
                onPress={() => handleSelect(item)}
                activeOpacity={0.7}
              >
                <View
                  style={[
                    styles.pinDot,
                    item.isPopular && styles.pinDotPopular,
                  ]}
                />
                <View style={styles.suggestionText}>
                  <View style={styles.nameRow}>
                    <Text style={styles.primaryName} numberOfLines={1}>
                      {item.primaryName}
                    </Text>
                    {item.category && (
                      <View style={styles.categoryBadge}>
                        <Text style={styles.categoryBadgeText}>
                          {item.category}
                        </Text>
                      </View>
                    )}
                  </View>
                  {item.secondaryName.length > 0 && (
                    <Text style={styles.secondaryName} numberOfLines={1}>
                      {item.secondaryName}
                    </Text>
                  )}
                </View>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      )}
    </View>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  wrapper: {
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    fontWeight: "600",
    marginBottom: 8,
    color: "#333",
  },
  inputRow: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F0F2F5",
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#E4E6EB",
  },
  input: {
    flex: 1,
    padding: 15,
    fontSize: 15,
    color: "#1a1a1a",
  },
  spinner: {
    marginRight: 12,
  },
  clearButton: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    justifyContent: "center",
    alignItems: "center",
  },
  clearButtonText: {
    fontSize: 14,
    color: "#888888",
    fontWeight: "600",
  },
  dropdown: {
    position: "absolute",
    top: "100%",
    left: 0,
    right: 0,
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#E4E6EB",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 10,
    elevation: 8,
    maxHeight: 280,
    zIndex: 999,
    overflow: "hidden",
    marginTop: 4,
  },
  dropdownHeader: {
    backgroundColor: "#F8F9FA",
    paddingVertical: 7,
    paddingHorizontal: 14,
    borderBottomWidth: 1,
    borderBottomColor: "#EEEEEE",
  },
  dropdownHeaderText: {
    fontSize: 11,
    fontWeight: "700",
    color: "#666666",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  dropdownScroll: {
    maxHeight: 240,
  },
  suggestionRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 11,
    paddingHorizontal: 14,
  },
  suggestionRowBorder: {
    borderBottomWidth: 1,
    borderBottomColor: "#F0F2F5",
  },
  pinDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "#007AFF",
    marginRight: 12,
    marginLeft: 2,
    flexShrink: 0,
  },
  pinDotPopular: {
    backgroundColor: "#FF9500",
  },
  suggestionText: {
    flex: 1,
  },
  nameRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  primaryName: {
    fontSize: 14,
    fontWeight: "600",
    color: "#1a1a1a",
    flex: 1,
  },
  categoryBadge: {
    backgroundColor: "#EBF3FF",
    borderRadius: 4,
    paddingHorizontal: 6,
    paddingVertical: 2,
    marginLeft: 6,
  },
  categoryBadgeText: {
    fontSize: 10,
    fontWeight: "600",
    color: "#0066CC",
  },
  secondaryName: {
    fontSize: 12,
    color: "#888888",
    marginTop: 2,
  },
});
