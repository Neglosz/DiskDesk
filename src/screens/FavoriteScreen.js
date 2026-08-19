import { View, Text, FlatList, TouchableOpacity, StyleSheet, Image, ScrollView, Animated, Dimensions } from "react-native"
import { useSafeAreaInsets } from "react-native-safe-area-context"
import { Ionicons } from "@expo/vector-icons"
import { useFavorite } from "../hooks"
import { useTheme } from "../hooks"
import { useNavigation, useFocusEffect } from "@react-navigation/native"
import { useRef, useEffect, useCallback, useState } from "react"

const { width } = Dimensions.get("window")
const CARD_MARGIN = 8
const CONTAINER_PADDING = 10
const CARD_WIDTH = (width - (CONTAINER_PADDING * 2) - (CARD_MARGIN * 4)) / 2

const FavoriteScreen = () => {
  const insets = useSafeAreaInsets()
  const { favorites } = useFavorite()
  const { colors } = useTheme()
  const navigation = useNavigation()

  const fadeAnim = useRef(new Animated.Value(0)).current
  const slideAnim = useRef(new Animated.Value(20)).current
  const cornerAnim = useRef(new Animated.Value(0)).current
  const cardAnims = useRef({}).current
  const [prevItemIds, setPrevItemIds] = useState(new Set())

  // Initialize card animations and animate new items
  useEffect(() => {
    const currentIds = new Set(favorites.map(item => item.id))
    const newItems = favorites.filter(item => !prevItemIds.has(item.id))

    // Create cardAnims for all items
    favorites.forEach((item) => {
      if (!cardAnims[item.id]) {
        const isNew = !prevItemIds.has(item.id)
        cardAnims[item.id] = {
          opacity: new Animated.Value(isNew ? 0 : 1),
          translateY: new Animated.Value(isNew ? 30 : 0),
          scale: new Animated.Value(isNew ? 0.95 : 1),
        }
      }
    })

    // Animate new items
    if (newItems.length > 0 && prevItemIds.size > 0) {
      const newAnimations = newItems.map((item, index) => {
        if (!cardAnims[item.id]) return null
        return Animated.parallel([
          Animated.timing(cardAnims[item.id].opacity, {
            toValue: 1,
            duration: 800,
            delay: index * 80,
            useNativeDriver: true,
          }),
          Animated.spring(cardAnims[item.id].translateY, {
            toValue: 0,
            friction: 10,
            delay: index * 80,
            useNativeDriver: true,
          }),
          Animated.spring(cardAnims[item.id].scale, {
            toValue: 1,
            friction: 10,
            delay: index * 80,
            useNativeDriver: true,
          }),
        ])
      }).filter(Boolean)

      if (newAnimations.length > 0) {
        Animated.stagger(80, newAnimations).start()
      }
    }

    setPrevItemIds(currentIds)
  }, [favorites])

  // Run entrance animations when screen comes into focus
  useFocusEffect(
    useCallback(() => {
      // Reset all animations
      fadeAnim.setValue(0)
      slideAnim.setValue(20)
      cornerAnim.setValue(0)

      // Reset card animations สำหรับ items ที่มีอยู่
      favorites.forEach((item) => {
        if (cardAnims[item.id]) {
          cardAnims[item.id].opacity.setValue(0)
          cardAnims[item.id].translateY.setValue(30)
          cardAnims[item.id].scale.setValue(0.95)
        }
      })

      // Header animation
      Animated.sequence([
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 600,
          useNativeDriver: true,
        }),
        Animated.timing(slideAnim, {
          toValue: 0,
          duration: 700,
          useNativeDriver: true,
        }),
      ]).start()

      // Corner decorations
      Animated.spring(cornerAnim, {
        toValue: 1,
        friction: 7,
        delay: 800,
        useNativeDriver: true,
      }).start()

      // Stagger card animations
      if (favorites.length > 0) {
        const animations = favorites.map((item, index) => {
          if (!cardAnims[item.id]) return null
          return Animated.parallel([
            Animated.timing(cardAnims[item.id].opacity, {
              toValue: 1,
              duration: 800,
              delay: 800 + index * 80,
              useNativeDriver: true,
            }),
            Animated.spring(cardAnims[item.id].translateY, {
              toValue: 0,
              friction: 10,
              delay: 800 + index * 80,
              useNativeDriver: true,
            }),
            Animated.spring(cardAnims[item.id].scale, {
              toValue: 1,
              friction: 10,
              delay: 800 + index * 80,
              useNativeDriver: true,
            }),
          ])
        }).filter(Boolean)

        if (animations.length > 0) {
          Animated.stagger(80, animations).start()
        }
      }
    }, []) // ไม่มี dependency เพื่อให้ run เฉพาะตอนเข้าหน้า
  )

  const extractMenuName = (recipeText) => {
    const lines = recipeText.split("\n")
    for (const line of lines) {
      if (line.includes("🍳")) {
        // ลบ emoji ออก
        let name = line.replace("🍳", "").trim()
        // ตัดคำว่า "เมนู:" ออก (ถ้ามี)
        if (name.includes("เมนู:")) {
          name = name.split("เมนู:")[1].trim()
        }
        return name
      }
    }
    return "เมนูจาก AI"
  }

  const extractTime = (recipeText) => {
    // รองรับหลายรูปแบบ: ⏱️ เวลา:, ⏱ เวลา:, เวลา:
    const timeMatch = recipeText.match(/(?:⏱️?|⏱)\s*เวลา:\s*([^\n]+)/i)
    if (timeMatch) {
      return timeMatch[1].trim()
    }
    // fallback: หา "เวลา:" โดยไม่มี emoji
    const fallbackMatch = recipeText.match(/เวลา:\s*([^\n]+)/i)
    if (fallbackMatch) {
      return fallbackMatch[1].trim()
    }
    return "ไม่ระบุ"
  }

  const renderFavoriteItem = ({ item, index }) => {
    const isAIRecipe = item.recipe
    const menuName = isAIRecipe ? extractMenuName(item.recipe) : item.name
    const time = isAIRecipe ? extractTime(item.recipe) : item.time
    const image = item.image

    // ใช้ item.id แทน index เพื่อให้ animation ไม่หายตอน real-time update
    if (!cardAnims[item.id]) {
      cardAnims[item.id] = {
        opacity: new Animated.Value(1),
        translateY: new Animated.Value(0),
        scale: new Animated.Value(1),
      }
    }
    const anim = cardAnims[item.id]

    return (
      <Animated.View
        style={{
          opacity: anim.opacity,
          transform: [
            { translateY: anim.translateY },
            { scale: anim.scale },
          ],
        }}
      >
        <TouchableOpacity
          style={[
            styles.card,
            {
              backgroundColor: colors.card,
              borderColor: colors.border,
              width: CARD_WIDTH,
            },
          ]}
          onPress={() => {
            if (isAIRecipe) {
              navigation.navigate("AIRecipeDetail", { recipe: item })
            } else {
              navigation.navigate("DetailMenu", { menuItem: item })
            }
          }}
        >
          {isAIRecipe ? (
            <View style={styles.cardImageContainer}>
              <Image source={require("../../assets/ai_bg.png")} style={styles.cardImage} resizeMode="cover" />
              <View style={[styles.aiBadge, { backgroundColor: colors.card }]}>
                <View style={styles.aiDot} />
                <Text style={[styles.aiBadgeText, { color: colors.primary }]}>AI</Text>
              </View>
            </View>
          ) : (
            <Image
              source={typeof image === "string" ? { uri: image } : image}
              style={styles.cardImage}
              resizeMode="cover"
            />
          )}

          <View style={styles.cardInfo}>
            <Text style={[styles.menuName, { color: colors.text }]} numberOfLines={2}>
              {menuName}
            </Text>
            <View style={styles.dividerLine} />
            <View style={styles.timeContainer}>
              <View style={[styles.timeDot, { backgroundColor: colors.primary }]} />
              <Text style={[styles.timeText, { color: colors.textSecondary }]}>{time}</Text>
            </View>
          </View>

          <View style={[styles.cardCorner, { borderColor: colors.border }]} />
        </TouchableOpacity>
      </Animated.View>
    )
  }

  const EmptyState = () => {
    const emptyFadeAnim = useRef(new Animated.Value(0)).current
    const emptyScaleAnim = useRef(new Animated.Value(0.8)).current
    const iconPulseAnim = useRef(new Animated.Value(1)).current

    useEffect(() => {
      Animated.parallel([
        Animated.timing(emptyFadeAnim, {
          toValue: 1,
          duration: 800,
          delay: 300,
          useNativeDriver: true,
        }),
        Animated.spring(emptyScaleAnim, {
          toValue: 1,
          tension: 50,
          friction: 7,
          delay: 300,
          useNativeDriver: true,
        }),
      ]).start()

      // Icon pulse animation
      Animated.loop(
        Animated.sequence([
          Animated.timing(iconPulseAnim, {
            toValue: 1.1,
            duration: 1500,
            useNativeDriver: true,
          }),
          Animated.timing(iconPulseAnim, {
            toValue: 1,
            duration: 1500,
            useNativeDriver: true,
          }),
        ])
      ).start()
    }, [])

    return (
      <Animated.View
        style={[
          styles.emptyContainer,
          {
            opacity: emptyFadeAnim,
            transform: [{ scale: emptyScaleAnim }],
          }
        ]}
      >
        <View style={styles.emptyCircleContainer}>
          <View style={[styles.emptyCircle, styles.emptyCircle1, { borderColor: colors.border }]} />
          <View style={[styles.emptyCircle, styles.emptyCircle2, { borderColor: colors.border }]} />
          <View
            style={[
              styles.emptyCircle,
              styles.emptyCircle3,
              {
                borderColor: colors.border,
                backgroundColor: `${colors.primary}08`,
              },
            ]}
          />
          <Animated.View style={{ transform: [{ scale: iconPulseAnim }] }}>
            <Ionicons name="heart-outline" size={40} color={colors.primary} style={styles.emptyIcon} />
          </Animated.View>
        </View>

        <Text style={[styles.emptyTitle, { color: colors.text }]}>ยังไม่มีสูตรที่บันทึก</Text>

        <View style={styles.emptyDivider}>
          <View style={[styles.emptyDot, { backgroundColor: colors.primary }]} />
          <View style={[styles.emptyDot, styles.emptyDotMiddle, { backgroundColor: colors.primary }]} />
          <View style={[styles.emptyDot, { backgroundColor: colors.primary }]} />
        </View>

        <Text style={[styles.emptySubtitle, { color: colors.textSecondary }]}>ลองสร้างสูตรด้วย AI และกดบันทึกสูตรที่ชอบ</Text>
      </Animated.View>
    )
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Animated.View
        style={[
          styles.header,
          {
            paddingTop: insets.top + 20,
            backgroundColor: colors.background,
            opacity: fadeAnim,
            transform: [{ translateY: slideAnim }],
          },
        ]}
      >
        <TouchableOpacity
          style={[styles.backButton, { borderColor: colors.border }]}
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="arrow-back" size={20} color={colors.primary} />
        </TouchableOpacity>

        <View style={styles.headerCenter}>
          <Text style={[styles.headerTitle, { color: colors.text }]}>รายการโปรด</Text>
          <View style={styles.headerDivider}>
            <View style={[styles.headerDot, { backgroundColor: colors.primary }]} />
            <View style={[styles.headerDot, styles.headerDotMiddle, { backgroundColor: colors.primary }]} />
            <View style={[styles.headerDot, { backgroundColor: colors.primary }]} />
          </View>
        </View>

        <View style={{ width: 40 }} />
      </Animated.View>

      <Animated.View
        style={[
          styles.cornerTopLeft,
          {
            borderColor: colors.border,
            opacity: cornerAnim,
            transform: [{ scale: cornerAnim }],
          }
        ]}
      />
      <Animated.View
        style={[
          styles.cornerBottomRight,
          {
            borderColor: colors.border,
            opacity: cornerAnim,
            transform: [{ scale: cornerAnim }],
          }
        ]}
      />

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={[styles.scrollContent, { paddingTop: 20, paddingBottom: 120 }]}
        showsVerticalScrollIndicator={false}
      >
        {favorites.length === 0 ? (
          <EmptyState />
        ) : (
          <FlatList
            data={favorites}
            renderItem={renderFavoriteItem}
            keyExtractor={(item) => item.id}
            numColumns={2}
            scrollEnabled={false}
            contentContainerStyle={styles.listContent}
          />
        )}
      </ScrollView>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  headerCenter: {
    alignItems: "center",
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "300",
    letterSpacing: 6,
    marginBottom: 8,
  },
  headerDivider: {
    flexDirection: "row",
    alignItems: "center",
  },
  headerDot: {
    width: 3,
    height: 3,
    borderRadius: 1.5,
  },
  headerDotMiddle: {
    marginHorizontal: 6,
  },
  cornerTopLeft: {
    position: "absolute",
    top: 40,
    left: 20,
    width: 20,
    height: 20,
    borderTopWidth: 1,
    borderLeftWidth: 1,
    zIndex: 1,
  },
  cornerBottomRight: {
    position: "absolute",
    bottom: 100,
    right: 20,
    width: 20,
    height: 20,
    borderBottomWidth: 1,
    borderRightWidth: 1,
    zIndex: 1,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 10,
  },
  listContent: {
    paddingHorizontal: 0,
  },
  card: {
    borderRadius: 0,
    margin: 8,
    overflow: "hidden",
    borderWidth: 1,
    position: "relative",
  },
  cardImageContainer: {
    width: "100%",
    height: 140,
    backgroundColor: "#f8f7f4",
    justifyContent: "center",
    alignItems: "center",
  },
  cardImage: {
    width: "100%",
    height: 140,
  },
  aiBadge: {
    position: "absolute",
    top: 12,
    right: 12,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 0,
    gap: 6,
    borderWidth: 1,
    borderColor: "rgba(139, 115, 85, 0.2)",
  },
  aiDot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: "#8B7355",
  },
  aiBadgeText: {
    fontSize: 9,
    fontWeight: "400",
    letterSpacing: 2,
  },
  cardInfo: {
    padding: 16,
  },
  menuName: {
    fontSize: 13,
    fontWeight: "400",
    letterSpacing: 1,
    marginBottom: 12,
    lineHeight: 18,
  },
  dividerLine: {
    height: 1,
    backgroundColor: "rgba(139, 115, 85, 0.1)",
    marginBottom: 12,
  },
  timeContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  timeDot: {
    width: 3,
    height: 3,
    borderRadius: 1.5,
  },
  timeText: {
    fontSize: 10,
    letterSpacing: 1,
  },
  cardCorner: {
    position: "absolute",
    bottom: 0,
    right: 0,
    width: 15,
    height: 15,
    borderBottomWidth: 1,
    borderRightWidth: 1,
  },
  emptyContainer: {
    alignItems: "center",
    justifyContent: "center",
    paddingTop: 80,
  },
  emptyCircleContainer: {
    width: 160,
    height: 160,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 40,
  },
  emptyCircle: {
    position: "absolute",
    borderRadius: 1000,
    borderWidth: 1,
  },
  emptyCircle1: {
    width: 140,
    height: 140,
  },
  emptyCircle2: {
    width: 100,
    height: 100,
  },
  emptyCircle3: {
    width: 70,
    height: 70,
  },
  emptyIcon: {
    zIndex: 1,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: "300",
    letterSpacing: 3,
    marginBottom: 16,
  },
  emptyDivider: {
    flexDirection: "row",
    alignItems: "center",
    marginVertical: 12,
  },
  emptyDot: {
    width: 3,
    height: 3,
    borderRadius: 1.5,
  },
  emptyDotMiddle: {
    marginHorizontal: 8,
  },
  emptySubtitle: {
    fontSize: 11,
    letterSpacing: 1,
    textAlign: "center",
    paddingHorizontal: 40,
    lineHeight: 18,
  },
})

export default FavoriteScreen