import { useEffect, useRef, useState, useCallback } from "react";
import {
  View,
  Text,
  TextInput,
  Pressable,
  StyleSheet,
  Animated,
  StatusBar,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useVerifyOtp, useResendOtp } from "@/hooks/useAuth";
import React from "react";

const OTP_LENGTH = 6;
const RESEND_SECONDS = 60;

export default function OtpScreen() {
  const { phone } = useLocalSearchParams<{ phone: string }>();
  const [digits, setDigits] = useState<string[]>(Array(OTP_LENGTH).fill(""));
  const [focused, setFocused] = useState(0);
  const [countdown, setCountdown] = useState(RESEND_SECONDS);
  const [hasError, setHasError] = useState(false);

  const inputRefs = useRef<(TextInput | null)[]>([]);
  const router = useRouter();

  const { mutate: verify, isPending } = useVerifyOtp();
  const { mutate: resend, isPending: resending } = useResendOtp();

  // ── Animations ────────────────────────────────────────────
  const headerY = useRef(new Animated.Value(-30)).current;
  const headerOp = useRef(new Animated.Value(0)).current;
  const boxAnims = useRef(
    Array.from({ length: OTP_LENGTH }, () => new Animated.Value(0)),
  ).current;
  const shakeAnim = useRef(new Animated.Value(0)).current;
  const successScale = useRef(new Animated.Value(1)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    // Header entrance
    Animated.parallel([
      Animated.timing(headerY, {
        toValue: 0,
        duration: 600,
        useNativeDriver: true,
      }),
      Animated.timing(headerOp, {
        toValue: 1,
        duration: 600,
        useNativeDriver: true,
      }),
    ]).start();

    // Staggered box entrance
    const stagger = boxAnims.map((anim, i) =>
      Animated.timing(anim, {
        toValue: 1,
        duration: 300,
        delay: 200 + i * 60,
        useNativeDriver: true,
      }),
    );
    Animated.parallel(stagger).start();

    // Pulse on active box
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.05,
          duration: 700,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 700,
          useNativeDriver: true,
        }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, []);

  // Countdown timer
  useEffect(() => {
    if (countdown === 0) return;
    const t = setTimeout(() => setCountdown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [countdown]);

  const shake = () => {
    setHasError(true);
    Animated.sequence([
      Animated.timing(shakeAnim, {
        toValue: 12,
        duration: 55,
        useNativeDriver: true,
      }),
      Animated.timing(shakeAnim, {
        toValue: -12,
        duration: 55,
        useNativeDriver: true,
      }),
      Animated.timing(shakeAnim, {
        toValue: 8,
        duration: 55,
        useNativeDriver: true,
      }),
      Animated.timing(shakeAnim, {
        toValue: -8,
        duration: 55,
        useNativeDriver: true,
      }),
      Animated.timing(shakeAnim, {
        toValue: 0,
        duration: 55,
        useNativeDriver: true,
      }),
    ]).start(() => {
      // Clear all digits on wrong code
      setDigits(Array(OTP_LENGTH).fill(""));
      setFocused(0);
      inputRefs.current[0]?.focus();
      setTimeout(() => setHasError(false), 1500);
    });
  };

  const handleDigit = useCallback(
    (text: string, index: number) => {
      const digit = text.replace(/[^0-9]/g, "").slice(-1);
      const next = [...digits];
      next[index] = digit;
      setDigits(next);
      setHasError(false);

      if (digit && index < OTP_LENGTH - 1) {
        setFocused(index + 1);
        inputRefs.current[index + 1]?.focus();
      }

      // Auto-submit when all filled
      if (digit && index === OTP_LENGTH - 1) {
        const code = next.join("");
        if (code.length === OTP_LENGTH) submit(code);
      }
    },
    [digits],
  );

  const handleKeyPress = useCallback(
    (key: string, index: number) => {
      if (key === "Backspace" && !digits[index] && index > 0) {
        setFocused(index - 1);
        inputRefs.current[index - 1]?.focus();
      }
    },
    [digits],
  );

  const submit = (code?: string) => {
    const finalCode = code ?? digits.join("");
    if (finalCode.length !== OTP_LENGTH) return;

    // Success pulse before API call
    Animated.sequence([
      Animated.spring(successScale, { toValue: 0.97, useNativeDriver: true }),
      Animated.spring(successScale, { toValue: 1, useNativeDriver: true }),
    ]).start();

    verify({ phone: phone ?? "", code: finalCode }, { onError: () => shake() });
  };

  const handleResend = () => {
    if (countdown > 0 || resending) return;
    setDigits(Array(OTP_LENGTH).fill(""));
    setFocused(0);
    setCountdown(RESEND_SECONDS);
    resend(phone ?? "");
    inputRefs.current[0]?.focus();
  };

  const maskedPhone = phone
    ? phone.slice(0, -4).replace(/\d/g, "•") + phone.slice(-4)
    : "";

  return (
    <KeyboardAvoidingView
      style={s.root}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <StatusBar barStyle="light-content" />

      {/* Back button */}
      <Pressable style={s.back} onPress={() => router.back()}>
        <Text style={s.backText}>← Back</Text>
      </Pressable>

      {/* Header */}
      <Animated.View
        style={[
          s.header,
          {
            opacity: headerOp,
            transform: [{ translateY: headerY }],
          },
        ]}
      >
        <View style={s.iconWrap}>
          <Text style={s.icon}>💬</Text>
        </View>
        <Text style={s.title}>Verify your number</Text>
        <Text style={s.subtitle}>
          Code sent to <Text style={s.phoneHighlight}>{maskedPhone}</Text>
        </Text>
      </Animated.View>

      {/* OTP Boxes */}
      <Animated.View
        style={[
          s.boxesWrap,
          {
            transform: [{ translateX: shakeAnim }, { scale: successScale }],
          },
        ]}
      >
        {digits.map((digit, i) => {
          const isFocused = focused === i;
          const isFilled = digit !== "";

          return (
            <Animated.View
              key={i}
              style={[
                {
                  opacity: boxAnims[i],
                  transform: [
                    {
                      translateY: boxAnims[i].interpolate({
                        inputRange: [0, 1],
                        outputRange: [20, 0],
                      }),
                    },
                    isFocused
                      ? { scale: pulseAnim }
                      : { scale: new Animated.Value(1) },
                  ],
                },
              ]}
            >
              <Pressable
                style={[
                  s.box,
                  isFocused && s.boxFocused,
                  isFilled && s.boxFilled,
                  hasError && s.boxError,
                ]}
                onPress={() => {
                  setFocused(i);
                  inputRefs.current[i]?.focus();
                }}
              >
                <TextInput
                  ref={(r) => {
                    inputRefs.current[i] = r;
                  }}
                  style={s.boxInput}
                  value={digit}
                  onChangeText={(t) => handleDigit(t, i)}
                  onKeyPress={({ nativeEvent }) =>
                    handleKeyPress(nativeEvent.key, i)
                  }
                  keyboardType="numeric"
                  maxLength={1}
                  onFocus={() => setFocused(i)}
                  caretHidden
                  selectTextOnFocus
                />
                {isFilled && <Text style={s.boxText}>{digit}</Text>}
                {isFocused && !isFilled && <View style={s.cursor} />}
              </Pressable>
            </Animated.View>
          );
        })}
      </Animated.View>

      {hasError && (
        <Text style={s.errorText}>Incorrect code. Please try again.</Text>
      )}

      {/* Verify button */}
      <View style={s.bottom}>
        <Pressable
          style={[
            s.btn,
            (digits.join("").length < OTP_LENGTH || isPending) && s.btnDisabled,
          ]}
          onPress={() => submit()}
          disabled={digits.join("").length < OTP_LENGTH || isPending}
        >
          <Text style={s.btnText}>
            {isPending ? "Verifying…" : "Verify code"}
          </Text>
        </Pressable>

        {/* Resend */}
        <Pressable
          style={s.resendRow}
          onPress={handleResend}
          disabled={countdown > 0 || resending}
        >
          {countdown > 0 ? (
            <Text style={s.resendDisabled}>
              Resend code in <Text style={s.countdown}>{countdown}s</Text>
            </Text>
          ) : (
            <Text style={s.resendActive}>
              {resending ? "Sending…" : "Resend code"}
            </Text>
          )}
        </Pressable>
      </View>
    </KeyboardAvoidingView>
  );
}

const s = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: "#080B14",
    paddingHorizontal: 28,
    paddingTop: 60,
  },
  back: { marginBottom: 32 },
  backText: { color: "#4A6FA5", fontSize: 16 },
  header: { alignItems: "center", marginBottom: 48 },
  iconWrap: {
    width: 64,
    height: 64,
    borderRadius: 20,
    backgroundColor: "#0F1624",
    borderWidth: 1,
    borderColor: "#1E2D44",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 20,
  },
  icon: { fontSize: 28 },
  title: { fontSize: 26, fontWeight: "800", color: "#FFFFFF", marginBottom: 8 },
  subtitle: { fontSize: 15, color: "#4A6FA5", textAlign: "center" },
  phoneHighlight: { color: "#7AABEB", fontWeight: "600" },
  boxesWrap: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 12,
  },
  box: {
    width: 48,
    height: 58,
    borderRadius: 14,
    backgroundColor: "#0F1624",
    borderWidth: 1.5,
    borderColor: "#1A2744",
    alignItems: "center",
    justifyContent: "center",
  },
  boxFocused: { borderColor: "#1D6EEB", backgroundColor: "#0D1B36" },
  boxFilled: { borderColor: "#2A4A8A", backgroundColor: "#111C30" },
  boxError: { borderColor: "#FF4444", backgroundColor: "#200A0A" },
  boxInput: {
    position: "absolute",
    width: "100%",
    height: "100%",
    opacity: 0,
    color: "transparent",
  },
  boxText: {
    fontSize: 22,
    fontWeight: "700",
    color: "#FFFFFF",
    lineHeight: 26,
  },
  cursor: {
    width: 2,
    height: 22,
    backgroundColor: "#1D6EEB",
    borderRadius: 1,
  },
  errorText: {
    color: "#FF6B6B",
    textAlign: "center",
    fontSize: 14,
    marginBottom: 16,
  },
  bottom: { marginTop: "auto", paddingBottom: 16 },
  btn: {
    backgroundColor: "#1D6EEB",
    borderRadius: 14,
    padding: 16,
    alignItems: "center",
    shadowColor: "#1D6EEB",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.4,
    shadowRadius: 12,
    elevation: 8,
  },
  btnDisabled: { backgroundColor: "#111C30", shadowOpacity: 0 },
  btnText: { color: "#FFFFFF", fontWeight: "700", fontSize: 16 },
  resendRow: { alignItems: "center", marginTop: 20 },
  resendDisabled: { color: "#2E4266", fontSize: 14 },
  countdown: { color: "#4A6FA5", fontWeight: "600" },
  resendActive: { color: "#1D6EEB", fontWeight: "600", fontSize: 14 },
});
