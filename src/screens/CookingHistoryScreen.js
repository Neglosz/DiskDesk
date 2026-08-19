import { View, Text, FlatList, TouchableOpacity, Image, ActivityIndicator, Alert, Animated } from "react-native"
import { Ionicons } from "@expo/vector-icons"
import { useTheme } from "../hooks"
import { useCookingHistory } from "../hooks"
import { useSafeAreaInsets } from "react-native-safe-area-context"
import { useFocusEffect } from "@react-navigation/native"
import { useCallback, useRef, useEffect } from "react"
import { menuData } from "../data/menuData"
import { LinearGradient } from "expo-linear-gradient"

const HistoryItem = ({ item, index, colors, navigation, onDelete, getRecipeImage, formatDate, getStatusColor }) => {
  const fadeAnim = useRef(new Animated.Value(0)).current
  const slideAnim = useRef(new Animated.Value(30)).current

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 600,
        delay: index * 100,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 600,
        delay: index * 100,
        useNativeDriver: true,
      }),
    ]).start()
  }, [])

  return (
    <Animated.View
      style={{
        opacity: fadeAnim,
        transform: [{ translateY: slideAnim }],
        marginHorizontal: 20,
        marginBottom: 20,
      }}
    >
      <View
        style={{
          backgroundColor: colors.card,
          borderRadius: 20,
          overflow: "hidden",
          borderWidth: 1,
          borderColor: colors.border,
        }}
      >
        {/* Decorative corner marks */}
        <View
          style={{
            position: "absolute",
            top: 12,
            left: 12,
            width: 20,
            height: 20,
            borderTopWidth: 1.5,
            borderLeftWidth: 1.5,
            borderColor: colors.primary + "30",
            zIndex: 1,
          }}
        />
        <View
          style={{
            position: "absolute",
            bottom: 12,
            right: 12,
            width: 20,
            height: 20,
            borderBottomWidth: 1.5,
            borderRightWidth: 1.5,
            borderColor: colors.primary + "30",
            zIndex: 1,
          }}
        />

        {/* Image with gradient overlay */}
        <View style={{ position: "relative" }}>
          <Image source={getRecipeImage(item)} style={{ width: "100%", height: 200 }} resizeMode="cover" />
          <LinearGradient
            colors={["transparent", "rgba(0,0,0,0.3)"]}
            style={{
              position: "absolute",
              bottom: 0,
              left: 0,
              right: 0,
              height: 80,
            }}
          />
          {/* Status badge on image */}
          <View
            style={{
              position: "absolute",
              top: 16,
              right: 16,
              flexDirection: "row",
              alignItems: "center",
              backgroundColor: "rgba(255, 255, 255, 0.95)",
              paddingHorizontal: 12,
              paddingVertical: 6,
              borderRadius: 20,
              borderWidth: 1,
              borderColor: getStatusColor(item.status) + "30",
            }}
          >
            <View
              style={{
                width: 6,
                height: 6,
                borderRadius: 3,
                backgroundColor: getStatusColor(item.status),
                marginRight: 6,
              }}
            />
            <Text
              style={{
                fontSize: 11,
                color: getStatusColor(item.status),
                fontWeight: "600",
                letterSpacing: 0.5,
              }}
            >
              {item.status}
            </Text>
          </View>
        </View>

        {/* Content */}
        <View style={{ padding: 20 }}>
          {/* Recipe name */}
          <Text
            style={{
              fontSize: 20,
              fontWeight: "300",
              color: colors.text,
              letterSpacing: 1,
              marginBottom: 12,
            }}
          >
            {item.recipeName}
          </Text>

          {/* Divider with dots */}
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              marginBottom: 12,
            }}
          >
            <View style={{ flex: 1, height: 1, backgroundColor: colors.border }} />
            <View
              style={{
                width: 4,
                height: 4,
                borderRadius: 2,
                backgroundColor: colors.primary,
                marginHorizontal: 8,
              }}
            />
            <View style={{ flex: 1, height: 1, backgroundColor: colors.border }} />
          </View>

          {/* Date and rating */}
          <View
            style={{
              flexDirection: "row",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: item.note ? 12 : 0,
            }}
          >
            <View style={{ flexDirection: "row", alignItems: "center" }}>
              <Ionicons name="calendar-outline" size={14} color={colors.textSecondary} />
              <Text
                style={{
                  marginLeft: 6,
                  fontSize: 12,
                  color: colors.textSecondary,
                  letterSpacing: 0.5,
                }}
              >
                {formatDate(item.cookedAt)}
              </Text>
            </View>
            {item.rating && (
              <View style={{ flexDirection: "row", alignItems: "center" }}>
                {[...Array(5)].map((_, i) => (
                  <Ionicons
                    key={i}
                    name={i < item.rating ? "star" : "star-outline"}
                    size={14}
                    color="#D4A574"
                    style={{ marginLeft: 2 }}
                  />
                ))}
              </View>
            )}
          </View>

          {/* Note */}
          {item.note && (
            <View
              style={{
                backgroundColor: colors.inputBackground,
                padding: 12,
                borderRadius: 12,
                borderLeftWidth: 2,
                borderLeftColor: colors.primary,
              }}
            >
              <Text
                style={{
                  fontSize: 13,
                  color: colors.textSecondary,
                  fontStyle: "italic",
                  lineHeight: 20,
                  letterSpacing: 0.3,
                }}
              >
                "{item.note}"
              </Text>
            </View>
          )}
        </View>

        {/* Action buttons */}
        <View
          style={{
            flexDirection: "row",
            borderTopWidth: 1,
            borderTopColor: colors.border,
          }}
        >
          <TouchableOpacity
            onPress={() => {
              const recipe = menuData.find((r) => r.id === item.recipeId)
              const recipeImage = recipe ? recipe.image : item.recipeImage || item.photo
              navigation.navigate("DetailMenu", {
                menuItem: {
                  id: item.recipeId,
                  name: item.recipeName,
                  image: recipeImage,
                },
              })
            }}
            style={{
              flex: 1,
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "center",
              paddingVertical: 16,
            }}
          >
            <Ionicons name="book-outline" size={18} color={colors.primary} />
            <Text
              style={{
                marginLeft: 8,
                color: colors.primary,
                fontWeight: "500",
                letterSpacing: 0.5,
              }}
            >
              ดูสูตร
            </Text>
          </TouchableOpacity>
          <View style={{ width: 1, backgroundColor: colors.border }} />
          <TouchableOpacity
            onPress={() => onDelete(item.id)}
            style={{
              flex: 1,
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "center",
              paddingVertical: 16,
            }}
          >
            <Ionicons name="trash-outline" size={18} color={colors.error} />
            <Text
              style={{
                marginLeft: 8,
                color: colors.error,
                fontWeight: "500",
                letterSpacing: 0.5,
              }}
            >
              ลบ
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </Animated.View>
  )
}

