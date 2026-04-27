import { useEffect, useRef, useState } from "react";
import {
  View,
  Text,
  TextInput,
  Pressable,
  StyleSheet,
  Animated,
  Dimensions,
  KeyboardAvoidingView,
  Platform,
  StatusBar,
} from "react-native";
import { useRouter } from "expo-router";
import { useRequestOtp } from "@/hooks/useAuth";
import { useAuthStore } from "@/store/authStore";
import React from "react";

const { width, height } = Dimensions.get("window");

export default function PhoneScreen() {
  const [phone, setPhone] = useState("");
  const router = useRouter();
  const { setPhone: storePhone } = useAuthStore();
  const { mutate, isPending, error } = useRequestOtp();

  // ── Animation values ──────────────────────────────────────
  const logoAnim = useRef(new Animated.Value(0)).current;
  const cardAnim = useRef(new Animated.Value(60)).current;
  const cardOpacity = useRef(new Animated.Value(0)).current;
  const blob1 = useRef(new Animated.Value(0)).current;
  const blob2 = useRef(new Animated.Value(0)).current;
  const shakeAnim = useRef(new Animated.Value(0)).current;
  const btnScale = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    // Staggered entrance
    Animated.sequence([
      Animated.timing(logoAnim, {
        toValue: 1,
        duration: 700,
        useNativeDriver: true,
      }),
      Animated.parallel([
        Animated.spring(cardAnim, {
          toValue: 0,
          tension: 60,
          friction: 10,
          useNativeDriver: true,
        }),
        Animated.timing(cardOpacity, {
          toValue: 1,
          duration: 400,
          useNativeDriver: true,
        }),
      ]),
    ]).start();

    // Floating blobs loop
    const blobLoop = () => {
      Animated.loop(
        Animated.sequence([
          Animated.timing(blob1, {
            toValue: 1,
            duration: 4000,
            useNativeDriver: true,
          }),
          Animated.timing(blob1, {
            toValue: 0,
            duration: 4000,
            useNativeDriver: true,
          }),
        ]),
      ).start();
      Animated.loop(
        Animated.sequence([
          Animated.timing(blob2, {
            toValue: 1,
            duration: 5500,
            useNativeDriver: true,
          }),
          Animated.timing(blob2, {
            toValue: 0,
            duration: 5500,
            useNativeDriver: true,
          }),
        ]),
      ).start();
    };
    blobLoop();
  }, []);

  // Shake on error
  useEffect(() => {
    if (!error) return;
    Animated.sequence([
      Animated.timing(shakeAnim, {
        toValue: 10,
        duration: 60,
        useNativeDriver: true,
      }),
      Animated.timing(shakeAnim, {
        toValue: -10,
        duration: 60,
        useNativeDriver: true,
      }),
      Animated.timing(shakeAnim, {
        toValue: 6,
        duration: 60,
        useNativeDriver: true,
      }),
      Animated.timing(shakeAnim, {
        toValue: -6,
        duration: 60,
        useNativeDriver: true,
      }),
      Animated.timing(shakeAnim, {
        toValue: 0,
        duration: 60,
        useNativeDriver: true,
      }),
    ]).start();
  }, [error]);

  const handleSubmit = () => {
    if (phone.length < 9) return;

    // Button press animation
    Animated.sequence([
      Animated.spring(btnScale, { toValue: 0.95, useNativeDriver: true }),
      Animated.spring(btnScale, { toValue: 1, useNativeDriver: true }),
    ]).start();

    const formatted = phone.startsWith("0")
      ? "+963" + phone.slice(1)
      : phone.startsWith("9")
        ? "+963" + phone
        : phone;

    storePhone(formatted);
    mutate(
      { phone: formatted, lang: "ar" },
      {
        onSuccess: () =>
          router.push({ pathname: "/auth/otp", params: { phone: formatted } }),
      },
    );
  };

  // Blob interpolations
  const blob1Y = blob1.interpolate({
    inputRange: [0, 1],
    outputRange: [0, -20],
  });
  const blob2Y = blob2.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 15],
  });
  const logoY = logoAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [-40, 0],
  });

  return (
    <KeyboardAvoidingView
      style={s.root}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <StatusBar barStyle="light-content" />

      {/* Decorative background blobs */}
      <Animated.View
        style={[s.blob1, { transform: [{ translateY: blob1Y }] }]}
      />
      <Animated.View
        style={[s.blob2, { transform: [{ translateY: blob2Y }] }]}
      />

      {/* Logo / Hero */}
      <Animated.View
        style={[
          s.hero,
          {
            opacity: logoAnim,
            transform: [{ translateY: logoY }],
          },
        ]}
      >
        <View style={s.logoCircle}>
          <Text style={s.logoEmoji}>🏥</Text>
        </View>
        <Text style={s.appName}>طبابتي</Text>
        <Text style={s.tagline}>Healthcare at your fingertips</Text>
      </Animated.View>

      {/* Card */}
      <Animated.View
        style={[
          s.card,
          {
            opacity: cardOpacity,
            transform: [{ translateY: cardAnim }, { translateX: shakeAnim }],
          },
        ]}
      >
        <Text style={s.cardTitle}>Enter your number</Text>
        <Text style={s.cardSub}>
          We'll send a verification code via WhatsApp
        </Text>

        {/* Input */}
        <View style={s.inputRow}>
          <View style={s.flagBox}>
            <Text style={s.flag}>🇸🇾</Text>
            <Text style={s.code}>+963</Text>
          </View>
          <TextInput
            style={s.input}
            placeholder="9X XXX XXXX"
            placeholderTextColor="#4A5568"
            keyboardType="phone-pad"
            value={phone}
            onChangeText={setPhone}
            maxLength={10}
            autoFocus
          />
        </View>

        {error && (
          <Text style={s.errorText}>
            ⚠ Failed to send OTP. Please try again.
          </Text>
        )}

        {/* Submit button */}
        <Animated.View style={{ transform: [{ scale: btnScale }] }}>
          <Pressable
            style={[s.btn, (isPending || phone.length < 9) && s.btnDisabled]}
            onPress={handleSubmit}
            disabled={isPending || phone.length < 9}
          >
            {isPending ? (
              <Text style={s.btnText}>Sending code…</Text>
            ) : (
              <>
                <Text style={s.btnText}>Send OTP</Text>
                <Text style={s.btnArrow}>→</Text>
              </>
            )}
          </Pressable>
        </Animated.View>

        <Text style={s.terms}>
          By continuing you agree to our{" "}
          <Text style={s.termsLink}>Terms & Privacy Policy</Text>
        </Text>
      </Animated.View>
    </KeyboardAvoidingView>
  );
}

