import {
  View,
  Text,
  Pressable,
  StyleSheet,
  ActivityIndicator,
} from "react-native";
import { useRouter } from "expo-router";
import { useBookingStore } from "@/store/bookingStore";
import { useCreateBooking } from "@/hooks/useBookings";
import React from "react";

export default function ConfirmBookingScreen() {
  const { selectedSlot, selectedDoctorId, reset } = useBookingStore();
  const { mutate, isPending, error } = useCreateBooking();
  const router = useRouter();

  if (!selectedSlot || !selectedDoctorId) {
    return (
      <View style={s.center}>
        <Text>No slot selected.</Text>
        <Pressable onPress={() => router.back()} style={s.back}>
          <Text style={{ color: "#7F77DD" }}>Go back</Text>
        </Pressable>
      </View>
    );
  }

  const confirm = () => {
    mutate({
      doctorId: selectedDoctorId,
      slotId: selectedSlot.slotId,
      createdBy: "user",
    });
  };

  return (
    <View style={s.container}>
      <Text style={s.title}>Confirm booking</Text>

      <View style={s.card}>
        <Row label="Date" value={selectedSlot.date} />
        <Row label="Day" value={selectedSlot.dayOfWeek} />
        <Row
          label="Time"
          value={`${selectedSlot.startTime} – ${selectedSlot.endTime}`}
        />
        <Row label="Duration" value={`${selectedSlot.duration} min`} />
        <Row label="Price" value={`${selectedSlot.price} SYP`} />
        <Row label="Location" value={selectedSlot.location.entity_name} />
        <Row label="Address" value={selectedSlot.location.address} />
      </View>

      {error && (
        <Text style={s.err}>
          {(error as any)?.response?.data?.message ??
            "Booking failed. Try again."}
        </Text>
      )}

      <View style={s.actions}>
        <Pressable
          style={s.cancelBtn}
          onPress={() => {
            reset();
            router.back();
          }}
        >
          <Text style={s.cancelText}>Cancel</Text>
        </Pressable>
        <Pressable
          style={[s.confirmBtn, isPending && s.disabled]}
          onPress={confirm}
          disabled={isPending}
        >
          {isPending ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={s.confirmText}>Confirm</Text>
          )}
        </Pressable>
      </View>
    </View>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <View style={s.row}>
      <Text style={s.rowLabel}>{label}</Text>
      <Text style={s.rowValue}>{value}</Text>
    </View>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: "#f5f5f5" },
  center: { flex: 1, alignItems: "center", justifyContent: "center" },
  back: { marginTop: 12 },
  title: { fontSize: 22, fontWeight: "500", marginBottom: 20 },
  card: { backgroundColor: "#fff", borderRadius: 12, padding: 16, gap: 12 },
  row: { flexDirection: "row", justifyContent: "space-between" },
  rowLabel: { color: "#888", fontSize: 14 },
  rowValue: {
    fontWeight: "500",
    fontSize: 14,
    maxWidth: "60%",
    textAlign: "right",
  },
  actions: { flexDirection: "row", gap: 12, marginTop: 32 },
  cancelBtn: {
    flex: 1,
    padding: 14,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#ccc",
    alignItems: "center",
  },
  cancelText: { color: "#555", fontWeight: "500" },
  confirmBtn: {
    flex: 2,
    padding: 14,
    borderRadius: 8,
    backgroundColor: "#7F77DD",
    alignItems: "center",
  },
  confirmText: { color: "#fff", fontWeight: "500", fontSize: 16 },
  disabled: { opacity: 0.6 },
  err: { color: "#E24B4A", textAlign: "center", marginTop: 12 },
});
