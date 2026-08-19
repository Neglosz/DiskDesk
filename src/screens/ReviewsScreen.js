import { View, Text, ScrollView, TouchableOpacity, ActivityIndicator, Alert, Animated } from "react-native"
import { Ionicons, MaterialIcons } from "@expo/vector-icons"
import { useTheme } from "../hooks"
import { useReview } from "../hooks"
import { useAuth } from "../hooks"
import { useSafeAreaInsets } from "react-native-safe-area-context"
import { useFocusEffect } from "@react-navigation/native"
import { useState, useCallback, useRef, useEffect } from "react"
import { LinearGradient } from "expo-linear-gradient"

const ReviewsScreen = ({ route, navigation }) => {
  const insets = useSafeAreaInsets()
  const { colors } = useTheme()
  const { reviews, loading, fetchReviewsByRecipe, deleteReview, calculateAverageRating } = useReview()
  const { user } = useAuth()
  const { recipe } = route.params
  const [refreshing, setRefreshing] = useState(false)

  const fadeAnim = useRef(new Animated.Value(0)).current
  const slideAnim = useRef(new Animated.Value(30)).current

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 600,
        useNativeDriver: true,
      }),
    ]).start()
  }, [])

  useFocusEffect(
    useCallback(() => {
      loadReviews()
    }, [recipe.id]),
  )

  const loadReviews = async () => {
    try {
      await fetchReviewsByRecipe(recipe.id)
    } catch (error) {
      console.error("Error loading reviews:", error)
    }
  }

  const handleDeleteReview = (reviewId) => {
    Alert.alert("ลบรีวิว", "คุณต้องการลบรีวิวนี้ใช่หรือไม่?", [
      { text: "ยกเลิก", style: "cancel" },
      {
        text: "ลบ",
        style: "destructive",
        onPress: async () => {
          try {
            await deleteReview(reviewId)
            Alert.alert("สำเร็จ", "ลบรีวิวเรียบร้อยแล้ว")
          } catch (error) {
            Alert.alert("ข้อผิดพลาด", "ไม่สามารถลบรีวิวได้")
          }
        },
      },
    ])
  }

  const StarDisplay = ({ rating, size = 20 }) => {
    return (
      <View style={{ flexDirection: "row", gap: 4 }}>
        {[1, 2, 3, 4, 5].map((star) => (
          <Ionicons
            key={star}
            name={star <= rating ? "star" : star - 0.5 <= rating ? "star-half" : "star-outline"}
            size={size}
            color="#8B7355"
          />
        ))}
      </View>
    )
  }

  const ReviewCard = ({ review, index }) => {
    const isMyReview = user && review.userId === user.uid
    const cardFade = useRef(new Animated.Value(0)).current
    const cardSlide = useRef(new Animated.Value(20)).current

    useEffect(() => {
      Animated.parallel([
        Animated.timing(cardFade, {
          toValue: 1,
          duration: 500,
          delay: index * 100,
          useNativeDriver: true,
        }),
        Animated.timing(cardSlide, {
          toValue: 0,
          duration: 500,
          delay: index * 100,
          useNativeDriver: true,
        }),
      ]).start()
    }, [])

    return (
      <Animated.View
        style={{
          opacity: cardFade,
          transform: [{ translateY: cardSlide }],
          marginBottom: 20,
        }}
      >
        <View
          style={{
            backgroundColor: colors.card,
            borderRadius: 20,
            padding: 20,
            borderWidth: 1,
            borderColor: "rgba(139, 115, 85, 0.1)",
          }}
        >
          {/* Header with user info */}
          <View
            style={{
              flexDirection: "row",
              justifyContent: "space-between",
              alignItems: "flex-start",
              marginBottom: 16,
            }}
          >
            <View style={{ flexDirection: "row", alignItems: "center", flex: 1 }}>
              <View
                style={{
                  width: 48,
                  height: 48,
                  borderRadius: 24,
                  backgroundColor: "rgba(139, 115, 85, 0.08)",
                  justifyContent: "center",
                  alignItems: "center",
                  borderWidth: 1,
                  borderColor: "rgba(139, 115, 85, 0.15)",
                }}
              >
                <Text style={{ fontSize: 18, color: "#8B7355", fontWeight: "600" }}>
                  {(review.userName || 'A').charAt(0).toUpperCase()}
                </Text>
              </View>
              <View style={{ marginLeft: 12, flex: 1 }}>
                <Text
                  style={{
                    fontSize: 16,
                    fontWeight: "600",
                    color: colors.text,
                    letterSpacing: 0.3,
                    marginBottom: 4,
                  }}
                >
                  {review.userName || 'Anonymous'}
                </Text>
                <StarDisplay rating={review.rating} size={16} />
              </View>
            </View>

            {isMyReview && (
              <TouchableOpacity
                onPress={() => handleDeleteReview(review.id)}
                style={{
                  padding: 8,
                  borderRadius: 12,
                  backgroundColor: "rgba(239, 68, 68, 0.08)",
                }}
              >
                <MaterialIcons name="delete-outline" size={20} color="#EF4444" />
              </TouchableOpacity>
            )}
          </View>

          {/* Decorative divider */}
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              marginVertical: 16,
              gap: 8,
            }}
          >
            <View style={{ flex: 1, height: 1, backgroundColor: "rgba(139, 115, 85, 0.1)" }} />
            <View style={{ width: 4, height: 4, borderRadius: 2, backgroundColor: "#8B7355" }} />
            <View style={{ flex: 1, height: 1, backgroundColor: "rgba(139, 115, 85, 0.1)" }} />
          </View>

          {/* Comment */}
          <Text
            style={{
              fontSize: 15,
              color: colors.text,
              lineHeight: 24,
              letterSpacing: 0.2,
            }}
          >
            {review.comment}
          </Text>
        </View>
      </Animated.View>
    )
  }

  const averageRating = calculateAverageRating(reviews)

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <LinearGradient
        colors={colors.gradient || ["#FDFCFB", "#F8F7F4"]}
        style={{ position: "absolute", width: "100%", height: "100%" }}
      />

      <ScrollView
        contentContainerStyle={{ paddingTop: insets.top + 20, paddingBottom: 40 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Elegant Header */}
        <Animated.View
          style={{
            opacity: fadeAnim,
            transform: [{ translateY: slideAnim }],
            paddingHorizontal: 24,
            marginBottom: 30,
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
              marginBottom: 20,
              borderWidth: 1,
              borderColor: "rgba(139, 115, 85, 0.1)",
            }}
          >
            <Ionicons name="arrow-back" size={22} color={colors.text} />
          </TouchableOpacity>

          <Text
            style={{
              fontSize: 13,
              color: colors.textSecondary,
              letterSpacing: 3,
              marginBottom: 8,
              fontWeight: "400",
            }}
          >
            รีวิว
          </Text>
          <Text
            style={{
              fontSize: 28,
              fontWeight: "300",
              color: colors.text,
              letterSpacing: 1,
              marginBottom: 20,
            }}
          >
            {recipe.name}
          </Text>

          {/* Decorative line */}
          <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
            <View style={{ width: 40, height: 1, backgroundColor: "#8B7355" }} />
            <View style={{ width: 3, height: 3, borderRadius: 1.5, backgroundColor: "#8B7355" }} />
            <View style={{ width: 3, height: 3, borderRadius: 1.5, backgroundColor: "#8B7355" }} />
            <View style={{ width: 3, height: 3, borderRadius: 1.5, backgroundColor: "#8B7355" }} />
          </View>
        </Animated.View>

        {/* Rating Summary Card */}
        {reviews.length > 0 && (
          <Animated.View
            style={{
              opacity: fadeAnim,
              paddingHorizontal: 24,
              marginBottom: 30,
            }}
          >
            <View
              style={{
                backgroundColor: colors.card,
                borderRadius: 24,
                padding: 32,
                alignItems: "center",
                borderWidth: 1,
                borderColor: "rgba(139, 115, 85, 0.1)",
              }}
            >
              {/* Concentric circles decoration */}
              <View
                style={{
                  position: "absolute",
                  top: 20,
                  right: 20,
                  width: 60,
                  height: 60,
                  justifyContent: "center",
                  alignItems: "center",
                }}
              >
                <View
                  style={{
                    position: "absolute",
                    width: 60,
                    height: 60,
                    borderRadius: 30,
                    borderWidth: 1,
                    borderColor: "rgba(139, 115, 85, 0.08)",
                  }}
                />
                <View
                  style={{
                    position: "absolute",
                    width: 40,
                    height: 40,
                    borderRadius: 20,
                    borderWidth: 1,
                    borderColor: "rgba(139, 115, 85, 0.12)",
                  }}
                />
              </View>

              <Text
                style={{
                  fontSize: 56,
                  fontWeight: "200",
                  color: colors.text,
                  letterSpacing: 2,
                  marginBottom: 12,
                }}
              >
                {averageRating}
              </Text>
              <StarDisplay rating={Number.parseFloat(averageRating)} size={24} />
              <View
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  marginTop: 16,
                  gap: 6,
                }}
              >
                <View style={{ width: 20, height: 1, backgroundColor: "rgba(139, 115, 85, 0.3)" }} />
                <Text
                  style={{
                    fontSize: 13,
                    color: colors.textSecondary,
                    letterSpacing: 1,
                  }}
                >
                  จาก {reviews.length} รีวิว
                </Text>
                <View style={{ width: 20, height: 1, backgroundColor: "rgba(139, 115, 85, 0.3)" }} />
              </View>
            </View>
          </Animated.View>
        )}

        {/* Write Review Button */}
        <Animated.View
          style={{
            opacity: fadeAnim,
            paddingHorizontal: 24,
            marginBottom: 30,
          }}
        >
          <TouchableOpacity
            onPress={() => navigation.navigate("AddReview", { recipe })}
            style={{
              backgroundColor: "#8B7355",
              paddingVertical: 16,
              borderRadius: 16,
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "center",
              gap: 10,
            }}
          >
            <Ionicons name="create-outline" size={20} color="white" />
            <Text
              style={{
                color: "white",
                fontSize: 15,
                fontWeight: "500",
                letterSpacing: 1,
              }}
            >
              เขียนรีวิว
            </Text>
          </TouchableOpacity>
        </Animated.View>

        {/* Reviews List */}
        <View style={{ paddingHorizontal: 24 }}>
          {loading && reviews.length === 0 ? (
            <View style={{ paddingTop: 60, alignItems: "center" }}>
              <ActivityIndicator size="large" color="#8B7355" />
              <Text
                style={{
                  fontSize: 14,
                  color: colors.textSecondary,
                  marginTop: 16,
                  letterSpacing: 0.5,
                }}
              >
                กำลังโหลด...
              </Text>
            </View>
          ) : reviews.length === 0 ? (
            <View style={{ paddingTop: 60, alignItems: "center" }}>
              <View
                style={{
                  width: 100,
                  height: 100,
                  borderRadius: 50,
                  backgroundColor: "rgba(139, 115, 85, 0.05)",
                  justifyContent: "center",
                  alignItems: "center",
                  marginBottom: 24,
                  borderWidth: 1,
                  borderColor: "rgba(139, 115, 85, 0.1)",
                }}
              >
                <Ionicons name="chatbubbles-outline" size={48} color="#8B7355" />
              </View>
              <Text
                style={{
                  fontSize: 20,
                  color: colors.text,
                  fontWeight: "300",
                  letterSpacing: 1,
                  marginBottom: 8,
                }}
              >
                ยังไม่มีรีวิว
              </Text>
              <Text
                style={{
                  fontSize: 14,
                  color: colors.textSecondary,
                  letterSpacing: 0.5,
                }}
              >
                เป็นคนแรกที่แบ่งปันความคิดเห็น
              </Text>
            </View>
          ) : (
            <>
              <View
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  marginBottom: 20,
                  gap: 8,
                }}
              >
                <Text
                  style={{
                    fontSize: 13,
                    color: colors.textSecondary,
                    letterSpacing: 2,
                  }}
                >
                  ความคิดเห็นทั้งหมด
                </Text>
                <View style={{ flex: 1, height: 1, backgroundColor: "rgba(139, 115, 85, 0.1)" }} />
              </View>
              {reviews.map((review, index) => (
                <ReviewCard key={review.id} review={review} index={index} />
              ))}
            </>
          )}
        </View>
      </ScrollView>
    </View>
  )
}

export default ReviewsScreen