import { View, Text, StyleSheet, Animated, Pressable, StatusBar, Dimensions } from "react-native";
import { useRouter } from "expo-router";
import React, { useEffect, useRef } from "react";
import { Ionicons } from "@expo/vector-icons";

const { width, height } = Dimensions.get("window");

export default function HomeScreen() {
  const router = useRouter();
  
  // Background blobs
  const blob1 = useRef(new Animated.Value(0)).current;
  const blob2 = useRef(new Animated.Value(0)).current;
  
  // Intro animation
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(30)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 1, duration: 600, useNativeDriver: true }),
      Animated.timing(slideAnim, { toValue: 0, duration: 600, useNativeDriver: true }),
    ]).start();

    const blobLoop = () => {
      Animated.loop(
        Animated.sequence([
          Animated.timing(blob1, { toValue: 1, duration: 4000, useNativeDriver: true }),
          Animated.timing(blob1, { toValue: 0, duration: 4000, useNativeDriver: true }),
        ])
      ).start();
      Animated.loop(
        Animated.sequence([
          Animated.timing(blob2, { toValue: 1, duration: 5500, useNativeDriver: true }),
          Animated.timing(blob2, { toValue: 0, duration: 5500, useNativeDriver: true }),
        ])
      ).start();
    };
    blobLoop();
  }, []);

  const blob1Y = blob1.interpolate({ inputRange: [0, 1], outputRange: [0, -20] });
  const blob2Y = blob2.interpolate({ inputRange: [0, 1], outputRange: [0, 15] });

  return (
    <View style={s.root}>
      <StatusBar barStyle="light-content" />
      <Animated.View style={[s.blob1, { transform: [{ translateY: blob1Y }] }]} />
      <Animated.View style={[s.blob2, { transform: [{ translateY: blob2Y }] }]} />

      <Animated.View style={[s.container, { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }]}>
        <View style={s.header}>
          <Text style={s.greeting}>Good morning,</Text>
          <Text style={s.subGreeting}>How can we help today?</Text>
        </View>

        <View style={s.cardGrid}>
          <Pressable style={s.card} onPress={() => router.push("/(tabs)/doctors")}>
            <View style={[s.iconBox, { backgroundColor: "rgba(59, 130, 246, 0.15)" }]}>
              <Ionicons name="medical" size={32} color="#3B82F6" />
            </View>
            <Text style={s.cardTitle}>Find Doctor</Text>
            <Text style={s.cardDesc}>Search & book appointments directly.</Text>
          </Pressable>

          <Pressable style={s.card} onPress={() => router.push("/(tabs)/questions")}>
            <View style={[s.iconBox, { backgroundColor: "rgba(16, 185, 129, 0.15)" }]}>
              <Ionicons name="chatbubbles" size={32} color="#10B981" />
            </View>
            <Text style={s.cardTitle}>Ask a Question</Text>
            <Text style={s.cardDesc}>Get medical advice from specialists.</Text>
          </Pressable>

          <Pressable style={s.card} onPress={() => router.push("/(tabs)/bookings")}>
            <View style={[s.iconBox, { backgroundColor: "rgba(245, 158, 11, 0.15)" }]}>
              <Ionicons name="calendar-sharp" size={32} color="#F59E0B" />
            </View>
            <Text style={s.cardTitle}>My Bookings</Text>
            <Text style={s.cardDesc}>View your upcoming medical visits.</Text>
          </Pressable>
        </View>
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
  container: {
    flex: 1,
    padding: 24,
    paddingTop: 80,
  },
  header: {
    marginBottom: 32,
  },
  greeting: {
    fontSize: 32,
    fontWeight: "800",
    color: "#FFFFFF",
    letterSpacing: -0.5,
  },
  subGreeting: {
    fontSize: 16,
    color: "#4A6FA5",
    marginTop: 6,
    fontWeight: "500",
  },
  cardGrid: {
    gap: 16,
  },
  card: {
    backgroundColor: "rgba(15, 22, 36, 0.8)",
    borderRadius: 20,
    padding: 24,
    borderWidth: 1,
    borderColor: "#1A2744",
    flexDirection: "column",
  },
  iconBox: {
    width: 60,
    height: 60,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 16,
  },
  cardTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#FFFFFF",
    marginBottom: 8,
  },
  cardDesc: {
    fontSize: 14,
    color: "#94A3B8",
    lineHeight: 20,
  },
});
