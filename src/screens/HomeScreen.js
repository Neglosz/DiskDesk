import { View, Text, TouchableOpacity, Image, ScrollView, FlatList, Animated, Dimensions } from "react-native"
import { Ionicons } from "@expo/vector-icons"
import { useState, useEffect, useRef, useCallback } from "react"
import { useSafeAreaInsets } from "react-native-safe-area-context"
import { LinearGradient } from "expo-linear-gradient"
import { menuData } from "../data/menuData"
import { useTheme, useRecipe, useAuth, useReview } from "../hooks"
import { getRatingStats, sortByRating, sortByPopularity } from "../utils/ratingUtils"
import { useFocusEffect } from "@react-navigation/native"

const HomeScreen = ({ navigation }) => {
  const insets = useSafeAreaInsets()
  const { colors, isDarkMode } = useTheme()
  const { recipes } = useRecipe()
  const { user } = useAuth()
  const { reviews, fetchAllReviews } = useReview()

  const [viewMode, setViewMode] = useState("all") // 'all' or 'regional'
  const [filterMode, setFilterMode] = useState("latest") // 'latest', 'rating', 'popular'
  const [selectedRegion, setSelectedRegion] = useState("เหนือ")
  const [ratingStats, setRatingStats] = useState({})

  // รวมข้อมูล static + Firestore
  const publicRecipes = recipes.filter((recipe) => recipe.isPublic === true || recipe.userId === user?.uid)
  const allMenuData = [...menuData, ...publicRecipes]

  // Fetch reviews ทุกครั้งที่เข้าหน้า
  useFocusEffect(
    useCallback(() => {
      fetchAllReviews()
    }, [])
  )

  // คำนวณ rating stats
  useEffect(() => {
    if (reviews && allMenuData.length > 0) {
      const stats = getRatingStats(allMenuData, reviews)
      setRatingStats(stats)
    }
  }, [reviews, recipes])

  const [randomMenu, setRandomMenu] = useState(allMenuData[0] || menuData[0])
  const fadeAnim = useRef(new Animated.Value(1)).current
  const scaleAnim = useRef(new Animated.Value(1)).current
  const headerFadeAnim = useRef(new Animated.Value(0)).current

  const sliderAnim = useRef(new Animated.Value(0)).current

  // Run animation on focus
  useFocusEffect(
    useCallback(() => {
      headerFadeAnim.setValue(0)
      Animated.timing(headerFadeAnim, {
        toValue: 1,
        duration: 600,
        useNativeDriver: true,
      }).start()
    }, [])
  )

  // Change random menu with animation
  const changeMenu = () => {
    if (allMenuData.length === 0) return

    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: 800,
        useNativeDriver: true,
      }),
      Animated.timing(scaleAnim, {
        toValue: 1.02,
        duration: 800,
        useNativeDriver: true,
      }),
    ]).start(() => {
      let newRandomIndex
      do {
        newRandomIndex = Math.floor(Math.random() * allMenuData.length)
      } while (allMenuData[newRandomIndex].id === randomMenu.id && allMenuData.length > 1)

      setRandomMenu(allMenuData[newRandomIndex])

      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 800,
          useNativeDriver: true,
        }),
        Animated.timing(scaleAnim, {
          toValue: 1,
          duration: 800,
          useNativeDriver: true,
        }),
      ]).start()
    })
  }

  // Initialize random menu
  useEffect(() => {
    if (allMenuData.length > 0) {
      const randomIndex = Math.floor(Math.random() * allMenuData.length)
      setRandomMenu(allMenuData[randomIndex])
    }
  }, [recipes])

  // Auto-rotate random menu every 10 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      changeMenu()
    }, 10000)
    return () => clearInterval(interval)
  }, [allMenuData])

  // Tab slider animation
  useEffect(() => {
    Animated.spring(sliderAnim, {
      toValue: viewMode === "all" ? 0 : 1,
      useNativeDriver: true,
      tension: 80,
      friction: 9,
    }).start()
  }, [viewMode])

  const getFilteredData = () => {
    let data = [...allMenuData]

    // Filter by region (if in regional mode)
    if (viewMode === "regional") {
      data = data.filter((item) => item.region === selectedRegion)
    }

    // Sort based on filter mode (only in 'all' mode)
    if (viewMode === "all") {
      switch (filterMode) {
        case "rating":
          data = sortByRating(data, ratingStats)
          break
        case "popular":
          data = sortByPopularity(data, ratingStats)
          break
        case "latest":
        default:
          // Keep original order (latest added first)
          break
      }
    }

    return data
  }

  const filteredData = getFilteredData()

  const renderColumnItem = ({ item }) => {
    const rating = ratingStats[item.id] || { average: 0, count: 0 }
    const hasReviews = rating.count > 0

    return (
      <TouchableOpacity
        style={{
          backgroundColor: colors.card,
          borderRadius: 12,
          marginHorizontal: 20,
          marginBottom: 20,
          overflow: "hidden",
          borderWidth: 1,
          borderColor: colors.border,
        }}
        onPress={() => navigation.navigate("DetailMenu", { menuItem: item })}
        activeOpacity={0.7}
      >
        <View style={{ flexDirection: "row" }}>
          <Image
            source={typeof item.image === "string" ? { uri: item.image } : item.image}
            style={{ width: 120, height: 120 }}
            resizeMode="cover"
          />
          <View style={{ flex: 1, padding: 16, justifyContent: "space-between" }}>
            <View>
              <Text
                style={{
                  fontSize: 16,
                  fontWeight: "400",
                  color: colors.text,
                  letterSpacing: 0.5,
                  marginBottom: 6,
                }}
                numberOfLines={2}
              >
                {item.name}
              </Text>
              {item.region && (
                <View style={{ flexDirection: "row", alignItems: "center", marginBottom: 8 }}>
                  <View
                    style={{
                      width: 4,
                      height: 4,
                      borderRadius: 2,
                      backgroundColor: colors.accent,
                      marginRight: 6,
                    }}
                  />
                  <Text style={{ fontSize: 11, color: colors.textSecondary, letterSpacing: 1 }}>{item.region}</Text>
                </View>
              )}
            </View>
            <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
              <View style={{ flexDirection: "row", alignItems: "center" }}>
                <Ionicons name="time-outline" size={14} color={colors.accent} />
                <Text style={{ marginLeft: 4, color: colors.textSecondary, fontSize: 12, letterSpacing: 0.3 }}>
                  {item.time}
                </Text>
              </View>
              {hasReviews ? (
                <View style={{ flexDirection: "row", alignItems: "center" }}>
                  <Ionicons name="star" size={14} color="#D4AF37" />
                  <Text style={{ marginLeft: 4, color: colors.text, fontSize: 12, fontWeight: "500" }}>
                    {rating.average.toFixed(1)}
                  </Text>
                  <Text style={{ marginLeft: 2, color: colors.textSecondary, fontSize: 11 }}>({rating.count})</Text>
                </View>
              ) : (
                <Text style={{ color: colors.textSecondary, fontSize: 11 }}>ยังไม่มีรีวิว</Text>
              )}
            </View>
          </View>
        </View>
      </TouchableOpacity>
    )
  }

  const renderGridItem = ({ item }) => {
    const rating = ratingStats[item.id] || { average: 0, count: 0 }
    const hasReviews = rating.count > 0
    const screenWidth = Dimensions.get("window").width
    const itemWidth = (screenWidth - 20 - 16) / 2 // 20 = paddingHorizontal, 16 = margin (8 * 2)

    return (
      <TouchableOpacity
        style={{
          backgroundColor: colors.card,
          borderRadius: 12,
          margin: 8,
          width: itemWidth,
          overflow: "hidden",
          borderWidth: 1,
          borderColor: colors.border,
        }}
        onPress={() => navigation.navigate("DetailMenu", { menuItem: item })}
        activeOpacity={0.7}
      >
        <Image
          source={typeof item.image === "string" ? { uri: item.image } : item.image}
          style={{ width: "100%", height: 120 }}
          resizeMode="cover"
        />
        <View style={{ padding: 12 }}>
          <Text
            style={{
              fontSize: 14,
              fontWeight: "400",
              color: colors.text,
              letterSpacing: 0.3,
              marginBottom: 8,
            }}
            numberOfLines={1}
          >
            {item.name}
          </Text>
          <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
            <View style={{ flexDirection: "row", alignItems: "center" }}>
              <Ionicons name="time-outline" size={12} color={colors.accent} />
              <Text style={{ marginLeft: 4, color: colors.textSecondary, fontSize: 11 }}>{item.time}</Text>
            </View>
            {hasReviews ? (
              <View style={{ flexDirection: "row", alignItems: "center" }}>
                <Ionicons name="star" size={12} color="#D4AF37" />
                <Text style={{ marginLeft: 3, color: colors.text, fontSize: 11, fontWeight: "500" }}>
                  {rating.average.toFixed(1)}
                </Text>
              </View>
            ) : (
              <Text style={{ color: colors.textSecondary, fontSize: 10 }}>ยังไม่มีรีวิว</Text>
            )}
          </View>
        </View>
      </TouchableOpacity>
    )
  }

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <Animated.View
          style={{
            paddingTop: insets.top + 20,
            paddingHorizontal: 20,
            paddingBottom: 20,
            opacity: headerFadeAnim,
          }}
        >
          {/* Title */}
          <View style={{ alignItems: "center", marginBottom: 24 }}>
            <Text
              style={{
                fontSize: 24,
                fontWeight: "200",
                letterSpacing: 6,
                color: colors.text,
              }}
            >
              DISH DECK
            </Text>
            <View style={{ flexDirection: "row", alignItems: "center", marginTop: 8 }}>
              <View style={{ width: 3, height: 3, borderRadius: 1.5, backgroundColor: colors.accent }} />
              <View
                style={{
                  width: 3,
                  height: 3,
                  borderRadius: 1.5,
                  backgroundColor: colors.accent,
                  marginHorizontal: 6,
                }}
              />
              <View style={{ width: 3, height: 3, borderRadius: 1.5, backgroundColor: colors.accent }} />
            </View>
          </View>

          {/* Tab Slider */}
          <View
            style={{
              flexDirection: "row",
              backgroundColor: colors.card,
              borderRadius: 25,
              padding: 4,
              position: "relative",
              borderWidth: 1,
              borderColor: colors.border,
            }}
          >
            {/* Animated Background */}
            <Animated.View
              style={{
                position: "absolute",
                left: 4,
                top: 4,
                bottom: 4,
                width: "48%",
                borderRadius: 22,
                backgroundColor: colors.accent,
                transform: [
                  {
                    translateX: sliderAnim.interpolate({
                      inputRange: [0, 1],
                      outputRange: [0, (Dimensions.get('window').width - 30 - 8) / 2],
                    }),
                  },
                ],
              }}
            />

            {/* Tab Buttons */}
            <TouchableOpacity
              style={{ flex: 1, paddingVertical: 12, alignItems: "center", zIndex: 1 }}
              onPress={() => setViewMode("all")}
              activeOpacity={0.7}
            >
              <Text
                style={{
                  fontSize: 13,
                  fontWeight: "400",
                  letterSpacing: 1.5,
                  color: viewMode === "all" ? "#FFFFFF" : colors.textSecondary,
                }}
              >
                ทั้งหมด
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={{ flex: 1, paddingVertical: 12, alignItems: "center", zIndex: 1 }}
              onPress={() => setViewMode("regional")}
              activeOpacity={0.7}
            >
              <Text
                style={{
                  fontSize: 13,
                  fontWeight: "400",
                  letterSpacing: 1.5,
                  color: viewMode === "regional" ? "#FFFFFF" : colors.textSecondary,
                }}
              >
                ประจำภาค
              </Text>
            </TouchableOpacity>
          </View>
        </Animated.View>

        <View style={{ height: 260, paddingHorizontal: 20, marginBottom: 30 }}>
          <TouchableOpacity
            style={{
              height: "100%",
              borderRadius: 16,
              overflow: "hidden",
              borderWidth: 1,
              borderColor: colors.border,
            }}
            onPress={() => navigation.navigate("DetailMenu", { menuItem: randomMenu })}
            activeOpacity={0.8}
          >
            <Animated.Image
              source={typeof randomMenu.image === "string" ? { uri: randomMenu.image } : randomMenu.image}
              style={{
                width: "100%",
                height: "100%",
                opacity: fadeAnim,
                transform: [{ scale: scaleAnim }],
              }}
              resizeMode="cover"
            />
            {/* Overlay */}
            <LinearGradient
              colors={["transparent", "rgba(0,0,0,0.6)"]}
              style={{
                position: "absolute",
                bottom: 0,
                left: 0,
                right: 0,
                height: 100,
                justifyContent: "flex-end",
                padding: 20,
              }}
            >
              <Text
                style={{
                  fontSize: 18,
                  fontWeight: "400",
                  letterSpacing: 1,
                  color: "#FFFFFF",
                  marginBottom: 6,
                }}
              >
                {randomMenu.name}
              </Text>
              <View style={{ flexDirection: "row", alignItems: "center" }}>
                <Ionicons name="time-outline" size={14} color="#FFFFFF" />
                <Text style={{ marginLeft: 6, color: "#FFFFFF", fontSize: 12, letterSpacing: 0.5 }}>
                  {randomMenu.time}
                </Text>
              </View>
            </LinearGradient>
          </TouchableOpacity>
        </View>

        {viewMode === "all" ? (
          // โหมด "ทั้งหมด" - Column layout with filters
          <View>
            {/* Filter Buttons */}
            <View style={{ paddingHorizontal: 20, marginBottom: 24 }}>
              <View
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  marginBottom: 16,
                }}
              >
                <View style={{ width: 24, height: 1, backgroundColor: colors.border }} />
                <Text
                  style={{
                    fontSize: 11,
                    fontWeight: "400",
                    letterSpacing: 2,
                    color: colors.textSecondary,
                    marginHorizontal: 10,
                  }}
                >
                  FILTER
                </Text>
                <View style={{ flex: 1, height: 1, backgroundColor: colors.border }} />
              </View>

              <View style={{ flexDirection: "row", gap: 10 }}>
                <TouchableOpacity
                  style={{
                    paddingHorizontal: 16,
                    paddingVertical: 10,
                    borderRadius: 20,
                    borderWidth: 1,
                    borderColor: filterMode === "latest" ? colors.accent : colors.border,
                    backgroundColor: filterMode === "latest" ? colors.accent + "15" : "transparent",
                    flexDirection: "row",
                    alignItems: "center",
                    gap: 6,
                  }}
                  onPress={() => setFilterMode("latest")}
                  activeOpacity={0.7}
                >
                  <Ionicons
                    name="time-outline"
                    size={14}
                    color={filterMode === "latest" ? colors.accent : colors.textSecondary}
                  />
                  <Text
                    style={{
                      color: filterMode === "latest" ? colors.accent : colors.textSecondary,
                      fontWeight: "400",
                      fontSize: 12,
                      letterSpacing: 0.5,
                    }}
                  >
                    ล่าสุด
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={{
                    paddingHorizontal: 16,
                    paddingVertical: 10,
                    borderRadius: 20,
                    borderWidth: 1,
                    borderColor: filterMode === "rating" ? colors.accent : colors.border,
                    backgroundColor: filterMode === "rating" ? colors.accent + "15" : "transparent",
                    flexDirection: "row",
                    alignItems: "center",
                    gap: 6,
                  }}
                  onPress={() => setFilterMode("rating")}
                  activeOpacity={0.7}
                >
                  <Ionicons name="star" size={14} color={filterMode === "rating" ? "#D4AF37" : colors.textSecondary} />
                  <Text
                    style={{
                      color: filterMode === "rating" ? colors.accent : colors.textSecondary,
                      fontWeight: "400",
                      fontSize: 12,
                      letterSpacing: 0.5,
                    }}
                  >
                    คะแนนสูงสุด
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={{
                    paddingHorizontal: 16,
                    paddingVertical: 10,
                    borderRadius: 20,
                    borderWidth: 1,
                    borderColor: filterMode === "popular" ? colors.accent : colors.border,
                    backgroundColor: filterMode === "popular" ? colors.accent + "15" : "transparent",
                    flexDirection: "row",
                    alignItems: "center",
                    gap: 6,
                  }}
                  onPress={() => setFilterMode("popular")}
                  activeOpacity={0.7}
                >
                  <Ionicons
                    name="flame"
                    size={14}
                    color={filterMode === "popular" ? "#D4AF37" : colors.textSecondary}
                  />
                  <Text
                    style={{
                      color: filterMode === "popular" ? colors.accent : colors.textSecondary,
                      fontWeight: "400",
                      fontSize: 12,
                      letterSpacing: 0.5,
                    }}
                  >
                    ยอดนิยม
                  </Text>
                </TouchableOpacity>
              </View>
            </View>

            {/* Column List */}
            <FlatList
              key="column-list"
              data={filteredData}
              renderItem={renderColumnItem}
              keyExtractor={(item) => item.id}
              scrollEnabled={false}
              contentContainerStyle={{ paddingBottom: 100 }}
            />
          </View>
        ) : (
          // โหมด "ประจำภาค" - Grid layout with region selector
          <View>
            {/* Region Selector */}
            <View style={{ paddingHorizontal: 20, marginBottom: 24 }}>
              <View
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  marginBottom: 20,
                }}
              >
                <View style={{ width: 24, height: 1, backgroundColor: colors.border }} />
                <Text
                  style={{
                    fontSize: 11,
                    fontWeight: "400",
                    letterSpacing: 2,
                    color: colors.textSecondary,
                    marginHorizontal: 10,
                  }}
                >
                  REGION
                </Text>
                <View style={{ flex: 1, height: 1, backgroundColor: colors.border }} />
              </View>

              <View
                style={{
                  flexDirection: "row",
                  justifyContent: "space-between",
                }}
              >
                {["เหนือ", "อีสาน", "กลาง", "ใต้"].map((region) => {
                  const imageMap = {
                    เหนือ: require("../../assets/nort.png"),
                    อีสาน: require("../../assets/esan.png"),
                    กลาง: require("../../assets/middle.png"),
                    ใต้: require("../../assets/south.png"),
                  }

                  return (
                    <TouchableOpacity
                      key={region}
                      style={{
                        width: 75,
                        height: 75,
                        backgroundColor: selectedRegion === region ? colors.accent + "20" : colors.card,
                        borderRadius: 12,
                        borderWidth: 1,
                        borderColor: selectedRegion === region ? colors.accent : colors.border,
                        justifyContent: "center",
                        alignItems: "center",
                      }}
                      onPress={() => setSelectedRegion(region)}
                      activeOpacity={0.7}
                    >
                      <Image source={imageMap[region]} style={{ width: 40, height: 40, marginBottom: 4 }} />
                      <Text
                        style={{
                          fontSize: 12,
                          fontWeight: "400",
                          letterSpacing: 0.5,
                          color: selectedRegion === region ? colors.accent : colors.textSecondary,
                        }}
                      >
                        {region}
                      </Text>
                    </TouchableOpacity>
                  )
                })}
              </View>
            </View>

            {/* Grid List */}
            <FlatList
              key="grid-list"
              data={filteredData}
              renderItem={renderGridItem}
              keyExtractor={(item) => item.id}
              numColumns={2}
              scrollEnabled={false}
              contentContainerStyle={{ paddingTop: 10, paddingBottom: 100, paddingHorizontal: 10 }}
            />
          </View>
        )}
      </ScrollView>
    </View>
  )
}

export default HomeScreen