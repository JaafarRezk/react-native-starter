import { useEffect, useState, useRef } from "react";
import {
  View,
  Text,
  Pressable,
  StyleSheet,
  ActivityIndicator,
  ScrollView,
  Animated,
  Dimensions,
  StatusBar,
} from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { doctorApi } from "@/services/doctorApi";
import { useBookingStore } from "@/store/bookingStore";
import React from "react";
import { Ionicons } from "@expo/vector-icons";

const { width, height } = Dimensions.get("window");

export default function DoctorDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [doctor, setDoctor] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const { setDoctorId } = useBookingStore();
  const router = useRouter();

  // Background blobs
  const blob1 = useRef(new Animated.Value(0)).current;
  const blob2 = useRef(new Animated.Value(0)).current;

  // UI animations
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;
  const btnScale = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (!id) return;
    doctorApi
      .getDoctorById(id)
      .then((res) => {
        setDoctor(res.data);
        Animated.parallel([
          Animated.timing(fadeAnim, {
            toValue: 1,
            duration: 600,
            useNativeDriver: true,
          }),
          Animated.spring(slideAnim, {
            toValue: 0,
            tension: 50,
            friction: 8,
            useNativeDriver: true,
          }),
        ]).start();
      })
      .catch(console.error)
      .finally(() => setLoading(false));

    // Bg animation loop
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
  }, [id]);

  if (loading) {
    return (
      <View style={s.root}>
        <ActivityIndicator size="large" color="#4A6FA5" style={{ flex: 1 }} />
      </View>
    );
  }

  if (!doctor) {
    return (
      <View style={s.root}>
        <Text style={s.notFoundText}>Doctor not found</Text>
      </View>
    );
  }

  const bookNow = () => {
    Animated.sequence([
      Animated.spring(btnScale, { toValue: 0.95, useNativeDriver: true }),
      Animated.spring(btnScale, { toValue: 1, useNativeDriver: true }),
    ]).start(() => {
      setDoctorId(id!);
      router.push("/doctors/slots");
    });
  };

  const blob1Y = blob1.interpolate({
    inputRange: [0, 1],
    outputRange: [0, -20],
  });
  const blob2Y = blob2.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 15],
  });

  return (
    <View style={s.root}>
      <StatusBar barStyle="light-content" />
      <Animated.View
        style={[s.blob1, { transform: [{ translateY: blob1Y }] }]}
      />
      <Animated.View
        style={[s.blob2, { transform: [{ translateY: blob2Y }] }]}
      />

      <ScrollView contentContainerStyle={s.scrollContent}>
        <Pressable style={s.backBtn} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color="#FFFFFF" />
        </Pressable>

        <Animated.View
          style={[
            s.card,
            { opacity: fadeAnim, transform: [{ translateY: slideAnim }] },
          ]}
        >
          <View style={s.avatarContainer}>
            <Text style={s.avatarEmoji}>👨‍⚕️</Text>
          </View>

          <Text style={s.name}>
            Dr. {doctor.firstName} {doctor.lastName}
          </Text>

          {doctor.specialization && (
            <View style={s.specBadge}>
              <Text style={s.spec}>{doctor.specialization}</Text>
            </View>
          )}

          <View style={s.divider} />

          <Text style={s.sectionTitle}>About</Text>
          <Text style={s.bio}>
            {doctor.bio ||
              "No biography available. This specialist is part of our experienced healthcare team, providing excellent medical care and consultation."}
          </Text>

          <Animated.View
            style={{ transform: [{ scale: btnScale }], marginTop: 30 }}
          >
            <Pressable style={s.btn} onPress={bookNow}>
              <Text style={s.btnText}>Book Appointment</Text>
              <Ionicons name="arrow-forward" size={20} color="#FFFFFF" />
            </Pressable>
          </Animated.View>
        </Animated.View>
      </ScrollView>
    </View>
  );
}

const s = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: "#080B14",
  },
  scrollContent: {
    padding: 20,
    paddingTop: 60,
    flexGrow: 1,
  },
  blob1: {
    position: "absolute",
    top: -60,
    left: -80,
    width: 280,
    height: 280,
    borderRadius: 140,
    backgroundColor: "#1A3A6B",
    opacity: 0.3,
  },
  blob2: {
    position: "absolute",
    top: height / 2,
    right: -100,
    width: 220,
    height: 220,
    borderRadius: 110,
    backgroundColor: "#0D2F5E",
    opacity: 0.25,
  },
  backBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "rgba(15, 22, 36, 0.8)",
    borderWidth: 1,
    borderColor: "#1A2744",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 20,
  },
  card: {
    backgroundColor: "rgba(15, 22, 36, 0.85)",
    borderRadius: 32,
    padding: 24,
    borderWidth: 1,
    borderColor: "#1A2744",
    overflow: "hidden",
    alignItems: "center",
  },
  avatarContainer: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: "#0F1E3D",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 3,
    borderColor: "#1E4080",
    marginBottom: 20,
  },
  avatarEmoji: {
    fontSize: 48,
  },
  name: {
    fontSize: 26,
    fontWeight: "700",
    color: "#FFFFFF",
    marginBottom: 12,
    textAlign: "center",
  },
  specBadge: {
    backgroundColor: "rgba(59, 130, 246, 0.15)",
    paddingVertical: 6,
    paddingHorizontal: 16,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "rgba(59, 130, 246, 0.3)",
    marginBottom: 20,
  },
  spec: {
    fontSize: 15,
    color: "#60A5FA",
    fontWeight: "600",
  },
  divider: {
    width: "100%",
    height: 1,
    backgroundColor: "#1A2744",
    marginVertical: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: "#FFFFFF",
    alignSelf: "flex-start",
    marginBottom: 12,
  },
  bio: {
    fontSize: 15,
    lineHeight: 24,
    color: "#94A3B8",
    textAlign: "left",
    width: "100%",
  },
  btn: {
    flexDirection: "row",
    gap: 8,
    backgroundColor: "#3B82F6",
    borderRadius: 16,
    paddingVertical: 18,
    paddingHorizontal: 32,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#3B82F6",
    shadowOpacity: 0.4,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
  },
  btnText: {
    color: "#FFFFFF",
    fontWeight: "700",
    fontSize: 16,
    letterSpacing: 0.5,
  },
  notFoundText: {
    margin: 24,
    color: "#FFFFFF",
    fontSize: 18,
    textAlign: "center",
    marginTop: 100,
  },
});
