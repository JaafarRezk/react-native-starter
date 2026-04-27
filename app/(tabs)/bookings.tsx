import { useState, useRef, useEffect } from "react";
import {
  View,
  Text,
  Pressable,
  FlatList,
  StyleSheet,
  ActivityIndicator,
  Animated,
  Dimensions,
  StatusBar,
} from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useAvailableSlots, useCreateBooking } from "@/hooks/useBookings";
import { useBookingStore } from "@/store/bookingStore";
import type { AvailableSlot } from "@/types/booking.types";
import React from "react";

const { width, height } = Dimensions.get("window");

export default function BookingsScreen() {
  const { doctorId } = useLocalSearchParams<{ doctorId: string }>();
  const { selectedSlot, setSlot } = useBookingStore();
  const router = useRouter();

  const { data, isLoading } = useAvailableSlots({ doctorId: doctorId ?? "" });
  const { mutate: createBooking, isPending } = useCreateBooking();

  // Background blobs animation
  const blob1 = useRef(new Animated.Value(0)).current;
  const blob2 = useRef(new Animated.Value(0)).current;

  // UI animation
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(30)).current;
  const btnScale = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    // Component Intro
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 600,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 600,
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

  const book = () => {
    if (!selectedSlot || !doctorId) return;

    Animated.sequence([
      Animated.spring(btnScale, { toValue: 0.95, useNativeDriver: true }),
      Animated.spring(btnScale, { toValue: 1, useNativeDriver: true }),
    ]).start(() => {
      createBooking(
        { doctorId, slotId: selectedSlot.slotId, createdBy: "user" },
        { onSuccess: () => router.push("/(tabs)") },
      );
    });
  };

  if (isLoading) {
    return (
      <View style={s.root}>
        <ActivityIndicator size="large" color="#4A6FA5" style={{ flex: 1 }} />
      </View>
    );
  }

  const slots: AvailableSlot[] = data?.slots ?? [];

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

      <Animated.View
        style={[
          s.content,
          { opacity: fadeAnim, transform: [{ translateY: slideAnim }] },
        ]}
      >
        <Text style={s.heading}>Available Slots</Text>

        <FlatList
          data={slots}
          keyExtractor={(item) => item.slotId}
          contentContainerStyle={s.listContent}
          renderItem={({ item }) => {
            const isSelected = selectedSlot?.slotId === item.slotId;
            return (
              <Pressable
                style={[s.slot, isSelected && s.selected]}
                onPress={() => setSlot(item)}
              >
                <View>
                  <Text style={[s.time, isSelected && s.selectedTime]}>
                    {item.startTime} – {item.endTime}
                  </Text>
                  <Text style={s.detail}>{item.location.entity_name}</Text>
                </View>
                <Text style={s.price}>{item.price} SYP</Text>
              </Pressable>
            );
          }}
          ListEmptyComponent={
            <View style={s.emptyContainer}>
              <Text style={s.emptyEmoji}>🕒</Text>
              <Text style={s.empty}>No slots available for this doctor</Text>
            </View>
          }
        />

        <Animated.View style={{ transform: [{ scale: btnScale }] }}>
          <Pressable
            style={[s.btn, (!selectedSlot || isPending) && s.disabledBtn]}
            onPress={book}
            disabled={!selectedSlot || isPending}
          >
            <Text style={s.btnTxt}>
              {isPending ? "Booking in progress…" : "Confirm Booking"}
            </Text>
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
  content: {
    flex: 1,
    padding: 16,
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
  heading: {
    fontSize: 28,
    fontWeight: "700",
    marginBottom: 20,
    color: "#FFFFFF",
    marginTop: 20,
  },
  listContent: {
    paddingBottom: 20,
  },
  slot: {
    borderWidth: 1,
    borderColor: "#1A2744",
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    backgroundColor: "rgba(15, 22, 36, 0.8)",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  selected: {
    borderColor: "#3B82F6",
    backgroundColor: "rgba(59, 130, 246, 0.15)",
  },
  time: {
    fontSize: 16,
    fontWeight: "600",
    color: "#FFFFFF",
  },
  selectedTime: {
    color: "#60A5FA",
  },
  detail: {
    fontSize: 14,
    color: "#94A3B8",
    marginTop: 6,
  },
  price: {
    fontSize: 15,
    color: "#EF4444",
    fontWeight: "bold",
    backgroundColor: "rgba(239, 68, 68, 0.1)",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    overflow: "hidden",
  },
  btn: {
    backgroundColor: "#3B82F6",
    borderRadius: 16,
    paddingVertical: 18,
    alignItems: "center",
    marginTop: 10,
    shadowColor: "#3B82F6",
    shadowOpacity: 0.4,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
  },
  disabledBtn: {
    backgroundColor: "#1E3A8A",
    opacity: 0.6,
  },
  btnTxt: {
    color: "#FFFFFF",
    fontWeight: "700",
    fontSize: 16,
    letterSpacing: 0.5,
  },
  emptyContainer: { alignItems: "center", marginTop: 60 },
  emptyEmoji: { fontSize: 40, marginBottom: 12 },
  empty: { textAlign: "center", color: "#A0AEC0", fontSize: 16 },
});