const s = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: "#080B14",
    justifyContent: "flex-end",
    paddingBottom: 40,
  },
  blob1: {
    position: "absolute",
    top: -60,
    left: -80,
    width: 280,
    height: 280,
    borderRadius: 140,
    backgroundColor: "#1A3A6B",
    opacity: 0.6,
  },
  blob2: {
    position: "absolute",
    top: 100,
    right: -100,
    width: 220,
    height: 220,
    borderRadius: 110,
    backgroundColor: "#0D2F5E",
    opacity: 0.5,
  },
  hero: {
    alignItems: "center",
    marginBottom: 40,
    paddingHorizontal: 24,
  },
  logoCircle: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: "#0F1E3D",
    borderWidth: 1.5,
    borderColor: "#1E4080",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 14,
  },
  logoEmoji: { fontSize: 32 },
  appName: {
    fontSize: 32,
    fontWeight: "800",
    color: "#FFFFFF",
    letterSpacing: -1,
  },
  tagline: { fontSize: 14, color: "#4A6FA5", marginTop: 4 },
  card: {
    backgroundColor: "#0F1624",
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    padding: 28,
    paddingBottom: 12,
    borderTopWidth: 1,
    borderColor: "#1A2744",
    marginHorizontal: 0,
  },
  cardTitle: {
    fontSize: 22,
    fontWeight: "700",
    color: "#FFFFFF",
    marginBottom: 6,
  },
  cardSub: { fontSize: 14, color: "#4A6FA5", marginBottom: 28, lineHeight: 20 },
  inputRow: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#141D2E",
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#1E2D44",
    marginBottom: 20,
    overflow: "hidden",
  },
  flagBox: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 14,
    paddingVertical: 16,
    borderRightWidth: 1,
    borderRightColor: "#1E2D44",
    gap: 6,
  },
  flag: { fontSize: 20 },
  code: { color: "#7A9CC5", fontSize: 15, fontWeight: "600" },
  input: {
    flex: 1,
    paddingHorizontal: 14,
    paddingVertical: 16,
    fontSize: 18,
    color: "#FFFFFF",
    letterSpacing: 2,
    fontWeight: "600",
  },
  errorText: { color: "#FF6B6B", fontSize: 13, marginBottom: 14 },
  btn: {
    backgroundColor: "#1D6EEB",
    borderRadius: 14,
    padding: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    shadowColor: "#1D6EEB",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.4,
    shadowRadius: 12,
    elevation: 8,
  },
  btnDisabled: { backgroundColor: "#1A2744", shadowOpacity: 0 },
  btnText: { color: "#FFFFFF", fontWeight: "700", fontSize: 16 },
  btnArrow: { color: "#FFFFFF", fontSize: 18, fontWeight: "700" },
  terms: { textAlign: "center", color: "#2E4266", fontSize: 12, marginTop: 20 },
  termsLink: { color: "#4A6FA5" },
});
