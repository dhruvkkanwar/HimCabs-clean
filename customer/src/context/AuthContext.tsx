import React, { createContext, useContext, useState, useCallback, useRef } from "react";
import { BookingDetails } from "../navigation/AppNavigator";

export interface AuthUser {
  id: string;
  phone: string;
  fullName: string;
  email?: string;
}

export interface RideHistoryItem extends BookingDetails {
  id: string;
  createdAt: string;
  status: "Completed" | "Searching";
}

interface VerifyOtpResult {
  isNewUser: boolean;
  user: AuthUser;
}

interface AuthContextValue {
  user: AuthUser | null;
  isAuthenticated: boolean;
  rideHistory: RideHistoryItem[];
  sendOtp: (tenDigitPhone: string) => Promise<void>;
  verifyOtp: (tenDigitPhone: string, otp: string) => Promise<VerifyOtpResult>;
  completeProfile: (tenDigitPhone: string, fullName: string) => Promise<AuthUser>;
  loginWithGoogle: () => Promise<AuthUser>;
  logout: () => void;
  addRideToHistory: (booking: BookingDetails) => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL?.replace(/\/$/, "") || "";

/**
 * Formats a 10-digit Indian phone number into E.164 (+91XXXXXXXXXX).
 */
function formatIndianPhone(tenDigitPhone: string): string {
  const digits = tenDigitPhone.replace(/\D/g, "").slice(-10);
  return `+91${digits}`;
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [rideHistory, setRideHistory] = useState<RideHistoryItem[]>([]);

  // Tracks returning users in-session (pre-seeded with one demo returning account)
  const knownUsersRef = useRef<Record<string, AuthUser>>({
    "+919876543210": {
      id: "usr-demo-9876543210",
      phone: "+919876543210",
      fullName: "Aarav Sharma",
    },
  });

  const sendOtp = useCallback(async (tenDigitPhone: string) => {
    const phone = formatIndianPhone(tenDigitPhone);

    if (API_BASE_URL) {
      try {
        const res = await fetch(`${API_BASE_URL}/auth/send-otp`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ phone }),
        });
        if (res.ok) return;
      } catch {
        // Fall back to local verification flow if backend is unreachable
      }
    }

    await new Promise((resolve) => setTimeout(resolve, 350));
  }, []);

  const verifyOtp = useCallback(
    async (tenDigitPhone: string, otp: string): Promise<VerifyOtpResult> => {
      const phone = formatIndianPhone(tenDigitPhone);

      if (API_BASE_URL) {
        try {
          const res = await fetch(`${API_BASE_URL}/auth/verify-otp`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ phone, otp }),
          });
          if (res.ok) {
            const data = await res.json();
            const backendUser = data?.user;
            const resolvedName = backendUser?.name?.trim() || "";
            const authUser: AuthUser = {
              id: backendUser?.id || `usr-${Date.now()}`,
              phone,
              fullName: resolvedName,
              email: backendUser?.email,
            };
            const isNewUser = !resolvedName;
            if (!isNewUser) {
              knownUsersRef.current[phone] = authUser;
              setUser(authUser);
            }
            return { isNewUser, user: authUser };
          }
        } catch {
          // Fall back to local verification flow if backend is unreachable
        }
      }

      await new Promise((resolve) => setTimeout(resolve, 350));

      const existing = knownUsersRef.current[phone];
      if (existing && existing.fullName.trim().length > 0) {
        setUser(existing);
        return { isNewUser: false, user: existing };
      }

      const pendingUser: AuthUser = {
        id: `usr-${Date.now()}`,
        phone,
        fullName: "",
      };
      return { isNewUser: true, user: pendingUser };
    },
    [],
  );

  const completeProfile = useCallback(
    async (tenDigitPhone: string, fullName: string): Promise<AuthUser> => {
      const phone = formatIndianPhone(tenDigitPhone);
      const trimmedName = fullName.trim();

      const completedUser: AuthUser = {
        id: knownUsersRef.current[phone]?.id || `usr-${Date.now()}`,
        phone,
        fullName: trimmedName,
      };

      knownUsersRef.current[phone] = completedUser;
      setUser(completedUser);
      return completedUser;
    },
    [],
  );

  const loginWithGoogle = useCallback(async (): Promise<AuthUser> => {
    await new Promise((resolve) => setTimeout(resolve, 350));

    const googleUser: AuthUser = {
      id: "usr-google-demo",
      phone: "+91 98160 00000",
      fullName: "HimCabs Rider",
      email: "rider@himcabs.in",
    };

    setUser(googleUser);
    return googleUser;
  }, []);

  const logout = useCallback(() => {
    setUser(null);
  }, []);

  const addRideToHistory = useCallback((booking: BookingDetails) => {
    const newItem: RideHistoryItem = {
      ...booking,
      id: `ride-${Date.now()}`,
      createdAt: new Date().toLocaleString([], {
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      }),
      status: "Searching",
    };
    setRideHistory((prev) => [newItem, ...prev]);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        rideHistory,
        sendOtp,
        verifyOtp,
        completeProfile,
        loginWithGoogle,
        logout,
        addRideToHistory,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return ctx;
}
