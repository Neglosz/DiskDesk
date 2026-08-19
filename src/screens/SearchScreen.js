import { ScrollView, View, TextInput, FlatList, TouchableOpacity, Image, Text, Animated } from "react-native"
import { useSafeAreaInsets } from "react-native-safe-area-context"
import { Ionicons } from "@expo/vector-icons"
import { menuData } from "../data/menuData"
import { useTheme, useRecipe, useAuth, useReview } from "../hooks"
import { useState, useEffect, useRef, useCallback } from "react"
import { getRatingStats } from "../utils/ratingUtils"
import { LinearGradient } from "expo-linear-gradient"
import { useFocusEffect } from "@react-navigation/native"

const SearchScreen = ({ navigation }) => {
  const insets = useSafeAreaInsets()
  const { colors } = useTheme()
  const { recipes } = useRecipe()
  const { user } = useAuth()
  const { reviews, fetchAllReviews } = useReview()
  const [searchQuery, setSearchQuery] = useState("")
  const [ratingStats, setRatingStats] = useState({})
  const fadeAnim = useRef(new Animated.Value(0)).current

  useFocusEffect(
    useCallback(() => {
      fadeAnim.setValue(0)
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 600,
        useNativeDriver: true,
      }).start()

      // Fetch reviews ทุกครั้งที่เข้าหน้า
      fetchAllReviews()
    }, [])
  )

  // รวมข้อมูล static + Firestore (เฉพาะสูตร public หรือของตัวเอง)
  const publicRecipes = recipes.filter((recipe) => recipe.isPublic === true || recipe.userId === user?.uid)
  const allMenuData = [...menuData, ...publicRecipes]

  // คำนวณ rating stats
  useEffect(() => {
    if (reviews && allMenuData.length > 0) {
      const stats = getRatingStats(allMenuData, reviews)
      setRatingStats(stats)
    }
  }, [reviews, recipes])

  // กรองเมนูตามคำค้นหา
  const filteredMenuData = allMenuData.filter(
    (item) =>
      item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (item.region && item.region.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (item.description && item.description.toLowerCase().includes(searchQuery.toLowerCase())),
  )

  const renderMenuItem = ({ item }) => {
    const rating = ratingStats[item.id] || { average: 0, count: 0 }
    const hasReviews = rating.count > 0

    return (
      <TouchableOpacity
        style={{
          backgroundColor: colors.card,
          borderRadius: 2,
          margin: 8,
          flex: 1,
          maxWidth: '48%',
          overflow: "hidden",
          borderWidth: 1,
          borderColor: colors.border,
        }}
        onPress={() => navigation.navigate("DetailMenu", { menuItem: item })}
        activeOpacity={0.8}
      >
        {/* Image with subtle overlay */}
        <View style={{ position: "relative" }}>
          <Image
            source={typeof item.image === "string" ? { uri: item.image } : item.image}
            style={{ width: "100%", height: 140 }}
            resizeMode="cover"
          />
          {/* Decorative corner mark */}
          <View
            style={{
              position: "absolute",
              top: 8,
              right: 8,
              width: 20,
              height: 20,
              borderTopWidth: 1,
              borderRightWidth: 1,
              borderColor: "rgba(255, 255, 255, 0.6)",
            }}
          />
        </View>

        {/* Content with refined spacing */}
        <View style={{ padding: 14 }}>
          <Text
            style={{
              fontSize: 13,
              fontWeight: "300",
              letterSpacing: 2,
              color: colors.text,
              marginBottom: 10,
              textTransform: "uppercase",
            }}
            numberOfLines={1}
          >
            {item.name}
          </Text>

          {/* Divider line */}
          <View
            style={{
              height: 1,
              backgroundColor: colors.border,
              marginBottom: 10,
            }}
          />

          {/* Info row with minimal icons */}
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <View style={{ flexDirection: "row", alignItems: "center" }}>
              <View
                style={{
                  width: 3,
                  height: 3,
                  borderRadius: 1.5,
                  backgroundColor: colors.primary,
                  marginRight: 6,
                }}
              />
              <Text
                style={{
                  color: colors.textSecondary,
                  fontSize: 11,
                  letterSpacing: 1,
                  fontWeight: "300",
                }}
              >
                {item.time}
              </Text>
            </View>
            {hasReviews ? (
              <View style={{ flexDirection: "row", alignItems: "center" }}>
                <Ionicons name="star" size={11} color={colors.primary} />
                <Text
                  style={{
                    marginLeft: 4,
                    color: colors.text,
                    fontSize: 11,
                    fontWeight: "400",
                    letterSpacing: 0.5,
                  }}
                >
                  {rating.average.toFixed(1)}
                </Text>
              </View>
            ) : (
              <Text style={{ color: colors.textSecondary, fontSize: 10, letterSpacing: 0.5 }}>ยังไม่มีรีวิว</Text>
            )}
          </View>
        </View>
      </TouchableOpacity>
    )
  }

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>

      <View
        style={{
          position: "absolute",
          top: insets.top + 10,
          left: 20,
          width: 25,
          height: 25,
          borderTopWidth: 1,
          borderLeftWidth: 1,
          borderColor: colors.border,
          zIndex: 1,
        }}
      />
      <View
        style={{
          position: "absolute",
          top: insets.top + 10,
          right: 20,
          width: 25,
          height: 25,
          borderTopWidth: 1,
          borderRightWidth: 1,
          borderColor: colors.border,
          zIndex: 1,
        }}
      />

      <Animated.View
        style={{
          paddingTop: insets.top + 50,
          paddingHorizontal: 20,
          paddingBottom: 20,
          opacity: fadeAnim,
        }}
      >
        <Text
          style={{
            fontSize: 24,
            fontWeight: "200",
            letterSpacing: 8,
            color: colors.text,
            textAlign: "center",
            marginBottom: 8,
          }}
        >
          SEARCH
        </Text>

        {/* Decorative dots */}
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "center",
            marginBottom: 20,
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

        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            borderWidth: 1,
            borderColor: colors.border,
            borderRadius: 0,
            paddingHorizontal: 16,
            height: 50,
            backgroundColor: colors.card,
          }}
        >
          <View
            style={{
              width: 16,
              height: 16,
              borderRadius: 8,
              borderWidth: 1,
              borderColor: colors.primary,
              marginRight: 12,
              justifyContent: "center",
              alignItems: "center",
            }}
          >
            <View
              style={{
                width: 6,
                height: 6,
                borderRadius: 3,
                backgroundColor: colors.primary,
              }}
            />
          </View>
          <TextInput
            placeholder="ค้นหาชื่อเมนู..."
            placeholderTextColor={colors.placeholder}
            style={{
              flex: 1,
              fontSize: 13,
              color: colors.text,
              letterSpacing: 1,
              fontWeight: "300",
            }}
            autoCapitalize="none"
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={() => setSearchQuery("")}>
              <View
                style={{
                  width: 18,
                  height: 18,
                  borderRadius: 9,
                  backgroundColor: colors.border,
                  justifyContent: "center",
                  alignItems: "center",
                }}
              >
                <Ionicons name="close" size={12} color={colors.text} />
              </View>
            </TouchableOpacity>
          )}
        </View>
      </Animated.View>

      <ScrollView
        contentContainerStyle={{
          paddingHorizontal: 10,
          paddingBottom: 120,
        }}
        showsVerticalScrollIndicator={false}
      >
        {filteredMenuData.length > 0 ? (
          <FlatList
            data={filteredMenuData}
            renderItem={renderMenuItem}
            keyExtractor={(item) => item.id}
            numColumns={2}
            scrollEnabled={false}
          />
        ) : (
          <View
            style={{
              alignItems: "center",
              justifyContent: "center",
              paddingTop: 60,
              paddingHorizontal: 40,
            }}
          >
            {/* Concentric circles for empty state */}
            <View
              style={{
                width: 120,
                height: 120,
                justifyContent: "center",
                alignItems: "center",
                marginBottom: 30,
              }}
            >
              <View
                style={{
                  position: "absolute",
                  width: 100,
                  height: 100,
                  borderRadius: 50,
                  borderWidth: 1,
                  borderColor: colors.border,
                }}
              />
              <View
                style={{
                  position: "absolute",
                  width: 70,
                  height: 70,
                  borderRadius: 35,
                  borderWidth: 1,
                  borderColor: colors.border,
                }}
              />
              <View
                style={{
                  width: 40,
                  height: 40,
                  borderRadius: 20,
                  borderWidth: 1,
                  borderColor: colors.border,
                  backgroundColor: "rgba(139, 115, 85, 0.03)",
                  justifyContent: "center",
                  alignItems: "center",
                }}
              >
                <Ionicons name="search-outline" size={20} color={colors.primary} />
              </View>
            </View>

            <Text
              style={{
                fontSize: 16,
                color: colors.text,
                letterSpacing: 3,
                fontWeight: "300",
                textAlign: "center",
                marginBottom: 8,
              }}
            >
              ไม่พบรายการ
            </Text>
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                marginVertical: 12,
              }}
            >
              <View
                style={{
                  width: 2,
                  height: 2,
                  borderRadius: 1,
                  backgroundColor: colors.primary,
                }}
              />
              <View
                style={{
                  width: 2,
                  height: 2,
                  borderRadius: 1,
                  backgroundColor: colors.primary,
                  marginHorizontal: 5,
                }}
              />
              <View
                style={{
                  width: 2,
                  height: 2,
                  borderRadius: 1,
                  backgroundColor: colors.primary,
                }}
              />
            </View>
          </View>
        )}
      </ScrollView>
    </View>
  )
}

export default SearchScreen