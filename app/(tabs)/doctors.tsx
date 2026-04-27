import { useEffect, useState, useRef } from "react";
import {
  View,
  Text,
  FlatList,
  Pressable,
  StyleSheet,
  ActivityIndicator,
  TextInput,
  Animated,
  StatusBar,
  Dimensions,
} from "react-native";
import { useRouter } from "expo-router";
import { doctorApi } from "@/services/doctorApi";
import React from "react";

interface Doctor {
  _id: string;
  firstName: string;
  lastName: string;
  specialization?: string;
  image?: string;
}

const { width, height } = Dimensions.get("window");

export default function DoctorsScreen() {
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const router = useRouter();

  // Decorative blobs loop
  const blob1 = useRef(new Animated.Value(0)).current;
  const blob2 = useRef(new Animated.Value(0)).current;

  // Intro animations
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(30)).current;

  useEffect(() => {
    // Bg animation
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

  useEffect(() => {
    setLoading(true);
    const fetchFn =
      search.length > 0
        ? () => doctorApi.searchAll({ search })
        : () => doctorApi.getDoctors();

    const timeoutId = setTimeout(() => {
      fetchFn()
        .then((res) => {
          setDoctors(res.data?.doctors ?? res.data ?? []);
          Animated.parallel([
            Animated.timing(fadeAnim, {
              toValue: 1,
              duration: 600,
              useNativeDriver: true,
            }),
            Animated.timing(translateY, {
              toValue: 0,
              duration: 600,
              useNativeDriver: true,
            }),
          ]).start();
        })
        .catch(console.error)
        .finally(() => setLoading(false));
    }, 500);

    return () => clearTimeout(timeoutId);
  }, [search]);

  const filtered = doctors;

  const blob1Y = blob1.interpolate({
    inputRange: [0, 1],
    outputRange: [0, -20],
  });
  const blob2Y = blob2.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 15],
  });

  if (loading) {
    return (
      <View style={s.root}>
        <ActivityIndicator size="large" color="#4A6FA5" style={{ flex: 1 }} />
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

      <Animated.View style={{ opacity: fadeAnim, transform: [{ translateY }] }}>
        <TextInput
          style={s.search}
          placeholder="Search doctors…"
          placeholderTextColor="#4A5568"
          value={search}
          onChangeText={setSearch}
        />
        <FlatList
          data={filtered}
          keyExtractor={(item) => item._id}
          contentContainerStyle={{ paddingBottom: 100 }}
          renderItem={({ item, index }) => (
            <DoctorCard
              item={item}
              index={index}
              onPress={() => router.push(`/doctors/${item._id}`)}
            />
          )}
          ListEmptyComponent={
            <View style={s.emptyContainer}>
              <Text style={s.emptyEmoji}>🩺</Text>
              <Text style={s.empty}>No doctors found</Text>
            </View>
          }
        />
      </Animated.View>
    </View>
  );
}

function DoctorCard({
  item,
  index,
  onPress,
}: {
  item: Doctor;
  index: number;
  onPress: () => void;
}) {
  const scale = useRef(new Animated.Value(1)).current;

  const handlePressIn = () => {
    Animated.spring(scale, { toValue: 0.95, useNativeDriver: true }).start();
  };
  const handlePressOut = () => {
    Animated.spring(scale, { toValue: 1, useNativeDriver: true }).start();
  };

  return (
    <Animated.View style={{ transform: [{ scale }] }}>
      <Pressable
        style={s.card}
        onPress={onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
      >
        <View style={s.cardHeader}>
          <View style={s.avatarContainer}>
            <Text style={s.avatarEmoji}>👨‍⚕️</Text>
          </View>
          <View>
            <Text style={s.name}>
              Dr. {item.firstName} {item.lastName}
            </Text>
            {item.specialization && (
              <Text style={s.spec}>{item.specialization}</Text>
            )}
          </View>
        </View>
        <Text style={s.viewProfile}>View Profile →</Text>
      </Pressable>
    </Animated.View>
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
  search: {
    margin: 16,
    padding: 14,
    backgroundColor: "rgba(15, 22, 36, 0.8)",
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#1A2744",
    color: "#FFFFFF",
    fontSize: 16,
  },
  card: {
    marginVertical: 8,
    marginHorizontal: 16,
    padding: 20,
    backgroundColor: "rgba(15, 22, 36, 0.8)",
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "#1A2744",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
  },
  avatarContainer: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: "#0F1E3D",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1.5,
    borderColor: "#1E4080",
  },
  avatarEmoji: {
    fontSize: 24,
  },
  name: { fontSize: 16, fontWeight: "600", color: "#FFFFFF" },
  spec: { fontSize: 14, color: "#4A6FA5", marginTop: 4 },
  viewProfile: { color: "#60A5FA", fontWeight: "600", fontSize: 14 },
  emptyContainer: { alignItems: "center", marginTop: 60 },
  emptyEmoji: { fontSize: 40, marginBottom: 12 },
  empty: { textAlign: "center", color: "#A0AEC0", fontSize: 16 },
});
