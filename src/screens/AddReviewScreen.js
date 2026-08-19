import { useEffect, useRef, useState } from "react"
import {
  View,
  Text,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Animated,
  Dimensions,
} from "react-native"
import { Ionicons } from "@expo/vector-icons"
import { LinearGradient } from "expo-linear-gradient"
import { useTheme } from "../hooks"
import { useReview } from "../hooks"
import { useAuth } from "../hooks"
import { useSafeAreaInsets } from "react-native-safe-area-context"
import StarRating from "../components/StarRating"

const { width } = Dimensions.get("window")

const AddReviewScreen = ({ route, navigation }) => {
  const insets = useSafeAreaInsets()
  const { colors } = useTheme()
  const { addReview, loading } = useReview()
  const { user } = useAuth()
  const { recipe } = route.params

  const [rating, setRating] = useState(5)
  const [comment, setComment] = useState("")

  const fadeAnim = useRef(new Animated.Value(0)).current
  const slideAnim = useRef(new Animated.Value(30)).current
  const scaleAnim = useRef(new Animated.Value(0.95)).current

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 800,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        tension: 20,
        friction: 7,
        useNativeDriver: true,
      }),
    ]).start()
  }, [])

  const handleSubmit = async () => {
    if (rating === 0) {
      Alert.alert("ข้อผิดพลาด", "กรุณาให้คะแนน")
      return
    }

    if (!user) {
      Alert.alert("ข้อผิดพลาด", "กรุณาเข้าสู่ระบบก่อนรีวิว")
      return
    }

    try {
      const reviewData = {
        recipeId: recipe.id,
        recipeName: recipe.name,
        recipeImage: recipe.image || null,
        rating: rating,
        comment: comment.trim(),
        userId: user.uid,
        userName: user.displayName || user.email || "ผู้ใช้",
        userEmail: user.email,
      }

      await addReview(reviewData)
      Alert.alert("สำเร็จ", "เพิ่มรีวิวเรียบร้อยแล้ว", [
        {
          text: "ตกลง",
          onPress: () => navigation.goBack(),
        },
      ])
    } catch (error) {
      console.error("Error adding review:", error)
      Alert.alert("ข้อผิดพลาด", "ไม่สามารถเพิ่มรีวิวได้")
    }
  }

  const getRatingText = () => {
    switch (rating) {
      case 5:
        return "ยอดเยี่ยม"
      case 4:
        return "ดีมาก"
      case 3:
        return "ดี"
      case 2:
        return "พอใช้"
      case 1:
        return "ควรปรับปรุง"
      default:
        return "ให้คะแนน"
    }
  }

  return (
    <View style={{ flex: 1 }}>
      <LinearGradient
        colors={colors.gradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={{ position: "absolute", width: "100%", height: "100%" }}
      />

      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"}>
        <View style={{ flex: 1, paddingTop: insets.top }}>
          <Animated.View
            style={{
              opacity: fadeAnim,
              transform: [{ translateY: slideAnim }],
              paddingHorizontal: 24,
              paddingVertical: 20,
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <TouchableOpacity
              onPress={() => navigation.goBack()}
              style={{
                width: 40,
                height: 40,
                borderRadius: 20,
                backgroundColor: colors.card,
                justifyContent: "center",
                alignItems: "center",
                borderWidth: 1,
                borderColor: colors.border,
              }}
            >
              <Ionicons name="arrow-back" size={20} color={colors.text} />
            </TouchableOpacity>

            <View style={{ flex: 1, alignItems: "center" }}>
              <Text
                style={{
                  fontSize: 16,
                  fontWeight: "300",
                  letterSpacing: 6,
                  color: colors.text,
                }}
              >
                เขียนรีวิว
              </Text>
              {/* Decorative dots */}
              <View style={{ flexDirection: "row", marginTop: 8, gap: 6 }}>
                <View style={{ width: 3, height: 3, borderRadius: 1.5, backgroundColor: colors.primary }} />
                <View
                  style={{ width: 3, height: 3, borderRadius: 1.5, backgroundColor: colors.primary, opacity: 0.5 }}
                />
                <View style={{ width: 3, height: 3, borderRadius: 1.5, backgroundColor: colors.primary }} />
              </View>
            </View>

            <View style={{ width: 40 }}>{loading && <ActivityIndicator color={colors.primary} size="small" />}</View>
          </Animated.View>

          <ScrollView
            contentContainerStyle={{ paddingHorizontal: 24, paddingTop: 10, paddingBottom: 40 }}
            showsVerticalScrollIndicator={false}
          >
            <Animated.View
              style={{
                opacity: fadeAnim,
                transform: [{ scale: scaleAnim }],
                backgroundColor: colors.card,
                padding: 24,
                borderRadius: 20,
                marginBottom: 32,
                borderWidth: 1,
                borderColor: colors.border,
                shadowColor: colors.shadow,
                shadowOffset: { width: 0, height: 4 },
                shadowOpacity: 0.08,
                shadowRadius: 12,
                elevation: 3,
              }}
            >
              <View style={{ flexDirection: "row", alignItems: "center", marginBottom: 12 }}>
                <View style={{ width: 30, height: 1, backgroundColor: colors.border }} />
                <Text
                  style={{
                    fontSize: 11,
                    color: colors.textSecondary,
                    letterSpacing: 3,
                    marginHorizontal: 12,
                    fontWeight: "400",
                  }}
                >
                  สูตรอาหาร
                </Text>
                <View style={{ flex: 1, height: 1, backgroundColor: colors.border }} />
              </View>
              <Text
                style={{
                  fontSize: 20,
                  fontWeight: "300",
                  letterSpacing: 2,
                  color: colors.text,
                  textAlign: "center",
                  lineHeight: 28,
                }}
              >
                {recipe.name}
              </Text>
            </Animated.View>

            <Animated.View
              style={{
                opacity: fadeAnim,
                transform: [{ translateY: slideAnim }],
                alignItems: "center",
                marginBottom: 40,
              }}
            >
              <Text
                style={{
                  fontSize: 14,
                  fontWeight: "300",
                  letterSpacing: 4,
                  color: colors.text,
                  marginBottom: 24,
                }}
              >
                ให้คะแนน
              </Text>

              <View
                style={{
                  backgroundColor: colors.card,
                  paddingVertical: 28,
                  paddingHorizontal: 40,
                  borderRadius: 20,
                  borderWidth: 1,
                  borderColor: colors.border,
                  shadowColor: colors.shadow,
                  shadowOffset: { width: 0, height: 4 },
                  shadowOpacity: 0.08,
                  shadowRadius: 12,
                  elevation: 3,
                }}
              >
                <StarRating rating={rating} onRatingChange={setRating} size={36} editable={true} color={colors.primary} />

                <View style={{ alignItems: "center", marginTop: 20 }}>
                  <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
                    <View style={{ width: 20, height: 1, backgroundColor: colors.border }} />
                    <Text
                      style={{
                        fontSize: 13,
                        color: colors.primary,
                        letterSpacing: 2,
                        fontWeight: "400",
                      }}
                    >
                      {getRatingText()}
                    </Text>
                    <View style={{ width: 20, height: 1, backgroundColor: colors.border }} />
                  </View>
                </View>
              </View>
            </Animated.View>

            <Animated.View
              style={{
                opacity: fadeAnim,
                transform: [{ translateY: slideAnim }],
                marginBottom: 32,
              }}
            >
              <Text
                style={{
                  fontSize: 14,
                  fontWeight: "300",
                  letterSpacing: 4,
                  color: colors.text,
                  marginBottom: 16,
                  textAlign: "center",
                }}
              >
                ความคิดเห็น
              </Text>

              <View
                style={{
                  backgroundColor: colors.card,
                  borderRadius: 20,
                  borderWidth: 1,
                  borderColor: colors.border,
                  shadowColor: colors.shadow,
                  shadowOffset: { width: 0, height: 4 },
                  shadowOpacity: 0.08,
                  shadowRadius: 12,
                  elevation: 3,
                  overflow: "hidden",
                }}
              >
                <TextInput
                  value={comment}
                  onChangeText={setComment}
                  placeholder="แบ่งปันประสบการณ์ของคุณ (ไม่บังคับ)..."
                  placeholderTextColor={colors.textSecondary}
                  multiline
                  numberOfLines={8}
                  style={{
                    padding: 20,
                    color: colors.text,
                    fontSize: 15,
                    lineHeight: 24,
                    minHeight: 180,
                    textAlignVertical: "top",
                    fontWeight: "300",
                    letterSpacing: 0.5,
                  }}
                />
              </View>
            </Animated.View>

            <Animated.View
              style={{
                opacity: fadeAnim,
                transform: [{ scale: scaleAnim }],
              }}
            >
              <TouchableOpacity
                onPress={handleSubmit}
                disabled={loading}
                activeOpacity={0.8}
                style={{
                  backgroundColor: loading ? colors.textSecondary : colors.primary,
                  paddingVertical: 20,
                  borderRadius: 16,
                  alignItems: "center",
                  shadowColor: colors.primary,
                  shadowOffset: { width: 0, height: 6 },
                  shadowOpacity: 0.2,
                  shadowRadius: 12,
                  elevation: 5,
                }}
              >
                {loading ? (
                  <ActivityIndicator color="white" />
                ) : (
                  <View style={{ alignItems: "center" }}>
                    <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
                      <Ionicons name="checkmark-circle-outline" size={22} color="white" />
                      <Text
                        style={{
                          color: "white",
                          fontSize: 15,
                          fontWeight: "400",
                          letterSpacing: 4,
                        }}
                      >
                        ส่งรีวิว
                      </Text>
                    </View>
                    {/* Decorative line */}
                    <View
                      style={{
                        width: 40,
                        height: 1,
                        backgroundColor: "rgba(255, 255, 255, 0.4)",
                        marginTop: 8,
                      }}
                    />
                  </View>
                )}
              </TouchableOpacity>
            </Animated.View>

            <View
              style={{
                position: "absolute",
                top: 20,
                left: 24,
                width: 24,
                height: 24,
                borderTopWidth: 1,
                borderLeftWidth: 1,
                borderColor: colors.border,
                opacity: 0.5,
              }}
            />
            <View
              style={{
                position: "absolute",
                bottom: 40,
                right: 24,
                width: 24,
                height: 24,
                borderBottomWidth: 1,
                borderRightWidth: 1,
                borderColor: colors.border,
                opacity: 0.5,
              }}
            />
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </View>
  )
}

export default AddReviewScreen