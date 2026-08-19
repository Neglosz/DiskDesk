import {
  ScrollView,
  View,
  Image,
  Dimensions,
  TouchableOpacity,
  Text,
  Linking,
  ActivityIndicator,
  Modal,
  FlatList,
  Animated,
} from "react-native"
import { MaterialCommunityIcons, MaterialIcons, Ionicons } from "@expo/vector-icons"
import { useSafeAreaInsets } from "react-native-safe-area-context"
import { LinearGradient } from "expo-linear-gradient"
import { useFavorite } from "../hooks"
import { useTheme } from "../hooks"
import { useRecipe } from "../hooks"
import { useCollection } from "../hooks"
import { menuData } from "../data/menuData"
import YoutubePlayer from "react-native-youtube-iframe"
import { Alert } from "react-native"
import { useState, useEffect, useRef } from "react"
import NutritionCard from "../components/NutritionCard"
import { parseServings } from "../utils/ingredientScaling"

const { width, height } = Dimensions.get("window")

const DetailMenu = ({ route, navigation }) => {
  const insets = useSafeAreaInsets()
  const { colors } = useTheme()
  const { menuItem: passedMenuItem } = route.params
  const { getRecipeById } = useRecipe()
  const { isMenuFavorite, toggleMenuFavorite } = useFavorite()
  const { collections, addRecipeToCollection, isRecipeInCollection } = useCollection()

  const [menuItem, setMenuItem] = useState(passedMenuItem)
  const [loading, setLoading] = useState(false)
  const [collectionModalVisible, setCollectionModalVisible] = useState(false)

  // Animation refs
  const fadeAnim = useRef(new Animated.Value(0)).current
  const slideUpAnim = useRef(new Animated.Value(50)).current
  const headerOpacity = useRef(new Animated.Value(0)).current
  const contentOpacity = useRef(new Animated.Value(0)).current

  const actualMenuId = passedMenuItem.menuId || passedMenuItem.id
  const isFavorited = isMenuFavorite(actualMenuId)

  // Initialize animations
  useEffect(() => {
    Animated.sequence([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
      }),
      Animated.parallel([
        Animated.timing(headerOpacity, {
          toValue: 1,
          duration: 600,
          useNativeDriver: true,
        }),
        Animated.timing(slideUpAnim, {
          toValue: 0,
          duration: 800,
          useNativeDriver: true,
        }),
        Animated.timing(contentOpacity, {
          toValue: 1,
          duration: 1000,
          delay: 200,
          useNativeDriver: true,
        }),
      ]),
    ]).start()
  }, [])

  // Fetch full recipe data if incomplete
  useEffect(() => {
    const loadFullRecipe = async () => {
      if (!passedMenuItem.ingredients || !passedMenuItem.steps || !passedMenuItem.time) {
        setLoading(true)
        try {
          const staticRecipe = menuData.find((recipe) => recipe.id === actualMenuId)
          if (staticRecipe) {
            setMenuItem(staticRecipe)
          } else {
            const fullRecipe = await getRecipeById(actualMenuId)
            if (fullRecipe) {
              setMenuItem(fullRecipe)
            }
          }
        } catch (error) {
          console.error("Error loading full recipe:", error)
        } finally {
          setLoading(false)
        }
      }
    }
    loadFullRecipe()
  }, [actualMenuId])

  const handleFavoritePress = async () => {
    const menuToToggle = {
      ...menuItem,
      id: actualMenuId,
    }
    await toggleMenuFavorite(menuToToggle)
  }

  const getYoutubeVideoId = (url) => {
    if (!url) return null
    const patterns = [/(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([^&?/]+)/, /^([a-zA-Z0-9_-]{11})$/]
    for (const pattern of patterns) {
      const match = url.match(pattern)
      if (match) {
        return match[1].split("?")[0]
      }
    }
    return null
  }

  const videoId = getYoutubeVideoId(menuItem.youtubeUrl)

  const openYouTube = () => {
    if (menuItem.youtubeUrl) {
      Linking.openURL(menuItem.youtubeUrl)
    }
  }

  const handleAddToCollection = async (collectionId) => {
    if (isRecipeInCollection(collectionId, actualMenuId)) {
      Alert.alert("แจ้งเตือน", "สูตรนี้อยู่ในคอลเลคชันนี้แล้ว")
      return
    }

    try {
      const recipeToAdd = {
        id: actualMenuId,
        name: menuItem.name,
        image: menuItem.image,
        time: menuItem.time,
        difficulty: menuItem.difficulty,
        category: menuItem.category,
      }
      await addRecipeToCollection(collectionId, recipeToAdd)
      setCollectionModalVisible(false)
      Alert.alert("สำเร็จ", "เพิ่มสูตรเข้าคอลเลคชันเรียบร้อยแล้ว")
    } catch (error) {
      console.error("Error adding to collection:", error)
      Alert.alert("ข้อผิดพลาด", "ไม่สามารถเพิ่มสูตรเข้าคอลเลคชันได้")
    }
  }

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: colors.background }}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={{ color: colors.text, marginTop: 16, fontSize: 14, letterSpacing: 2 }}>กำลังโหลด...</Text>
      </View>
    )
  }

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      {/* Hero Image with Gradient Overlay */}
      <Animated.View style={{ opacity: fadeAnim }}>
        <Image
          source={typeof menuItem.image === "string" ? { uri: menuItem.image } : menuItem.image}
          style={{ width: "100%", height: height * 0.45, position: "absolute", top: 0 }}
          resizeMode="cover"
        />
        <LinearGradient
          colors={["rgba(0,0,0,0)", "rgba(0,0,0,0.0)", colors.background]}
          locations={[0, 0.55, 1]}
          style={{ width: "100%", height: height * 0.45, position: "absolute", top: 0 }}
        />
      </Animated.View>

      {/* Header Buttons */}
      <Animated.View
        style={{
          position: "absolute",
          top: insets.top + 16,
          left: 0,
          right: 0,
          flexDirection: "row",
          justifyContent: "space-between",
          paddingHorizontal: 24,
          zIndex: 10,
          opacity: headerOpacity,
        }}
      >
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          activeOpacity={0.7}
          style={{
            width: 44,
            height: 44,
            borderRadius: 12,
            backgroundColor: "rgba(253, 252, 251, 0.95)",
            justifyContent: "center",
            alignItems: "center",
            borderWidth: 1,
            borderColor: "rgba(139, 115, 85, 0.15)",
          }}
        >
          <Ionicons name="arrow-back" size={22} color="#3A3A3A" />
        </TouchableOpacity>

        <TouchableOpacity
          onPress={handleFavoritePress}
          activeOpacity={0.7}
          style={{
            width: 44,
            height: 44,
            borderRadius: 12,
            backgroundColor: "rgba(253, 252, 251, 0.95)",
            justifyContent: "center",
            alignItems: "center",
            borderWidth: 1,
            borderColor: "rgba(139, 115, 85, 0.15)",
          }}
        >
          <MaterialIcons name={isFavorited ? "favorite" : "favorite-border"} size={22} color={colors.primary} />
        </TouchableOpacity>
      </Animated.View>

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ paddingTop: height * 0.38 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Title Section */}
        <Animated.View
          style={{
            paddingHorizontal: 24,
            paddingBottom: 32,
            opacity: headerOpacity,
            transform: [{ translateY: slideUpAnim }],
          }}
        >
          <Text
            style={{
              fontSize: 36,
              fontWeight: "200",
              letterSpacing: 4,
              color: colors.text,
              marginBottom: 12,
            }}
          >
            {menuItem.name}
          </Text>

          {/* Decorative Divider */}
          <View style={{ flexDirection: "row", alignItems: "center", marginVertical: 16 }}>
            <View style={{ width: 4, height: 4, borderRadius: 2, backgroundColor: colors.primary }} />
            <View
              style={{
                flex: 1,
                height: 1,
                backgroundColor: colors.border,
                marginHorizontal: 12,
              }}
            />
            <View style={{ width: 4, height: 4, borderRadius: 2, backgroundColor: colors.primary }} />
          </View>

          <Text
            style={{
              fontSize: 13,
              letterSpacing: 2,
              color: colors.textSecondary,
              fontWeight: "400",
            }}
          >
            RECIPE DETAILS
          </Text>
        </Animated.View>

        {/* Main Content Card */}
        <Animated.View
          style={{
            backgroundColor: colors.background,
            paddingBottom: insets.bottom + 40,
            opacity: contentOpacity,
          }}
        >
          {/* Info Cards */}
          <View style={{ paddingHorizontal: 24, marginBottom: 32, marginTop:25 }}>
            <View style={{ flexDirection: "row", gap: 16 }}>
              {/* Time Card */}
              <View
                style={{
                  flex: 1,
                  backgroundColor: colors.card,
                  borderRadius: 16,
                  padding: 20,
                  alignItems: "center",
                  borderWidth: 1,
                  borderColor: colors.border,
                }}
              >
                <MaterialCommunityIcons name="clock-outline" size={28} color={colors.primary} />
                <Text
                  style={{
                    fontSize: 18,
                    fontWeight: "300",
                    color: colors.text,
                    marginTop: 12,
                    letterSpacing: 1,
                  }}
                >
                  {menuItem.time}
                </Text>
                <Text
                  style={{
                    fontSize: 14,
                    letterSpacing: 1.5,
                    color: colors.textSecondary,
                    marginTop: 4,
                  }}
                >
                เวลา
                </Text>
              </View>

              {/* Servings Card */}
              <View
                style={{
                  flex: 1,
                  backgroundColor: colors.card,
                  borderRadius: 16,
                  padding: 20,
                  alignItems: "center",
                  borderWidth: 1,
                  borderColor: colors.border,
                }}
              >
                <MaterialCommunityIcons name="account-group-outline" size={28} color={colors.primary} />
                <Text
                  style={{
                    fontSize: 18,
                    fontWeight: "300",
                    color: colors.text,
                    marginTop: 12,
                    letterSpacing: 1,
                  }}
                >
                  {menuItem.servings || "4"}
                </Text>
                <Text
                  style={{
                    fontSize: 14,
                    letterSpacing: 1.5,
                    color: colors.textSecondary,
                    marginTop: 4,
                  }}
                >
                  จำนวนคน
                </Text>
              </View>
            </View>
          </View>

          {/* Nutrition Card */}
          <View style={{ paddingHorizontal: 24, marginBottom: 32 }}>
            <NutritionCard
              recipeId={actualMenuId}
              recipeName={menuItem.name}
              ingredients={menuItem.ingredients || []}
              servings={parseServings(menuItem.servings || "1")}
            />
          </View>

          {/* Action Buttons */}
          <View style={{ paddingHorizontal: 24, marginBottom: 32 }}>
            {/* Primary Action - Cooking Mode */}
            <TouchableOpacity
              onPress={() => navigation.navigate("CookingMode", { menuItem })}
              activeOpacity={0.8}
              style={{
                backgroundColor: colors.primary,
                borderRadius: 14,
                padding: 18,
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "center",
                marginBottom: 12,
              }}
            >
              <MaterialCommunityIcons name="chef-hat" size={22} color="#FFFFFF" />
              <Text
                style={{
                  color: "#FFFFFF",
                  fontSize: 18,
                  fontWeight: "500",
                  letterSpacing: 2,
                  marginLeft: 12,
                }}
              >
                วิธีทำอาหารทีละขั้นตอน
              </Text>
            </TouchableOpacity>

            {/* Secondary Actions */}
            <View style={{ flexDirection: "row", gap: 12 }}>
              <TouchableOpacity
                onPress={() => setCollectionModalVisible(true)}
                activeOpacity={0.8}
                style={{
                  flex: 1,
                  backgroundColor: colors.card,
                  borderRadius: 14,
                  padding: 16,
                  alignItems: "center",
                  borderWidth: 1,
                  borderColor: colors.border,
                }}
              >
                <Ionicons name="folder-outline" size={20} color={colors.primary} />
                <Text
                  style={{
                    color: colors.text,
                    fontSize: 11,
                    fontWeight: "500",
                    letterSpacing: 1.5,
                    marginTop: 8,
                  }}
                >
                  คอลเลคชั่น
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={() =>
                  navigation.navigate("Reviews", {
                    recipe: {
                      id: actualMenuId,
                      name: menuItem.name,
                      image: typeof menuItem.image === "string" ? menuItem.image : null,
                    },
                  })
                }
                activeOpacity={0.8}
                style={{
                  flex: 1,
                  backgroundColor: colors.card,
                  borderRadius: 14,
                  padding: 16,
                  alignItems: "center",
                  borderWidth: 1,
                  borderColor: colors.border,
                }}
              >
                <MaterialIcons name="star-outline" size={20} color={colors.primary} />
                <Text
                  style={{
                    color: colors.text,
                    fontSize: 11,
                    fontWeight: "500",
                    letterSpacing: 1.5,
                    marginTop: 8,
                  }}
                >
                  รีวิว
                </Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Video Section */}
          {videoId && (
            <View style={{ paddingHorizontal: 24, marginBottom: 32 }}>
              <View
                style={{
                  backgroundColor: colors.card,
                  borderRadius: 16,
                  padding: 20,
                  borderWidth: 1,
                  borderColor: colors.border,
                }}
              >
                <View
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                    justifyContent: "space-between",
                    marginBottom: 16,
                  }}
                >
                  <Text
                    style={{
                      fontSize: 13,
                      letterSpacing: 2,
                      color: colors.text,
                      fontWeight: "500",
                    }}
                  >
                    วิดีโอสอนทำ
                  </Text>
                  <TouchableOpacity
                    onPress={openYouTube}
                    activeOpacity={0.7}
                    style={{
                      paddingHorizontal: 12,
                      paddingVertical: 6,
                      borderRadius: 8,
                      borderWidth: 1,
                      borderColor: colors.border,
                    }}
                  >
                    <Text
                      style={{
                        fontSize: 10,
                        letterSpacing: 1.5,
                        color: colors.primary,
                        fontWeight: "500",
                      }}
                    >
                      เปิด
                    </Text>
                  </TouchableOpacity>
                </View>
                <View
                  style={{
                    borderRadius: 12,
                    overflow: "hidden",
                    height: 200,
                    backgroundColor: "#000",
                  }}
                >
                  <YoutubePlayer height={200} videoId={videoId} play={false} />
                </View>
              </View>
            </View>
          )}

          {/* Ingredients & Steps Navigation */}
          <View style={{ paddingHorizontal: 24, marginBottom: 32 }}>
            <TouchableOpacity
              onPress={() => navigation.navigate("Ingredients", { menuItem })}
              activeOpacity={0.8}
              style={{
                backgroundColor: colors.card,
                borderRadius: 14,
                padding: 20,
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "space-between",
                marginBottom: 12,
                borderWidth: 1,
                borderColor: colors.border,
              }}
            >
              <View style={{ flexDirection: "row", alignItems: "center" }}>
                <MaterialCommunityIcons name="food-apple-outline" size={22} color={colors.primary} />
                <Text
                  style={{
                    fontSize: 13,
                    letterSpacing: 2,
                    color: colors.text,
                    fontWeight: "500",
                    marginLeft: 16,
                  }}
                >
                  วัตถุดิบอาหาร
                </Text>
              </View>
              <Ionicons name="chevron-forward" size={20} color={colors.textSecondary} />
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => navigation.navigate("CookingSteps", { menuItem })}
              activeOpacity={0.8}
              style={{
                backgroundColor: colors.card,
                borderRadius: 14,
                padding: 20,
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "space-between",
                borderWidth: 1,
                borderColor: colors.border,
              }}
            >
              <View style={{ flexDirection: "row", alignItems: "center" }}>
                <MaterialCommunityIcons name="format-list-numbered" size={22} color={colors.primary} />
                <Text
                  style={{
                    fontSize: 13,
                    letterSpacing: 2,
                    color: colors.text,
                    fontWeight: "500",
                    marginLeft: 16,
                  }}
                >
                  ขั้นตอนการทำ
                </Text>
              </View>
              <Ionicons name="chevron-forward" size={20} color={colors.textSecondary} />
            </TouchableOpacity>
          </View>

          {/* Corner Decorations */}
          <View
            style={{
              position: "absolute",
              bottom: 40,
              left: 24,
              width: 24,
              height: 24,
              borderBottomWidth: 1,
              borderLeftWidth: 1,
              borderColor: colors.border,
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
            }}
          />
        </Animated.View>
      </ScrollView>

      {/* Collection Modal */}
      <Modal
        visible={collectionModalVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setCollectionModalVisible(false)}
      >
        <View style={{ flex: 1, justifyContent: "flex-end", backgroundColor: "rgba(0,0,0,0.5)" }}>
          <View
            style={{
              backgroundColor: colors.background,
              borderTopLeftRadius: 24,
              borderTopRightRadius: 24,
              padding: 24,
              paddingBottom: insets.bottom + 24,
              maxHeight: height * 0.7,
            }}
          >
            <View
              style={{
                flexDirection: "row",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: 24,
              }}
            >
              <Text
                style={{
                  fontSize: 18,
                  fontWeight: "300",
                  letterSpacing: 3,
                  color: colors.text,
                }}
              >
                เลือกคอลเลคชัน
              </Text>
              <TouchableOpacity
                onPress={() => setCollectionModalVisible(false)}
                activeOpacity={0.7}
                style={{
                  width: 36,
                  height: 36,
                  borderRadius: 10,
                  backgroundColor: colors.card,
                  justifyContent: "center",
                  alignItems: "center",
                  borderWidth: 1,
                  borderColor: colors.border,
                }}
              >
                <Ionicons name="close" size={20} color={colors.text} />
              </TouchableOpacity>
            </View>

            {collections.length === 0 ? (
              <View style={{ padding: 40, alignItems: "center" }}>
                <View
                  style={{
                    width: 64,
                    height: 64,
                    borderRadius: 16,
                    backgroundColor: colors.card,
                    justifyContent: "center",
                    alignItems: "center",
                    marginBottom: 20,
                    borderWidth: 1,
                    borderColor: colors.border,
                  }}
                >
                  <Ionicons name="folder-outline" size={32} color={colors.textSecondary} />
                </View>
                <Text
                  style={{
                    fontSize: 14,
                    fontWeight: "400",
                    letterSpacing: 2,
                    color: colors.text,
                    marginBottom: 8,
                  }}
                >
                  ไม่มีคอลเลคชั่น
                </Text>
                <Text
                  style={{
                    fontSize: 12,
                    color: colors.textSecondary,
                    textAlign: "center",
                    marginBottom: 24,
                    letterSpacing: 1,
                  }}
                >
                  สร้างคอลเลกชันเพื่อจัดระเบียบสูตรอาหาร
                </Text>
                <TouchableOpacity
                  onPress={() => {
                    setCollectionModalVisible(false)
                    navigation.navigate("Collections")
                  }}
                  activeOpacity={0.8}
                  style={{
                    backgroundColor: colors.primary,
                    paddingHorizontal: 24,
                    paddingVertical: 12,
                    borderRadius: 10,
                  }}
                >
                  <Text
                    style={{
                      color: "#FFFFFF",
                      fontWeight: "500",
                      fontSize: 14,
                      letterSpacing: 2,
                    }}
                  >
                    สร้าง
                  </Text>
                </TouchableOpacity>
              </View>
            ) : (
              <FlatList
                data={collections}
                keyExtractor={(item) => item.id}
                showsVerticalScrollIndicator={false}
                renderItem={({ item }) => {
                  const isInCollection = isRecipeInCollection(item.id, actualMenuId)
                  return (
                    <TouchableOpacity
                      onPress={() => handleAddToCollection(item.id)}
                      disabled={isInCollection}
                      activeOpacity={0.8}
                      style={{
                        backgroundColor: colors.card,
                        padding: 16,
                        borderRadius: 12,
                        marginBottom: 12,
                        flexDirection: "row",
                        alignItems: "center",
                        opacity: isInCollection ? 0.5 : 1,
                        borderWidth: 1,
                        borderColor: isInCollection ? colors.primary : colors.border,
                      }}
                    >
                      <View
                        style={{
                          width: 48,
                          height: 48,
                          borderRadius: 12,
                          backgroundColor: item.color || colors.primary,
                          justifyContent: "center",
                          alignItems: "center",
                          marginRight: 16,
                          opacity: 0.2,
                        }}
                      >
                        <Ionicons name="folder" size={24} color={item.color || colors.primary} />
                      </View>
                      <View style={{ flex: 1 }}>
                        <Text
                          style={{
                            fontSize: 14,
                            fontWeight: "500",
                            letterSpacing: 1,
                            color: colors.text,
                            marginBottom: 4,
                          }}
                        >
                          {item.name}
                        </Text>
                        <Text
                          style={{
                            fontSize: 11,
                            color: colors.textSecondary,
                            letterSpacing: 1,
                          }}
                        >
                          {item.recipes?.length || 0} recipes
                        </Text>
                      </View>
                      {isInCollection && <Ionicons name="checkmark-circle" size={24} color={colors.primary} />}
                    </TouchableOpacity>
                  )
                }}
              />
            )}
          </View>
        </View>
      </Modal>
    </View>
  )
}

export default DetailMenu