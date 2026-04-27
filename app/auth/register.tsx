import { useRef, useState, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  Pressable,
  ScrollView,
  StyleSheet,
  Animated,
  StatusBar,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from "react-native";
import * as ImagePicker from "expo-image-picker";
import { useCompleteRegistration } from "@/hooks/useAuth";
import { useAuthStore } from "@/store/authStore";
import React from "react";

const STEPS = ["Personal", "Details", "Photo"];
const CITIES = ["Damascus", "Aleppo", "Homs", "Latakia", "Hama", "Deir ez-Zor"];

export default function RegisterScreen() {
  const [step, setStep] = useState(0);
  const [username, setUsername] = useState("");
  const [dateOfBirth, setDateOfBirth] = useState("");
  const [gender, setGender] = useState<"male" | "female" | "">("");
  const [city, setCity] = useState("");
  const [image, setImage] = useState<{
    uri: string;
    name: string;
    type: string;
  } | null>(null);

  const phone = useAuthStore((s) => s.phone ?? "");
  const { mutate, isPending, error } = useCompleteRegistration();

  // ── Animations ────────────────────────────────────────────
  const progressAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(0)).current;
  const fadeAnim = useRef(new Animated.Value(1)).current;
  const headerAnim = useRef(new Animated.Value(0)).current;
  const btnAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    Animated.timing(headerAnim, {
      toValue: 1,
      duration: 600,
      useNativeDriver: true,
    }).start();
  }, []);

  // Progress bar animation
  useEffect(() => {
    Animated.spring(progressAnim, {
      toValue: (step + 1) / STEPS.length,
      tension: 60,
      friction: 12,
      useNativeDriver: false,
    }).start();
  }, [step]);

  const goToStep = (next: number) => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: 150,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: next > step ? -30 : 30,
        duration: 150,
        useNativeDriver: true,
      }),
    ]).start(() => {
      setStep(next);
      slideAnim.setValue(next > step ? 30 : -30);
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 250,
          useNativeDriver: true,
        }),
        Animated.timing(slideAnim, {
          toValue: 0,
          duration: 250,
          useNativeDriver: true,
        }),
      ]).start();
    });
  };

  const canProceed = [
    username.trim().length >= 3 && dateOfBirth.trim().length === 10,
    gender !== "" && city !== "",
    true, // photo is optional
  ][step];

  const pickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== "granted") {
      Alert.alert(
        "Permission needed",
        "Allow photo access to add a profile picture.",
      );
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });
    if (!result.canceled && result.assets[0]) {
      const asset = result.assets[0];
      const ext = asset.uri.split(".").pop() ?? "jpg";
      setImage({
        uri: asset.uri,
        name: `profile.${ext}`,
        type: `image/${ext}`,
      });
    }
  };

  const submit = () => {
    Animated.sequence([
      Animated.spring(btnAnim, { toValue: 0.95, useNativeDriver: true }),
      Animated.spring(btnAnim, { toValue: 1, useNativeDriver: true }),
    ]).start();

    mutate({
      phone,
      username,
      gender: gender as "male" | "female",
      city,
      DataofBirth: dateOfBirth,
      ...(image ? { image } : {}),
    });
  };

  const progressWidth = progressAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ["0%", "100%"],
  });

  return (
    <KeyboardAvoidingView
      style={s.root}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <StatusBar barStyle="light-content" />

      {/* Header */}
      <Animated.View
        style={[
          s.header,
          {
            opacity: headerAnim,
            transform: [
              {
                translateY: headerAnim.interpolate({
                  inputRange: [0, 1],
                  outputRange: [-20, 0],
                }),
              },
            ],
          },
        ]}
      >
        <Text style={s.headerTitle}>Create profile</Text>
        <Text style={s.headerSub}>
          Step {step + 1} of {STEPS.length}
        </Text>
      </Animated.View>

      {/* Progress bar */}
      <View style={s.progressTrack}>
        <Animated.View style={[s.progressFill, { width: progressWidth }]} />
      </View>

      {/* Step pills */}
      <View style={s.stepPills}>
        {STEPS.map((label, i) => (
          <View key={i} style={s.pillWrap}>
            <View
              style={[
                s.stepDot,
                i <= step && s.stepDotActive,
                i === step && s.stepDotCurrent,
              ]}
            >
              {i < step ? (
                <Text style={s.checkmark}>✓</Text>
              ) : (
                <Text style={[s.dotNum, i === step && s.dotNumActive]}>
                  {i + 1}
                </Text>
              )}
            </View>
            <Text style={[s.stepLabel, i === step && s.stepLabelActive]}>
              {label}
            </Text>
          </View>
        ))}
      </View>

      {/* Step content */}
      <ScrollView
        contentContainerStyle={s.scroll}
        showsVerticalScrollIndicator={false}
      >
        <Animated.View
          style={{
            opacity: fadeAnim,
            transform: [{ translateX: slideAnim }],
          }}
        >
          {/* ── STEP 0: Personal ─────────────────────── */}
          {step === 0 && (
            <View style={s.stepContent}>
              <Text style={s.stepTitle}>What's your name?</Text>
              <Text style={s.stepDesc}>
                This will be displayed on your profile
              </Text>

              <Text style={s.label}>Username *</Text>
              <TextInput
                style={s.input}
                placeholder="e.g. ahmed_hassan"
                placeholderTextColor="#2E4266"
                value={username}
                onChangeText={setUsername}
                autoFocus
                autoCapitalize="none"
              />

              <Text style={s.label}>Date of birth * (YYYY-MM-DD)</Text>
              <TextInput
                style={s.input}
                placeholder="1995-06-15"
                placeholderTextColor="#2E4266"
                value={dateOfBirth}
                onChangeText={(t) => {
                  // Auto-insert dashes
                  let v = t.replace(/[^0-9]/g, "");
                  if (v.length > 4) v = v.slice(0, 4) + "-" + v.slice(4);
                  if (v.length > 7) v = v.slice(0, 7) + "-" + v.slice(7);
                  setDateOfBirth(v.slice(0, 10));
                }}
                keyboardType="numeric"
                maxLength={10}
              />
            </View>
          )}

          {/* ── STEP 1: Details ──────────────────────── */}
          {step === 1 && (
            <View style={s.stepContent}>
              <Text style={s.stepTitle}>A bit more about you</Text>
              <Text style={s.stepDesc}>
                Helps us personalise your experience
              </Text>

              <Text style={s.label}>Gender *</Text>
              <View style={s.optionRow}>
                {(["male", "female"] as const).map((g) => (
                  <Pressable
                    key={g}
                    style={[s.optionCard, gender === g && s.optionCardActive]}
                    onPress={() => setGender(g)}
                  >
                    <Text style={s.optionEmoji}>
                      {g === "male" ? "👨" : "👩"}
                    </Text>
                    <Text
                      style={[
                        s.optionLabel,
                        gender === g && s.optionLabelActive,
                      ]}
                    >
                      {g.charAt(0).toUpperCase() + g.slice(1)}
                    </Text>
                    {gender === g && (
                      <View style={s.optionCheck}>
                        <Text style={s.optionCheckMark}>✓</Text>
                      </View>
                    )}
                  </Pressable>
                ))}
              </View>

              <Text style={s.label}>City *</Text>
              <View style={s.cityGrid}>
                {CITIES.map((c) => (
                  <Pressable
                    key={c}
                    style={[s.cityChip, city === c && s.cityChipActive]}
                    onPress={() => setCity(c)}
                  >
                    <Text
                      style={[
                        s.cityChipText,
                        city === c && s.cityChipTextActive,
                      ]}
                    >
                      {c}
                    </Text>
                  </Pressable>
                ))}
              </View>
            </View>
          )}

          {/* ── STEP 2: Photo ────────────────────────── */}
          {step === 2 && (
            <View style={s.stepContent}>
              <Text style={s.stepTitle}>Add a photo</Text>
              <Text style={s.stepDesc}>Optional — you can do this later</Text>

              <Pressable style={s.photoPicker} onPress={pickImage}>
                {image ? (
                  <Animated.Image
                    source={{ uri: image.uri }}
                    style={s.photoPreview}
                  />
                ) : (
                  <View style={s.photoPlaceholder}>
                    <Text style={s.photoIcon}>📷</Text>
                    <Text style={s.photoText}>Tap to choose photo</Text>
                    <Text style={s.photoSub}>JPG or PNG, max 5MB</Text>
                  </View>
                )}
              </Pressable>

              {image && (
                <Pressable style={s.removePhoto} onPress={() => setImage(null)}>
                  <Text style={s.removePhotoText}>Remove photo</Text>
                </Pressable>
              )}

              {error && (
                <Text style={s.errorText}>
                  {(error as any)?.response?.data?.message ??
                    "Registration failed. Please try again."}
                </Text>
              )}
            </View>
          )}
        </Animated.View>
      </ScrollView>

      {/* Navigation buttons */}
      <View style={s.navRow}>
        {step > 0 && (
          <Pressable style={s.backBtn} onPress={() => goToStep(step - 1)}>
            <Text style={s.backBtnText}>← Back</Text>
          </Pressable>
        )}

        <Animated.View
          style={[{ flex: 1 }, { transform: [{ scale: btnAnim }] }]}
        >
          {step < STEPS.length - 1 ? (
            <Pressable
              style={[s.nextBtn, !canProceed && s.nextBtnDisabled]}
              onPress={() => canProceed && goToStep(step + 1)}
            >
              <Text style={s.nextBtnText}>Continue →</Text>
            </Pressable>
          ) : (
            <Pressable
              style={[s.nextBtn, isPending && s.nextBtnDisabled]}
              onPress={submit}
              disabled={isPending}
            >
              <Text style={s.nextBtnText}>
                {isPending ? "Creating profile…" : "Complete registration ✓"}
              </Text>
            </Pressable>
          )}
        </Animated.View>
      </View>
    </KeyboardAvoidingView>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: "#080B14", paddingTop: 60 },
  header: { paddingHorizontal: 28, marginBottom: 20 },
  headerTitle: { fontSize: 28, fontWeight: "800", color: "#FFFFFF" },
  headerSub: { fontSize: 14, color: "#4A6FA5", marginTop: 4 },

  progressTrack: {
    height: 3,
    backgroundColor: "#0F1624",
    marginHorizontal: 28,
    borderRadius: 2,
    marginBottom: 20,
  },
  progressFill: {
    height: "100%",
    backgroundColor: "#1D6EEB",
    borderRadius: 2,
  },

  stepPills: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 32,
    marginBottom: 32,
  },
  pillWrap: { alignItems: "center", gap: 6 },
  stepDot: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "#0F1624",
    borderWidth: 1.5,
    borderColor: "#1A2744",
    alignItems: "center",
    justifyContent: "center",
  },
  stepDotActive: { borderColor: "#1D6EEB" },
  stepDotCurrent: { backgroundColor: "#1D6EEB", borderColor: "#1D6EEB" },
  checkmark: { color: "#FFFFFF", fontSize: 14, fontWeight: "700" },
  dotNum: { color: "#2E4266", fontSize: 13, fontWeight: "600" },
  dotNumActive: { color: "#FFFFFF" },
  stepLabel: { fontSize: 11, color: "#2E4266", fontWeight: "500" },
  stepLabelActive: { color: "#7AABEB" },

  scroll: { paddingHorizontal: 28 },
  stepContent: { paddingBottom: 20 },
  stepTitle: {
    fontSize: 22,
    fontWeight: "700",
    color: "#FFFFFF",
    marginBottom: 6,
  },
  stepDesc: {
    fontSize: 14,
    color: "#4A6FA5",
    marginBottom: 28,
    lineHeight: 20,
  },
  label: {
    fontSize: 12,
    color: "#4A6FA5",
    fontWeight: "600",
    marginBottom: 8,
    marginTop: 16,
    textTransform: "uppercase",
    letterSpacing: 0.8,
  },

  input: {
    backgroundColor: "#0F1624",
    borderWidth: 1.5,
    borderColor: "#1A2744",
    borderRadius: 12,
    padding: 14,
    fontSize: 16,
    color: "#FFFFFF",
  },

  optionRow: { flexDirection: "row", gap: 14 },
  optionCard: {
    flex: 1,
    backgroundColor: "#0F1624",
    borderWidth: 1.5,
    borderColor: "#1A2744",
    borderRadius: 14,
    padding: 18,
    alignItems: "center",
    gap: 8,
  },
  optionCardActive: { borderColor: "#1D6EEB", backgroundColor: "#0D1B36" },
  optionEmoji: { fontSize: 32 },
  optionLabel: { fontSize: 15, color: "#4A6FA5", fontWeight: "600" },
  optionLabelActive: { color: "#FFFFFF" },
  optionCheck: {
    position: "absolute",
    top: 10,
    right: 10,
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: "#1D6EEB",
    alignItems: "center",
    justifyContent: "center",
  },
  optionCheckMark: { color: "#FFFFFF", fontSize: 10, fontWeight: "700" },

  cityGrid: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  cityChip: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    backgroundColor: "#0F1624",
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: "#1A2744",
  },
  cityChipActive: { borderColor: "#1D6EEB", backgroundColor: "#0D1B36" },
  cityChipText: { color: "#4A6FA5", fontWeight: "500", fontSize: 14 },
  cityChipTextActive: { color: "#FFFFFF" },

  photoPicker: {
    height: 200,
    backgroundColor: "#0F1624",
    borderRadius: 20,
    borderWidth: 2,
    borderColor: "#1A2744",
    borderStyle: "dashed",
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
  photoPreview: { width: "100%", height: "100%" },
  photoPlaceholder: { alignItems: "center", gap: 10 },
  photoIcon: { fontSize: 40 },
  photoText: { color: "#FFFFFF", fontWeight: "600", fontSize: 16 },
  photoSub: { color: "#2E4266", fontSize: 12 },
  removePhoto: {
    alignSelf: "center",
    marginTop: 12,
    paddingVertical: 6,
    paddingHorizontal: 14,
  },
  removePhotoText: { color: "#FF6B6B", fontSize: 14 },
  errorText: { color: "#FF6B6B", textAlign: "center", marginTop: 16 },

  navRow: {
    flexDirection: "row",
    gap: 12,
    paddingHorizontal: 28,
    paddingBottom: 32,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: "#0F1624",
  },
  backBtn: {
    paddingVertical: 16,
    paddingHorizontal: 18,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#1A2744",
  },
  backBtnText: { color: "#4A6FA5", fontWeight: "600" },
  nextBtn: {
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
  nextBtnDisabled: { backgroundColor: "#111C30", shadowOpacity: 0 },
  nextBtnText: { color: "#FFFFFF", fontWeight: "700", fontSize: 16 },
});
