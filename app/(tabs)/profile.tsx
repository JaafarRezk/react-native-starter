import { useEffect, useRef } from "react";
import {
  View,
  Text,
  Pressable,
  StyleSheet,
  Alert,
  Animated,
  Dimensions,
  StatusBar,
} from "react-native";
import { useAuthStore } from "@/store/authStore";
import { useLogout } from "@/hooks/useAuth";
import React from "react";

const { width, height } = Dimensions.get("window");

export default function ProfileScreen() {
  const { userId } = useAuthStore();
  const { mutate: logout, isPending } = useLogout();

  // Background blobs
  const blob1 = useRef(new Animated.Value(0)).current;
  const blob2 = useRef(new Animated.Value(0)).current;

  // Intro animations
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(30)).current;
  const btnScale = useRef(new Animated.Value(1)).current;

  useEffect(() => {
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

  const confirmLogout = () => {
    Animated.sequence([
      Animated.spring(btnScale, { toValue: 0.95, useNativeDriver: true }),
      Animated.spring(btnScale, { toValue: 1, useNativeDriver: true }),
    ]).start();

    Alert.alert("Logout", "Are you sure you want to logout?", [
      { text: "Cancel", style: "cancel" },
      { text: "Logout", style: "destructive", onPress: () => logout() },
    ]);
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

      <Animated.View
        style={[
          s.container,
          { opacity: fadeAnim, transform: [{ translateY: slideAnim }] },
        ]}
      >
        <View style={s.profileHeader}>
          <View style={s.avatar}>
            <Text style={s.avatarText}>👤</Text>
          </View>
          <Text style={s.greeting}>My Profile</Text>
        </View>

        <View style={s.card}>
          <Text style={s.label}>User ID</Text>
          <Text style={s.value} selectable>
            {userId ?? "—"}
          </Text>
        </View>

        <Animated.View
          style={{ transform: [{ scale: btnScale }], marginTop: "auto" }}
        >
          <Pressable
            style={[s.btn, isPending && s.disabled]}
            onPress={confirmLogout}
            disabled={isPending}
          >
            <Text style={s.btnText}>
              {isPending ? "Logging out…" : "Logout"}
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
    paddingBottom: 40,
  },
  profileHeader: {
    alignItems: "center",
    marginTop: 40,
    marginBottom: 40,
  },
  avatar: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: "#0F1E3D",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: "#1E4080",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
  avatarText: { fontSize: 44 },
  greeting: {
    color: "#FFFFFF",
    fontSize: 24,
    fontWeight: "700",
    marginTop: 16,
  },
  card: {
    backgroundColor: "rgba(15, 22, 36, 0.8)",
    borderRadius: 20,
    padding: 24,
    borderWidth: 1,
    borderColor: "#1A2744",
    marginBottom: 24,
  },
  label: {
    fontSize: 14,
    color: "#4A6FA5",
    marginBottom: 8,
    fontWeight: "600",
  },
  value: {
    fontSize: 16,
    color: "#E2E8F0",
    fontWeight: "500",
  },
  btn: {
    backgroundColor: "rgba(239, 68, 68, 0.1)",
    borderWidth: 1,
    borderColor: "rgba(239, 68, 68, 0.3)",
    borderRadius: 16,
    paddingVertical: 18,
    alignItems: "center",
  },
  disabled: { opacity: 0.5 },
  btnText: {
    color: "#EF4444",
    fontWeight: "700",
    fontSize: 16,
    letterSpacing: 0.5,
  },
});
