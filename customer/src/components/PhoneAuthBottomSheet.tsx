import React, { useState, useEffect, useRef } from "react";
import {
  Modal,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Pressable,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
  ScrollView,
  Keyboard,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useAuth, AuthUser } from "../context/AuthContext";

type AuthStep = "phone" | "otp" | "profile";

export interface PhoneAuthBottomSheetProps {
  visible: boolean;
  onClose: () => void;
  onAuthSuccess: (user: AuthUser) => void;
  hasPendingBooking?: boolean;
}

const OTP_LENGTH = 6;
const RESEND_SECONDS = 30;

export default function PhoneAuthBottomSheet({
  visible,
  onClose,
  onAuthSuccess,
  hasPendingBooking = false,
}: PhoneAuthBottomSheetProps) {
  const insets = useSafeAreaInsets();
  const { sendOtp, verifyOtp, completeProfile, loginWithGoogle } = useAuth();

  const [step, setStep] = useState<AuthStep>("phone");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [otp, setOtp] = useState("");
  const [fullName, setFullName] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [resendTimer, setResendTimer] = useState(0);
  const [phoneFocused, setPhoneFocused] = useState(false);
  const [nameFocused, setNameFocused] = useState(false);

  const phoneInputRef = useRef<TextInput>(null);
  const otpInputRef = useRef<TextInput>(null);
  const nameInputRef = useRef<TextInput>(null);

  // Reset internal modal flow whenever opened/closed
  useEffect(() => {
    if (visible) {
      setStep("phone");
      setOtp("");
      setFullName("");
      setErrorMessage(null);
      setLoading(false);
      setResendTimer(0);
    } else {
      Keyboard.dismiss();
    }
  }, [visible]);

  // Auto-focus appropriate input on step change
  useEffect(() => {
    if (!visible) return;
    const timer = setTimeout(() => {
      if (step === "phone") phoneInputRef.current?.focus();
      else if (step === "otp") otpInputRef.current?.focus();
      else if (step === "profile") nameInputRef.current?.focus();
    }, 180);
    return () => clearTimeout(timer);
  }, [visible, step]);

  // Countdown for OTP resend
  useEffect(() => {
    if (step !== "otp" || resendTimer <= 0) return;
    const interval = setInterval(() => {
      setResendTimer((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(interval);
  }, [step, resendTimer]);

  const cleanDigits = phoneNumber.replace(/[^0-9]/g, "");
  const isPhoneValid = cleanDigits.length === 10;
  const cleanOtp = otp.replace(/[^0-9]/g, "");
  const isOtpValid = cleanOtp.length === OTP_LENGTH;
  const isNameValid = fullName.trim().length >= 2;

  const handlePhoneChange = (text: string) => {
    const digitsOnly = text.replace(/[^0-9]/g, "").slice(0, 10);
    setPhoneNumber(digitsOnly);
    if (errorMessage) setErrorMessage(null);
  };

  const handleOtpChange = (text: string) => {
    const digitsOnly = text.replace(/[^0-9]/g, "").slice(0, OTP_LENGTH);
    setOtp(digitsOnly);
    if (errorMessage) setErrorMessage(null);
  };

  const handleSendOtp = async () => {
    if (!isPhoneValid || loading) return;
    setLoading(true);
    setErrorMessage(null);
    try {
      await sendOtp(cleanDigits);
      setOtp("");
      setResendTimer(RESEND_SECONDS);
      setStep("otp");
    } catch (err: any) {
      setErrorMessage(err?.message || "Failed to send OTP. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleResendOtp = async () => {
    if (resendTimer > 0 || loading) return;
    setLoading(true);
    setErrorMessage(null);
    try {
      await sendOtp(cleanDigits);
      setOtp("");
      setResendTimer(RESEND_SECONDS);
    } catch (err: any) {
      setErrorMessage(err?.message || "Could not resend OTP.");
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async () => {
    if (!isOtpValid || loading) return;
    setLoading(true);
    setErrorMessage(null);
    try {
      const result = await verifyOtp(cleanDigits, cleanOtp);
      if (result.isNewUser) {
        setStep("profile");
      } else {
        onAuthSuccess(result.user);
      }
    } catch (err: any) {
      setErrorMessage(err?.message || "Invalid OTP. Please check and try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleCompleteProfile = async () => {
    if (!isNameValid || loading) return;
    setLoading(true);
    setErrorMessage(null);
    try {
      const createdUser = await completeProfile(cleanDigits, fullName);
      onAuthSuccess(createdUser);
    } catch (err: any) {
      setErrorMessage(err?.message || "Could not save profile. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleContinue = async () => {
    if (loading) return;
    setLoading(true);
    setErrorMessage(null);
    try {
      const googleUser = await loginWithGoogle();
      onAuthSuccess(googleUser);
    } catch (err: any) {
      setErrorMessage(err?.message || "Google sign-in failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleEditPhone = () => {
    setErrorMessage(null);
    setOtp("");
    setStep("phone");
  };

  const handleDismiss = () => {
    if (loading) return;
    Keyboard.dismiss();
    onClose();
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      statusBarTranslucent
      onRequestClose={handleDismiss}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={styles.overlay}
      >
        <Pressable style={styles.backdrop} onPress={handleDismiss} />

        <View
          style={[
            styles.sheet,
            { paddingBottom: Math.max(insets.bottom, 16) + 12 },
          ]}
        >
          {/* Drag Handle + Close Button */}
          <View style={styles.sheetHeader}>
            <View style={styles.headerSpacer} />
            <View style={styles.dragHandle} />
            <TouchableOpacity
              style={styles.closeButton}
              onPress={handleDismiss}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              accessibilityLabel="Close authentication sheet"
              accessibilityRole="button"
            >
              <Text style={styles.closeButtonText}>✕</Text>
            </TouchableOpacity>
          </View>

          <ScrollView
            bounces={false}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            {step === "phone" && (
              <View style={styles.stepContent}>
                <Text style={styles.title}>Continue with Phone Number</Text>
                <Text style={styles.subtitle}>
                  Enter your mobile number to book your ride or access your account
                </Text>

                <View
                  style={[
                    styles.phoneInputRow,
                    phoneFocused && styles.inputRowFocused,
                  ]}
                >
                  <View style={styles.countryCodeBox}>
                    <Text style={styles.countryCodeText}>+91</Text>
                  </View>
                  <View style={styles.verticalDivider} />
                  <TextInput
                    ref={phoneInputRef}
                    style={styles.phoneInput}
                    placeholder="Enter 10-digit mobile number"
                    placeholderTextColor="#9CA3AF"
                    keyboardType="number-pad"
                    maxLength={10}
                    value={phoneNumber}
                    onChangeText={handlePhoneChange}
                    onFocus={() => setPhoneFocused(true)}
                    onBlur={() => setPhoneFocused(false)}
                    returnKeyType="done"
                    onSubmitEditing={handleSendOtp}
                    editable={!loading}
                  />
                  {cleanDigits.length > 0 && (
                    <TouchableOpacity
                      onPress={() => setPhoneNumber("")}
                      style={styles.clearInlineBtn}
                      hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                    >
                      <Text style={styles.clearInlineText}>✕</Text>
                    </TouchableOpacity>
                  )}
                </View>

                {errorMessage ? (
                  <Text style={styles.errorText}>{errorMessage}</Text>
                ) : null}

                <TouchableOpacity
                  style={[
                    styles.primaryButton,
                    (!isPhoneValid || loading) && styles.primaryButtonDisabled,
                  ]}
                  onPress={handleSendOtp}
                  disabled={!isPhoneValid || loading}
                  activeOpacity={0.85}
                >
                  {loading ? (
                    <ActivityIndicator size="small" color="#FFFFFF" />
                  ) : (
                    <Text
                      style={[
                        styles.primaryButtonText,
                        !isPhoneValid && styles.primaryButtonTextDisabled,
                      ]}
                    >
                      Continue
                    </Text>
                  )}
                </TouchableOpacity>

                <View style={styles.dividerRow}>
                  <View style={styles.dividerLine} />
                  <Text style={styles.dividerText}>or</Text>
                  <View style={styles.dividerLine} />
                </View>

                <TouchableOpacity
                  style={styles.secondaryButton}
                  onPress={handleGoogleContinue}
                  disabled={loading}
                  activeOpacity={0.8}
                >
                  <View style={styles.googleBadge}>
                    <Text style={styles.googleBadgeText}>G</Text>
                  </View>
                  <Text style={styles.secondaryButtonText}>
                    Continue with Google
                  </Text>
                </TouchableOpacity>
              </View>
            )}

            {step === "otp" && (
              <View style={styles.stepContent}>
                <Text style={styles.title}>Verify OTP</Text>
                <View style={styles.otpSubtitleRow}>
                  <Text style={styles.subtitleInline}>
                    Sent to +91 {cleanDigits}
                  </Text>
                  <TouchableOpacity
                    onPress={handleEditPhone}
                    hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                    disabled={loading}
                  >
                    <Text style={styles.editLink}>Edit</Text>
                  </TouchableOpacity>
                </View>

                {/* 6-digit OTP box input with hidden TextInput for seamless auto-focus & SMS autofill */}
                <Pressable
                  style={styles.otpBoxesWrapper}
                  onPress={() => otpInputRef.current?.focus()}
                >
                  <TextInput
                    ref={otpInputRef}
                    style={styles.hiddenOtpInput}
                    value={otp}
                    onChangeText={handleOtpChange}
                    keyboardType="number-pad"
                    maxLength={OTP_LENGTH}
                    textContentType="oneTimeCode"
                    autoComplete="sms-otp"
                    autoFocus
                    editable={!loading}
                    caretHidden
                  />
                  {Array.from({ length: OTP_LENGTH }).map((_, index) => {
                    const digit = cleanOtp[index] || "";
                    const isActive =
                      index === cleanOtp.length ||
                      (cleanOtp.length === OTP_LENGTH &&
                        index === OTP_LENGTH - 1);
                    return (
                      <View
                        key={index}
                        style={[
                          styles.otpBox,
                          digit ? styles.otpBoxFilled : null,
                          isActive ? styles.otpBoxActive : null,
                        ]}
                      >
                        <Text style={styles.otpDigit}>{digit}</Text>
                      </View>
                    );
                  })}
                </Pressable>

                {errorMessage ? (
                  <Text style={styles.errorText}>{errorMessage}</Text>
                ) : null}

                <TouchableOpacity
                  style={[
                    styles.primaryButton,
                    (!isOtpValid || loading) && styles.primaryButtonDisabled,
                  ]}
                  onPress={handleVerifyOtp}
                  disabled={!isOtpValid || loading}
                  activeOpacity={0.85}
                >
                  {loading ? (
                    <ActivityIndicator size="small" color="#FFFFFF" />
                  ) : (
                    <Text
                      style={[
                        styles.primaryButtonText,
                        !isOtpValid && styles.primaryButtonTextDisabled,
                      ]}
                    >
                      Verify & Proceed
                    </Text>
                  )}
                </TouchableOpacity>

                <View style={styles.resendRow}>
                  {resendTimer > 0 ? (
                    <Text style={styles.resendTimerText}>
                      Resend OTP in {resendTimer}s
                    </Text>
                  ) : (
                    <TouchableOpacity
                      onPress={handleResendOtp}
                      disabled={loading}
                    >
                      <Text style={styles.resendLink}>Resend OTP</Text>
                    </TouchableOpacity>
                  )}
                </View>
              </View>
            )}

            {step === "profile" && (
              <View style={styles.stepContent}>
                <Text style={styles.title}>Quick Profile Setup</Text>
                <Text style={styles.subtitle}>
                  Add your full name so your driver knows who to pick up
                </Text>

                <Text style={styles.fieldLabel}>Full Name</Text>
                <View
                  style={[
                    styles.singleInputBox,
                    nameFocused && styles.inputRowFocused,
                  ]}
                >
                  <TextInput
                    ref={nameInputRef}
                    style={styles.singleInput}
                    placeholder="e.g. Priya Verma"
                    placeholderTextColor="#9CA3AF"
                    value={fullName}
                    onChangeText={(text) => {
                      setFullName(text);
                      if (errorMessage) setErrorMessage(null);
                    }}
                    onFocus={() => setNameFocused(true)}
                    onBlur={() => setNameFocused(false)}
                    autoCapitalize="words"
                    autoCorrect={false}
                    returnKeyType="done"
                    onSubmitEditing={handleCompleteProfile}
                    editable={!loading}
                  />
                </View>

                {errorMessage ? (
                  <Text style={styles.errorText}>{errorMessage}</Text>
                ) : null}

                <TouchableOpacity
                  style={[
                    styles.primaryButton,
                    (!isNameValid || loading) && styles.primaryButtonDisabled,
                  ]}
                  onPress={handleCompleteProfile}
                  disabled={!isNameValid || loading}
                  activeOpacity={0.85}
                >
                  {loading ? (
                    <ActivityIndicator size="small" color="#FFFFFF" />
                  ) : (
                    <Text
                      style={[
                        styles.primaryButtonText,
                        !isNameValid && styles.primaryButtonTextDisabled,
                      ]}
                    >
                      {hasPendingBooking
                        ? "Complete & Book Ride"
                        : "Complete Setup"}
                    </Text>
                  )}
                </TouchableOpacity>
              </View>
            )}
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: "flex-end",
  },
  backdrop: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(0, 0, 0, 0.45)",
  },
  sheet: {
    backgroundColor: "#FFFFFF",
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingHorizontal: 20,
    paddingTop: 10,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.12,
    shadowRadius: 12,
    elevation: 16,
  },
  sheetHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 14,
  },
  headerSpacer: {
    width: 30,
  },
  dragHandle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: "#E2E4E8",
  },
  closeButton: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: "#F3F4F6",
    alignItems: "center",
    justifyContent: "center",
  },
  closeButtonText: {
    fontSize: 13,
    fontWeight: "700",
    color: "#374151",
  },
  stepContent: {
    paddingBottom: 4,
  },
  title: {
    fontSize: 22,
    fontWeight: "800",
    color: "#111111",
    marginBottom: 6,
    letterSpacing: -0.3,
  },
  subtitle: {
    fontSize: 14,
    color: "#6B7280",
    lineHeight: 20,
    marginBottom: 20,
  },
  phoneInputRow: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F9FAFB",
    borderWidth: 1,
    borderColor: "#E2E4E8",
    borderRadius: 12,
    height: 54,
    paddingHorizontal: 14,
    marginBottom: 16,
  },
  inputRowFocused: {
    borderColor: "#000000",
    backgroundColor: "#FFFFFF",
  },
  countryCodeBox: {
    paddingRight: 12,
    justifyContent: "center",
  },
  countryCodeText: {
    fontSize: 16,
    fontWeight: "700",
    color: "#111111",
  },
  verticalDivider: {
    width: 1,
    height: 24,
    backgroundColor: "#E2E4E8",
    marginRight: 12,
  },
  phoneInput: {
    flex: 1,
    fontSize: 16,
    fontWeight: "600",
    color: "#111111",
    letterSpacing: 0.4,
    paddingVertical: 0,
  },
  clearInlineBtn: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: "#E5E7EB",
    alignItems: "center",
    justifyContent: "center",
    marginLeft: 8,
  },
  clearInlineText: {
    fontSize: 11,
    fontWeight: "700",
    color: "#4B5563",
  },
  primaryButton: {
    backgroundColor: "#000000",
    borderRadius: 12,
    height: 52,
    alignItems: "center",
    justifyContent: "center",
  },
  primaryButtonDisabled: {
    backgroundColor: "#E5E7EB",
  },
  primaryButtonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "700",
  },
  primaryButtonTextDisabled: {
    color: "#9CA3AF",
  },
  dividerRow: {
    flexDirection: "row",
    alignItems: "center",
    marginVertical: 16,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: "#E5E7EB",
  },
  dividerText: {
    marginHorizontal: 12,
    fontSize: 13,
    fontWeight: "600",
    color: "#9CA3AF",
  },
  secondaryButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E2E4E8",
    borderRadius: 12,
    height: 50,
  },
  googleBadge: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: "#F3F4F6",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 10,
  },
  googleBadgeText: {
    fontSize: 13,
    fontWeight: "800",
    color: "#111111",
  },
  secondaryButtonText: {
    fontSize: 15,
    fontWeight: "600",
    color: "#111111",
  },
  otpSubtitleRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 22,
    gap: 8,
  },
  subtitleInline: {
    fontSize: 14,
    color: "#6B7280",
  },
  editLink: {
    fontSize: 14,
    fontWeight: "700",
    color: "#000000",
    textDecorationLine: "underline",
  },
  otpBoxesWrapper: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 20,
    position: "relative",
  },
  hiddenOtpInput: {
    position: "absolute",
    width: "100%",
    height: "100%",
    opacity: 0.01,
    zIndex: 2,
  },
  otpBox: {
    width: 46,
    height: 54,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: "#E2E4E8",
    backgroundColor: "#F9FAFB",
    alignItems: "center",
    justifyContent: "center",
  },
  otpBoxFilled: {
    borderColor: "#111111",
    backgroundColor: "#FFFFFF",
  },
  otpBoxActive: {
    borderColor: "#000000",
    backgroundColor: "#FFFFFF",
  },
  otpDigit: {
    fontSize: 20,
    fontWeight: "700",
    color: "#111111",
  },
  resendRow: {
    alignItems: "center",
    marginTop: 14,
  },
  resendTimerText: {
    fontSize: 13,
    color: "#9CA3AF",
    fontWeight: "500",
  },
  resendLink: {
    fontSize: 13,
    color: "#000000",
    fontWeight: "700",
  },
  fieldLabel: {
    fontSize: 13,
    fontWeight: "600",
    color: "#374151",
    marginBottom: 8,
  },
  singleInputBox: {
    backgroundColor: "#F9FAFB",
    borderWidth: 1,
    borderColor: "#E2E4E8",
    borderRadius: 12,
    height: 52,
    paddingHorizontal: 14,
    justifyContent: "center",
    marginBottom: 18,
  },
  singleInput: {
    fontSize: 16,
    fontWeight: "500",
    color: "#111111",
    paddingVertical: 0,
  },
  errorText: {
    fontSize: 13,
    color: "#DC2626",
    fontWeight: "500",
    marginBottom: 12,
  },
});
