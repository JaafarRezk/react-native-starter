import { useEffect, useRef } from "react";
import {
  View,
  Text,
  FlatList,
  Pressable,
  StyleSheet,
  ActivityIndicator,
  Animated,
  Dimensions,
  StatusBar,
} from "react-native";
import { useRouter } from "expo-router";
import { useBookingStore } from "@/store/bookingStore";
import { useAvailableSlots } from "@/hooks/useBookings";
import type { AvailableSlot } from "@/types/booking.types";
import React from "react";
import { Ionicons } from "@expo/vector-icons";

const { width, height } = Dimensions.get("window");

export default function SlotsScreen() {
  const { selectedDoctorId, selectedSlot, setSlot } = useBookingStore();
  const router = useRouter();

  const { data, isLoading, error } = useAvailableSlots({
    doctorId: selectedDoctorId ?? "",
  });

  const slots: AvailableSlot[] = data?.slots ?? [];

  // Background blobs
  const blob1 = useRef(new Animated.Value(0)).current;
  const blob2 = useRef(new Animated.Value(0)).current;

  // UI animations
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;
  const btnScale = useRef(new Animated.Value(1)).current;

  useEffect(() => {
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
  }, []);

  const handleContinue = () => {
    Animated.sequence([
      Animated.spring(btnScale, { toValue: 0.95, useNativeDriver: true }),
      Animated.spring(btnScale, { toValue: 1, useNativeDriver: true }),
    ]).start(() => {
      router.push("/bookings/confirm");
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

  if (isLoading) {
    return (
      <View style={s.root}>
        <ActivityIndicator size="large" color="#4A6FA5" style={{ flex: 1 }} />
      </View>
    );
  }

  if (error) {
    return (
      <View style={s.root}>
        <Text style={s.errText}>Failed to load slots. Please try again.</Text>
      </View>
    );
  }

  return (
    <View style={s.root}>
      <StatusBar barStyle="light-content" />
      <Animated.View
        style={[s.blob1, { transform: [{ translateY: blob1Y }] }]}
      />
      <Animated.View
        style={[s.blob2, { transform: [{ translateY: blob2Y }] }]}
      />

      <Animated.View
        style={[
          s.container,
          { opacity: fadeAnim, transform: [{ translateY: slideAnim }] },
        ]}
      >
        <View style={s.header}>
          <Pressable style={s.backBtn} onPress={() => router.back()}>
            <Ionicons name="arrow-back" size={24} color="#FFFFFF" />
          </Pressable>
          <Text style={s.title}>Choose a slot</Text>
          <View style={{ width: 44 }} />
        </View>

        <FlatList
          data={slots}
          keyExtractor={(item) => item.slotId}
          contentContainerStyle={s.listContent}
          ListEmptyComponent={
            <View style={s.emptyContainer}>
              <Text style={s.emptyEmoji}>📅</Text>
              <Text style={s.empty}>No available slots found</Text>
            </View>
          }
          renderItem={({ item }) => {
            const isSelected = selectedSlot?.slotId === item.slotId;
            return (
              <Pressable
                style={[s.slot, isSelected && s.slotSelected]}
                onPress={() => setSlot(item)}
              >
                <View style={s.slotLeft}>
                  <Text style={[s.time, isSelected && s.selectedTime]}>
                    {item.startTime} – {item.endTime}
                  </Text>
                  <Text style={s.meta}>
                    {item.location.entity_name} · {item.date}
                  </Text>
                </View>
                <Text style={s.price}>{item.price} SYP</Text>
              </Pressable>
            );
          }}
        />

        <Animated.View
          style={{ transform: [{ scale: btnScale }], marginTop: "auto" }}
        >
          <Pressable
            style={[s.btn, !selectedSlot && s.disabled]}
            disabled={!selectedSlot}
            onPress={handleContinue}
          >
            <Text style={s.btnText}>Continue</Text>
            {selectedSlot && (
              <Ionicons name="arrow-forward" size={20} color="#FFFFFF" />
            )}
          </Pressable>
        </Animated.View>
      </Animated.View>
    </View>
  );
}

const s = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: "#080B14",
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
  container: { flex: 1, padding: 20, paddingTop: 60, paddingBottom: 40 },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 24,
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
  },
  title: { fontSize: 24, fontWeight: "700", color: "#FFFFFF" },
  listContent: { paddingBottom: 24 },
  slot: {
    backgroundColor: "rgba(15, 22, 36, 0.8)",
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#1A2744",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  slotSelected: {
    borderColor: "#3B82F6",
    backgroundColor: "rgba(59, 130, 246, 0.15)",
  },
  slotLeft: {
    flex: 1,
    paddingRight: 12,
  },
  time: { fontSize: 16, fontWeight: "600", color: "#FFFFFF" },
  selectedTime: { color: "#60A5FA" },
  meta: { fontSize: 14, color: "#94A3B8", marginTop: 4 },
  price: {
    fontSize: 14,
    color: "#60A5FA",
    fontWeight: "700",
    backgroundColor: "rgba(59, 130, 246, 0.1)",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    overflow: "hidden",
  },
  emptyContainer: { alignItems: "center", marginTop: 60 },
  emptyEmoji: { fontSize: 40, marginBottom: 12 },
  empty: { textAlign: "center", color: "#A0AEC0", fontSize: 16 },
  btn: {
    flexDirection: "row",
    gap: 8,
    backgroundColor: "#3B82F6",
    borderRadius: 16,
    paddingVertical: 18,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 12,
  },
  disabled: { backgroundColor: "#1E3A8A", opacity: 0.5 },
  btnText: {
    color: "#FFF",
    fontWeight: "700",
    fontSize: 16,
    letterSpacing: 0.5,
  },
  errText: {
    color: "#EF4444",
    textAlign: "center",
    marginTop: 100,
    fontSize: 16,
  },
});
