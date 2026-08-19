import { useState, useEffect, useRef } from "react"
import { View, Text, TouchableOpacity, StyleSheet, ActivityIndicator, ScrollView, Animated } from "react-native"
import { MaterialCommunityIcons, Ionicons } from "@expo/vector-icons"
import { useTheme } from "../hooks"
import { useNutrition } from "../hooks"

/**
 * NutritionCard Component - Elegant Redesign
 * Minimalist nutrition information display with refined aesthetics
 */
const NutritionCard = ({ recipeId, recipeName, ingredients = [], servings = 1 }) => {
  const { colors } = useTheme()
  const { getNutritionForRecipe, nutritionData } = useNutrition()
  const [nutrition, setNutrition] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [expanded, setExpanded] = useState(false)

  const expandAnim = useRef(new Animated.Value(0)).current
  const fadeAnim = useRef(new Animated.Value(0)).current
  const nutritionItemsAnim = useRef([...Array(7)].map(() => new Animated.Value(0))).current

  const loadNutrition = async () => {
    if (!recipeId || !recipeName || !ingredients || ingredients.length === 0) {
      setError("ข้อมูลสูตรอาหารไม่ครบถ้วน")
      return
    }

    setLoading(true)
    setError(null)
    try {
      const data = await getNutritionForRecipe(recipeId, recipeName, ingredients, servings)
      setNutrition(data)
      animateNutritionItems()
    } catch (err) {
      setError("ไม่สามารถโหลดข้อมูลโภชนาการได้")
      console.error("Error loading nutrition:", err)
    } finally {
      setLoading(false)
    }
  }

  const animateNutritionItems = () => {
    const animations = nutritionItemsAnim.map((anim, index) =>
      Animated.spring(anim, {
        toValue: 1,
        delay: index * 60,
        tension: 40,
        friction: 8,
        useNativeDriver: true,
      }),
    )
    Animated.parallel(animations).start()
  }

  useEffect(() => {
    Animated.parallel([
      Animated.spring(expandAnim, {
        toValue: expanded ? 1 : 0,
        tension: 35,
        friction: 9,
        useNativeDriver: false,
      }),
      Animated.timing(fadeAnim, {
        toValue: expanded ? 1 : 0,
        duration: 400,
        useNativeDriver: true,
      }),
    ]).start()
  }, [expanded])

  useEffect(() => {
    if (nutritionData[recipeId]) {
      setNutrition(nutritionData[recipeId])
      if (expanded) animateNutritionItems()
    }
  }, [nutritionData, recipeId, expanded])

  // Corner mark decorative component
  const CornerMark = ({ position }) => (
    <View style={[styles.cornerMark, styles[`corner${position}`]]}>
      <View style={[styles.cornerLine, styles[`cornerLine${position}`]]} />
    </View>
  )

  if (!expanded) {
    return (
      <TouchableOpacity
        onPress={() => {
          setExpanded(true)
          if (!nutrition && !loading) {
            loadNutrition()
          }
        }}
        activeOpacity={0.9}
        style={[styles.compactCard, { backgroundColor: colors.card, borderColor: colors.primary, borderRadius:15 }]}
      >

        <View style={styles.compactIconContainer}>
          <View style={[styles.compactIconCircle, { borderColor: colors.primary }]}>
            <MaterialCommunityIcons name="nutrition" size={20} color={colors.primary} />
          </View>
        </View>

        <View style={styles.compactContent}>
          <Text style={[styles.compactTitle, { color: colors.text }]}>ข้อมูลโภชนาการ</Text>
          {nutrition && (
            <View style={styles.compactStats}>
              <View style={styles.compactStatItem}>
                <MaterialCommunityIcons name="fire" size={14} color={colors.primary} />
                <Text style={[styles.compactStatValue, { color: colors.primary }]}>{nutrition.calories}</Text>
                <Text style={[styles.compactStatLabel, { color: colors.textSecondary }]}>KCAL</Text>
              </View>
              <View style={[styles.compactDivider, { backgroundColor: colors.border }]} />
              <View style={styles.compactStatItem}>
                <MaterialCommunityIcons name="arm-flex" size={14} color={colors.primary} />
                <Text style={[styles.compactStatValue, { color: colors.primary }]}>{nutrition.protein}</Text>
                <Text style={[styles.compactStatLabel, { color: colors.textSecondary }]}>G</Text>
              </View>
            </View>
          )}
          {!nutrition && (
            <Text style={[styles.compactSubtitle, { color: colors.textSecondary }]}>แตะเพื่อดูรายละเอียด</Text>
          )}
        </View>

        <View style={styles.expandIconContainer}>
          <Ionicons name="chevron-down" size={18} color={colors.primary} />
        </View>
      </TouchableOpacity>
    )
  }

  return (
    <Animated.View
      style={[
        styles.expandedCard,
        {
          backgroundColor: colors.card,
          borderColor: colors.primary,
          opacity: fadeAnim,
          borderRadius:15
        },
      ]}
    >

      {/* Header */}
      <View style={styles.expandedHeader}>
        <View style={styles.headerLeft}>
          <View style={[styles.headerIconCircle, { borderColor: colors.primary }]}>
            <MaterialCommunityIcons name="nutrition" size={24} color={colors.primary} />
          </View>
          <View style={styles.headerText}>
            <Text style={[styles.expandedTitle, { color: colors.text }]}>ข้อมูลโภชนาการ</Text>
            <Text style={[styles.expandedSubtitle, { color: colors.textSecondary }]}>ต่อ 1 ที่เสิร์ฟ</Text>
          </View>
        </View>
        <TouchableOpacity
          onPress={() => {
            setExpanded(false)
            nutritionItemsAnim.forEach((anim) => anim.setValue(0))
          }}
          style={[styles.collapseButton, { borderColor: colors.primary }]}
          activeOpacity={0.8}
        >
          <Ionicons name="chevron-up" size={18} color={colors.primary} />
        </TouchableOpacity>
      </View>

      <View style={[styles.headerDivider, { backgroundColor: colors.border }]} />

      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={[styles.loadingText, { color: colors.textSecondary }]}>กำลังคำนวณคุณค่าทางโภชนาการ</Text>
        </View>
      ) : error ? (
        <View style={styles.errorContainer}>
          <View style={[styles.errorIconCircle, { borderColor: colors.primary }]}>
            <Ionicons name="alert-circle-outline" size={32} color={colors.primary} />
          </View>
          <Text style={[styles.errorText, { color: colors.text }]}>{error}</Text>
          <TouchableOpacity
            onPress={loadNutrition}
            activeOpacity={0.8}
            style={[styles.retryButton, { borderColor: colors.primary }]}
          >
            <Ionicons name="refresh-outline" size={16} color={colors.primary} />
            <Text style={[styles.retryButtonText, { color: colors.primary }]}>ลองอีกครั้ง</Text>
          </TouchableOpacity>
        </View>
      ) : nutrition ? (
        <ScrollView style={styles.nutritionScroll} showsVerticalScrollIndicator={false}>
          <View style={styles.nutritionGrid}>
            {[
              {
                key: "calories",
                icon: "fire",
                label: "แคลอรี่",
                unit: "KCAL",
                value: nutrition.calories,
                max: 2000,
              },
              {
                key: "protein",
                icon: "arm-flex",
                label: "โปรตีน",
                unit: "G",
                value: nutrition.protein,
                max: 50,
              },
              {
                key: "carbs",
                icon: "rice",
                label: "คาร์โบไฮเดรต",
                unit: "G",
                value: nutrition.carbs,
                max: 300,
              },
              {
                key: "fat",
                icon: "water-outline",
                label: "ไขมัน",
                unit: "G",
                value: nutrition.fat,
                max: 70,
              },
              {
                key: "fiber",
                icon: "sprout",
                label: "ใยอาหาร",
                unit: "G",
                value: nutrition.fiber,
                max: 25,
              },
              {
                key: "sugar",
                icon: "candy",
                label: "น้ำตาล",
                unit: "G",
                value: nutrition.sugar,
                max: 50,
              },
              {
                key: "sodium",
                icon: "shaker",
                label: "โซเดียม",
                unit: "MG",
                value: nutrition.sodium,
                max: 2300,
              },
            ].map((item, index) => {
              const percentage = Math.min((item.value / item.max) * 100, 100)
              return (
                <Animated.View
                  key={item.key}
                  style={[
                    styles.nutritionItem,
                    {
                      opacity: nutritionItemsAnim[index],
                      transform: [
                        {
                          translateY: nutritionItemsAnim[index].interpolate({
                            inputRange: [0, 1],
                            outputRange: [15, 0],
                          }),
                        },
                      ],
                    },
                  ]}
                >
                  <View style={styles.nutritionItemHeader}>
                    <View style={styles.nutritionItemLeft}>
                      <MaterialCommunityIcons name={item.icon} size={18} color={colors.primary} />
                      <Text style={[styles.nutritionLabel, { color: colors.text }]}>{item.label}</Text>
                    </View>
                    <View style={styles.nutritionItemRight}>
                      <Text style={[styles.nutritionValue, { color: colors.primary }]}>{item.value || 0}</Text>
                      <Text style={[styles.nutritionUnit, { color: colors.textSecondary }]}>{item.unit}</Text>
                    </View>
                  </View>
                  <View style={[styles.progressBarContainer, { backgroundColor: colors.border }]}>
                    <Animated.View
                      style={[
                        styles.progressBar,
                        {
                          backgroundColor: colors.primary,
                          width: `${percentage}%`,
                        },
                      ]}
                    />
                  </View>
                </Animated.View>
              )
            })}
          </View>
        </ScrollView>
      ) : (
        <TouchableOpacity
          onPress={loadNutrition}
          activeOpacity={0.8}
          style={[styles.loadButton, { borderColor: colors.primary }]}
        >
          <MaterialCommunityIcons name="download-outline" size={20} color={colors.primary} />
          <Text style={[styles.loadButtonText, { color: colors.primary }]}>โหลดข้อมูลโภชนาการ</Text>
        </TouchableOpacity>
      )}
    </Animated.View>
  )
}