const CookingHistoryScreen = ({ navigation }) => {
  const insets = useSafeAreaInsets()
  const { colors } = useTheme()
  const { history, loading, deleteHistory, fetchHistory } = useCookingHistory()

  useFocusEffect(
    useCallback(() => {
      fetchHistory()
    }, []),
  )

  const getStatusColor = (status) => {
    switch (status) {
      case "เสร็จแล้ว":
        return colors.success
      case "กำลังทำ":
        return colors.warning
      case "ยังไม่ได้ทำ":
        return colors.textSecondary
      default:
        return colors.textSecondary
    }
  }

  const handleDelete = (historyId) => {
    Alert.alert("ลบประวัติ", "คุณต้องการลบประวัติการทำอาหารนี้ใช่หรือไม่?", [
      { text: "ยกเลิก", style: "cancel" },
      {
        text: "ลบ",
        style: "destructive",
        onPress: async () => {
          try {
            await deleteHistory(historyId)
          } catch (error) {
            Alert.alert("ข้อผิดพลาด", "ไม่สามารถลบประวัติได้")
          }
        },
      },
    ])
  }

  const formatDate = (timestamp) => {
    if (!timestamp) return "ไม่ระบุวันที่"
    const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp)
    return date.toLocaleDateString("th-TH", {
      year: "numeric",
      month: "long",
      day: "numeric",
    })
  }

  const getRecipeImage = (item) => {
    if (item.photo) {
      return { uri: item.photo }
    }
    if (item.recipeImage && typeof item.recipeImage === "string") {
      return { uri: item.recipeImage }
    }
    if (item.recipeId) {
      const recipe = menuData.find((r) => r.id === item.recipeId)
      if (recipe && recipe.image) {
        return typeof recipe.image === "string" ? { uri: recipe.image } : recipe.image
      }
    }
    return require("../../assets/icon.png")
  }

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: colors.background }}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    )
  }

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
        <View
          style={{
            paddingTop: insets.top + 16,
            paddingBottom: 16,
            paddingHorizontal: 20,
            backgroundColor: colors.background + "F0",
            borderBottomWidth: 1,
            borderBottomColor: colors.border,
          }}
        >
          <View
            style={{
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
                  fontSize: 18,
                  fontWeight: "300",
                  color: colors.text,
                  letterSpacing: 4,
                }}
              >
                ประวัติการทำอาหาร
              </Text>
              <View
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  marginTop: 4,
                }}
              >
                <View
                  style={{
                    width: 3,
                    height: 3,
                    borderRadius: 1.5,
                    backgroundColor: colors.primary,
                  }}
                />
                <View
                  style={{
                    width: 3,
                    height: 3,
                    borderRadius: 1.5,
                    backgroundColor: colors.primary,
                    marginHorizontal: 6,
                  }}
                />
                <View
                  style={{
                    width: 3,
                    height: 3,
                    borderRadius: 1.5,
                    backgroundColor: colors.primary,
                  }}
                />
              </View>
            </View>

            <View style={{ width: 40 }} />
          </View>
        </View>

        {/* Content */}
        {history.length === 0 ? (
          <View
            style={{
              flex: 1,
              justifyContent: "center",
              alignItems: "center",
              padding: 40,
            }}
          >
            {/* Decorative circles */}
            <View
              style={{
                width: 120,
                height: 120,
                borderRadius: 60,
                borderWidth: 1,
                borderColor: colors.border,
                justifyContent: "center",
                alignItems: "center",
                marginBottom: 24,
              }}
            >
              <View
                style={{
                  width: 80,
                  height: 80,
                  borderRadius: 40,
                  borderWidth: 1,
                  borderColor: colors.border,
                  justifyContent: "center",
                  alignItems: "center",
                  backgroundColor: colors.inputBackground,
                }}
              >
                <Ionicons name="time-outline" size={40} color={colors.primary} />
              </View>
            </View>

            <Text
              style={{
                fontSize: 18,
                fontWeight: "300",
                color: colors.text,
                letterSpacing: 2,
                marginBottom: 12,
                textAlign: "center",
              }}
            >
              ยังไม่มีประวัติการทำอาหาร
            </Text>

            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                marginVertical: 8,
              }}
            >
              <View style={{ width: 30, height: 1, backgroundColor: colors.border }} />
              <View
                style={{
                  width: 4,
                  height: 4,
                  borderRadius: 2,
                  backgroundColor: colors.primary,
                  marginHorizontal: 8,
                }}
              />
              <View style={{ width: 30, height: 1, backgroundColor: colors.border }} />
            </View>

            <Text
              style={{
                fontSize: 13,
                color: colors.textSecondary,
                letterSpacing: 0.5,
                textAlign: "center",
                lineHeight: 20,
              }}
            >
              เมื่อคุณทำอาหารตามสูตร{"\n"}ประวัติจะแสดงที่นี่
            </Text>
          </View>
        ) : (
          <FlatList
            data={history}
            renderItem={({ item, index }) => (
              <HistoryItem
                item={item}
                index={index}
                colors={colors}
                navigation={navigation}
                onDelete={handleDelete}
                getRecipeImage={getRecipeImage}
                formatDate={formatDate}
                getStatusColor={getStatusColor}
              />
            )}
            keyExtractor={(item, index) => item.id || `history-item-${index}`}
            contentContainerStyle={{
              paddingTop: 20,
              paddingBottom: insets.bottom + 100,
            }}
            showsVerticalScrollIndicator={false}
          />
        )}
    </View>
  )
}

export default CookingHistoryScreen