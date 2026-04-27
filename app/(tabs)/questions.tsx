import {
  FlatList,
  View,
  Text,
  Image,
  Pressable,
  StyleSheet,
  ActivityIndicator,
  Animated,
  StatusBar,
  Dimensions,
  TextInput,
  Modal,
  ScrollView,
} from "react-native";
import {
  useQuestionsFeed,
  useSubmitAnswer,
  useCreateQuestion,
  useSpecializationsDropdown,
} from "@/hooks/useQuestions";
import React, { useEffect, useRef, useState } from "react";
import { Ionicons } from "@expo/vector-icons";

const { width, height } = Dimensions.get("window");

export default function QuestionsScreen() {
  const {
    data: feedData,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isLoading,
  } = useQuestionsFeed();
  const { mutate: submitAnswer } = useSubmitAnswer();

  const [askModalVisible, setAskModalVisible] = useState(false);

  // Floating blobs loop
  const blob1 = useRef(new Animated.Value(0)).current;
  const blob2 = useRef(new Animated.Value(0)).current;

  useEffect(() => {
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

  const blob1Y = blob1.interpolate({
    inputRange: [0, 1],
    outputRange: [0, -20],
  });
  const blob2Y = blob2.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 15],
  });

  const questions =
    feedData?.pages.flatMap((p) => p.questions?.data || p.data || p) ?? [];

  return (
    <View style={s.root}>
      <StatusBar barStyle="light-content" />
      <Animated.View
        style={[s.blob1, { transform: [{ translateY: blob1Y }] }]}
      />
      <Animated.View
        style={[s.blob2, { transform: [{ translateY: blob2Y }] }]}
      />

      <View style={s.header}>
        <View
          style={{
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <Text style={s.title}>Q&A Forum</Text>
          <Pressable
            style={s.askButton}
            onPress={() => setAskModalVisible(true)}
          >
            <Ionicons name="add-outline" size={20} color="#FFFFFF" />
            <Text style={s.askBtnText}>Ask Question</Text>
          </Pressable>
        </View>
        <Text style={s.subtitle}>Get answers from verified specialists.</Text>
      </View>

      {isLoading ? (
        <ActivityIndicator size="large" color="#4A6FA5" style={{ flex: 1 }} />
      ) : (
        <FlatList
          data={questions}
          keyExtractor={(item: any) =>
            item.id || item._id || Math.random().toString()
          }
          contentContainerStyle={s.listContent}
          onEndReached={() => hasNextPage && fetchNextPage()}
          onEndReachedThreshold={0.4}
          renderItem={({ item, index }) => (
            <QuestionCard
              question={item}
              onAnswer={submitAnswer}
              index={index}
            />
          )}
          ListFooterComponent={
            isFetchingNextPage ? <ActivityIndicator color="#4A6FA5" /> : null
          }
          ListEmptyComponent={
            <View style={s.emptyContainer}>
              <Ionicons
                name="chatbubble-ellipses-outline"
                size={40}
                color="#4A5568"
                style={{ marginBottom: 12 }}
              />
              <Text style={s.empty}>No questions available yet.</Text>
            </View>
          }
        />
      )}

      {askModalVisible && (
        <AskQuestionModal onClose={() => setAskModalVisible(false)} />
      )}
    </View>
  );
}

function AskQuestionModal({ onClose }: { onClose: () => void }) {
  const [content, setContent] = useState("");
  const [selectedSpec, setSelectedSpec] = useState<string | null>(null);
  const [isUnknown, setIsUnknown] = useState(false);

  const { data: specData, isLoading: specsLoading } =
    useSpecializationsDropdown();
  const { mutate: createQuestion, isPending } = useCreateQuestion();

  const handlePublish = () => {
    if (!content.trim()) return;

    // Based on backend dto requires specializationId [] or unknownId
    // Based on user select
    const payload: any = { content };

    if (isUnknown && specData?.unknownQuestion?.data?._id) {
      payload.unknownId = specData.unknownQuestion.data._id;
    } else if (selectedSpec) {
      payload.specializationId = [selectedSpec];
    } else {
      // neither picked? Wait until they pick one! Return early for now
      return;
    }

    createQuestion(payload, {
      onSuccess: () => {
        onClose();
      },
    });
  };

  const specializations = specData?.specializations?.data || [];
  const unknownOpt = specData?.unknownQuestion?.data;

  return (
    <Modal visible animationType="slide" transparent>
      <View style={s.modalOverlay}>
        <View style={s.modalContent}>
          <View style={s.modalHeader}>
            <Text style={s.modalTitle}>Ask a Question</Text>
            <Pressable onPress={onClose}>
              <Ionicons name="close" size={24} color="#FFFFFF" />
            </Pressable>
          </View>

          <Text style={s.label}>Your Question</Text>
          <TextInput
            style={s.textArea}
            multiline
            placeholder="Describe your symptoms or ask for advice..."
            placeholderTextColor="#4A5568"
            value={content}
            onChangeText={setContent}
            textAlignVertical="top"
          />

          <Text style={s.label}>Choose Specialization</Text>
          {specsLoading ? (
            <ActivityIndicator color="#4A6FA5" />
          ) : (
            <ScrollView
              horizontal
              style={s.specScroll}
              showsHorizontalScrollIndicator={false}
            >
              {unknownOpt && (
                <Pressable
                  onPress={() => {
                    setIsUnknown(true);
                    setSelectedSpec(null);
                  }}
                  style={[s.specBubble, isUnknown && s.specActive]}
                >
                  <Text style={[s.specText, isUnknown && s.specTextActive]}>
                    I don`t know
                  </Text>
                </Pressable>
              )}
              {specializations.map((spec: any) => {
                const isActive = !isUnknown && selectedSpec === spec._id;
                return (
                  <Pressable
                    key={spec._id}
                    onPress={() => {
                      setIsUnknown(false);
                      setSelectedSpec(spec._id);
                    }}
                    style={[s.specBubble, isActive && s.specActive]}
                  >
                    <Text style={[s.specText, isActive && s.specTextActive]}>
                      {spec.name}
                    </Text>
                  </Pressable>
                );
              })}
            </ScrollView>
          )}

          <Pressable
            style={[
              s.publishBtn,
              (!content.trim() || (!selectedSpec && !isUnknown) || isPending) &&
                s.publishBtnDisabled,
            ]}
            onPress={handlePublish}
            disabled={
              !content.trim() || (!selectedSpec && !isUnknown) || isPending
            }
          >
            {isPending ? (
              <ActivityIndicator color="#FFF" />
            ) : (
              <Text style={s.publishBtnText}>Submit Question</Text>
            )}
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

function QuestionCard({
  question,
  onAnswer,
  index,
}: {
  question: any;
  onAnswer: (params: { questionId: string; answer: string }) => void;
  index: number;
}) {
  const slideAnim = useRef(new Animated.Value(50)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleBtn = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 400,
        delay: Math.min(index * 50, 400),
        useNativeDriver: true,
      }),
      Animated.spring(slideAnim, {
        toValue: 0,
        tension: 50,
        friction: 8,
        delay: Math.min(index * 50, 400),
        useNativeDriver: true,
      }),
    ]).start();
  }, [index]);

  const handleAnswer = () => {
    Animated.sequence([
      Animated.spring(scaleBtn, { toValue: 0.9, useNativeDriver: true }),
      Animated.spring(scaleBtn, { toValue: 1.1, useNativeDriver: true }),
      Animated.spring(scaleBtn, { toValue: 1, useNativeDriver: true }),
    ]).start();
    onAnswer({
      questionId: question.id || question._id,
      answer: "Default Answer",
    });
  };

  return (
    <Animated.View
      style={[
        s.card,
        { opacity: fadeAnim, transform: [{ translateY: slideAnim }] },
      ]}
    >
      <View style={s.author}>
        {question.authorImage ? (
          <Image source={{ uri: question.authorImage }} style={s.avatar} />
        ) : (
          <View style={[s.avatar, { backgroundColor: "#1A2744" }]}>
            <Ionicons
              name="person"
              size={20}
              color="#3B82F6"
              style={{ marginTop: 10, alignSelf: "center" }}
            />
          </View>
        )}
        <View>
          <Text style={s.name}>{question.authorName || "Anonymous"}</Text>
          <Text style={s.date}>{question.createdAt || "Just now"}</Text>
        </View>
      </View>
      {question.content && <Text style={s.content}>{question.content}</Text>}
      {question.images && question.images.length > 0 && (
        <Image source={{ uri: question.images[0] }} style={s.image} />
      )}
      <Animated.View
        style={{ alignSelf: "flex-start", transform: [{ scale: scaleBtn }] }}
      >
        <Pressable onPress={handleAnswer} style={s.AnswerBtn}>
          <Text style={s.AnswerTxt}>Ask for clarification / Answer</Text>
        </Pressable>
      </Animated.View>
    </Animated.View>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: "#080B14" },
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
  header: { paddingHorizontal: 16, paddingTop: 60, paddingBottom: 10 },
  title: { fontSize: 28, fontWeight: "800", color: "#FFFFFF" },
  subtitle: { fontSize: 14, color: "#4A6FA5", marginTop: 4, marginBottom: 16 },
  askButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#3B82F6",
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
  },
  askBtnText: { color: "#FFFFFF", fontWeight: "600", marginLeft: 6 },
  listContent: { padding: 16, paddingBottom: 100 },
  card: {
    marginBottom: 16,
    borderRadius: 20,
    backgroundColor: "rgba(15, 22, 36, 0.8)",
    padding: 20,
    borderWidth: 1,
    borderColor: "#1A2744",
  },
  author: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginBottom: 12,
  },
  avatar: { width: 44, height: 44, borderRadius: 22 },
  name: { fontWeight: "600", fontSize: 16, color: "#FFFFFF" },
  date: { fontSize: 12, color: "#4A6FA5" },
  content: { fontSize: 15, lineHeight: 22, marginBottom: 14, color: "#E2E8F0" },
  image: { width: "100%", height: 220, borderRadius: 12, marginBottom: 14 },
  AnswerBtn: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 20,
    backgroundColor: "rgba(59, 130, 246, 0.1)",
    borderWidth: 1,
    borderColor: "rgba(59, 130, 246, 0.2)",
  },
  AnswerTxt: { color: "#60A5FA", fontWeight: "600" },
  emptyContainer: { alignItems: "center", marginTop: 60 },
  empty: { textAlign: "center", color: "#A0AEC0", fontSize: 16 },

  // Modal
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(8, 11, 20, 0.85)",
    justifyContent: "flex-end",
  },
  modalContent: {
    backgroundColor: "#0F1624",
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
    paddingBottom: 40,
    borderWidth: 1,
    borderColor: "#1A2744",
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
  },
  modalTitle: { fontSize: 20, fontWeight: "700", color: "#FFF" },
  label: {
    fontSize: 14,
    color: "#4A6FA5",
    marginBottom: 10,
    fontWeight: "600",
    marginTop: 10,
  },
  textArea: {
    backgroundColor: "rgba(15, 22, 36, 0.8)",
    borderRadius: 16,
    padding: 16,
    color: "#FFF",
    fontSize: 16,
    minHeight: 120,
    borderWidth: 1,
    borderColor: "#1A2744",
  },
  specScroll: { maxHeight: 50, marginBottom: 20, flexGrow: 0 },
  specBubble: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    backgroundColor: "rgba(15, 22, 36, 0.8)",
    borderRadius: 20,
    marginRight: 10,
    borderWidth: 1,
    borderColor: "#1A2744",
    height: 44,
    alignItems: "center",
    justifyContent: "center",
  },
  specActive: { backgroundColor: "#3B82F6", borderColor: "#60A5FA" },
  specText: { color: "#E2E8F0", fontWeight: "500" },
  specTextActive: { color: "#FFF", fontWeight: "700" },
  publishBtn: {
    backgroundColor: "#10B981",
    paddingVertical: 16,
    borderRadius: 16,
    alignItems: "center",
    marginTop: 10,
  },
  publishBtnDisabled: { backgroundColor: "#1A2744" },
  publishBtnText: { color: "#FFF", fontSize: 16, fontWeight: "700" },
});