const styles = StyleSheet.create({
  // Corner marks for elegant decoration
  cornerMark: {
    position: "absolute",
    width: 16,
    height: 16,
    zIndex: 10,
  },
  cornerTopLeft: {
    top: 12,
    left: 12,
  },
  cornerTopRight: {
    top: 12,
    right: 12,
  },
  cornerBottomLeft: {
    bottom: 12,
    left: 12,
  },
  cornerBottomRight: {
    bottom: 12,
    right: 12,
  },
  cornerLine: {
    position: "absolute",
    backgroundColor: "#8B7355",
  },
  cornerLineTopLeft: {
    width: 16,
    height: 1,
    top: 0,
    left: 0,
  },
  cornerLineTopRight: {
    width: 16,
    height: 1,
    top: 0,
    right: 0,
  },
  cornerLineBottomLeft: {
    width: 16,
    height: 1,
    bottom: 0,
    left: 0,
  },
  cornerLineBottomRight: {
    width: 16,
    height: 1,
    bottom: 0,
    right: 0,
  },

  // Compact state
  compactCard: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 2,
    borderWidth: 1,
    padding: 20,
    marginVertical: 12,
    marginHorizontal: 16,
  },
  compactIconContainer: {
    marginRight: 16,
  },
  compactIconCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  compactContent: {
    flex: 1,
  },
  compactTitle: {
    fontSize: 15,
    fontWeight: "300",
    letterSpacing: 1.5,
    marginBottom: 8,
    textTransform: "uppercase",
  },
  compactStats: {
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
  },
  compactStatItem: {
    flexDirection: "row",
    alignItems: "baseline",
    gap: 6,
  },
  compactStatValue: {
    fontSize: 18,
    fontWeight: "300",
    letterSpacing: 0.5,
  },
  compactStatLabel: {
    fontSize: 11,
    fontWeight: "400",
    letterSpacing: 1,
  },
  compactDivider: {
    width: 1,
    height: 20,
  },
  compactSubtitle: {
    fontSize: 13,
    fontWeight: "300",
    letterSpacing: 0.5,
  },
  expandIconContainer: {
    marginLeft: 12,
  },

  // Expanded state
  expandedCard: {
    borderRadius: 2,
    borderWidth: 1,
    marginVertical: 12,
    marginHorizontal: 16,
    overflow: "hidden",
  },
  expandedHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 24,
  },
  headerLeft: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  headerIconCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    borderWidth: 1,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 16,
  },
  headerText: {
    flex: 1,
  },
  expandedTitle: {
    fontSize: 16,
    fontWeight: "300",
    letterSpacing: 2,
    marginBottom: 4,
    textTransform: "uppercase",
  },
  expandedSubtitle: {
    fontSize: 12,
    fontWeight: "300",
    letterSpacing: 1,
  },
  collapseButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 1,
    justifyContent: "center",
    alignItems: "center",
    marginLeft: 12,
  },
  headerDivider: {
    height: 1,
    marginHorizontal: 24,
  },

  // Loading state
  loadingContainer: {
    alignItems: "center",
    paddingVertical: 48,
    paddingHorizontal: 24,
  },
  loadingText: {
    marginTop: 20,
    fontSize: 13,
    fontWeight: "300",
    letterSpacing: 0.5,
  },

  // Error state
  errorContainer: {
    alignItems: "center",
    paddingVertical: 48,
    paddingHorizontal: 24,
  },
  errorIconCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    borderWidth: 1,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 20,
  },
  errorText: {
    fontSize: 13,
    textAlign: "center",
    marginBottom: 24,
    fontWeight: "300",
    letterSpacing: 0.5,
  },
  retryButton: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderWidth: 1,
    borderRadius: 2,
    gap: 8,
  },
  retryButtonText: {
    fontSize: 13,
    fontWeight: "400",
    letterSpacing: 1,
    textTransform: "uppercase",
  },

  // Nutrition items
  nutritionScroll: {
    paddingHorizontal: 24,
    paddingVertical: 20,
  },
  nutritionGrid: {
    gap: 20,
  },
  nutritionItem: {
    paddingVertical: 16,
  },
  nutritionItemHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  nutritionItemLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  nutritionLabel: {
    fontSize: 13,
    fontWeight: "300",
    letterSpacing: 1,
  },
  nutritionItemRight: {
    flexDirection: "row",
    alignItems: "baseline",
    gap: 6,
  },
  nutritionValue: {
    fontSize: 20,
    fontWeight: "200",
    letterSpacing: 0.5,
  },
  nutritionUnit: {
    fontSize: 11,
    fontWeight: "400",
    letterSpacing: 1,
  },
  progressBarContainer: {
    height: 2,
    borderRadius: 1,
    overflow: "hidden",
  },
  progressBar: {
    height: "100%",
    borderRadius: 1,
  },

  // Load button
  loadButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    margin: 24,
    padding: 16,
    borderWidth: 1,
    borderRadius: 2,
    gap: 10,
  },
  loadButtonText: {
    fontSize: 13,
    fontWeight: "400",
    letterSpacing: 1.5,
    textTransform: "uppercase",
  },
})

export default NutritionCard