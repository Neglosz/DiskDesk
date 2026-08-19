import {
  ScrollView,
  View,
  Image,
  Dimensions,
  TouchableOpacity,
  Text,
  ActivityIndicator,
  Modal,
  FlatList,
  Animated,
  Alert,
  StyleSheet,
} from "react-native"
import { MaterialCommunityIcons, MaterialIcons, Ionicons } from "@expo/vector-icons"
import { useSafeAreaInsets } from "react-native-safe-area-context"
import { LinearGradient } from "expo-linear-gradient"
import { useFavorite } from "../hooks"
import { useTheme } from "../hooks"
import { useCollection } from "../hooks"
import { useState, useEffect, useRef, useMemo } from "react"
import NutritionCard from "../components/NutritionCard"
import { parseServings, scaleIngredients } from "../utils/ingredientScaling"

const { width, height } = Dimensions.get("window")

const AIRecipeDetail = ({ route, navigation }) => {
  const { recipe } = route.params
  const insets = useSafeAreaInsets()
  const { removeFavorite } = useFavorite()
  const { colors } = useTheme()
  const { collections, addRecipeToCollection, isRecipeInCollection } = useCollection()
  const [isDeleting, setIsDeleting] = useState(false)
  const [collectionModalVisible, setCollectionModalVisible] = useState(false)

  // Animation refs
  const fadeAnim = useRef(new Animated.Value(0)).current
  const slideUpAnim = useRef(new Animated.Value(50)).current
  const headerOpacity = useRef(new Animated.Value(0)).current
  const contentOpacity = useRef(new Animated.Value(0)).current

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

  // ดึงชื่อเมนูจาก recipe text
  const extractMenuName = (recipeText) => {
    const lines = recipeText.split("\n")
    for (const line of lines) {
      if (line.includes("🍳")) {
        let name = line.replace("🍳", "").trim()
        if (name.includes("เมนู:")) {
          name = name.split("เมนู:")[1].trim()
        }
        return name
      }
    }
    return "เมนูจาก AI"
  }

  // แปลง ingredient string เป็น {name, amount} format
  const parseIngredientString = (ingredientStr) => {
    if (!ingredientStr || typeof ingredientStr !== "string") {
      return { name: ingredientStr || "", amount: "" }
    }

    const patterns = [
      /^(.+?)\s+(\d+(?:\.\d+)?\s*[-–]\s*\d+(?:\.\d+)?)\s+(.+)$/,
      /^(.+?)\s+(\d+(?:\.\d+)?)\s+(.+)$/,
      /^(.+?)\s+(\d+\s+\d+\/\d+)\s+(.+)$/,
      /^(.+?)\s+(\d+\/\d+)\s+(.+)$/,
    ]

    for (const pattern of patterns) {
      const match = ingredientStr.match(pattern)
      if (match) {
        return {
          name: match[1].trim(),
          amount: `${match[2].trim()} ${match[3].trim()}`,
        }
      }
    }

    return { name: ingredientStr.trim(), amount: "" }
  }

  // Parse recipe text เป็น sections
  const parseRecipe = (recipeText) => {
    const lines = recipeText.split("\n").filter((line) => line.trim() !== "")
    const sections = {
      name: "",
      ingredients: [],
      steps: [],
      tips: [],
      time: "",
      difficulty: "",
    }

    let currentSection = null

    for (const line of lines) {
      const trimmedLine = line.trim()

      if (trimmedLine.includes("🍳")) {
        let name = trimmedLine.replace("🍳", "").trim()
        if (name.includes("เมนู:")) {
          name = name.split("เมนู:")[1].trim()
        }
        sections.name = name
      } else if (trimmedLine.includes("ส่วนผสม") || trimmedLine.includes("วัตถุดิบ")) {
        currentSection = "ingredients"
      } else if (trimmedLine.includes("วิธีทำ") || trimmedLine.includes("ขั้นตอน")) {
        currentSection = "steps"
      } else if (trimmedLine.includes("เคล็ดลับ") || trimmedLine.includes("Tips") || trimmedLine.includes("หมายเหตุ")) {
        currentSection = "tips"
      } else if (trimmedLine.includes("เวลา") && !currentSection) {
        sections.time = trimmedLine
      } else if (trimmedLine.includes("ความยาก") && !currentSection) {
        sections.difficulty = trimmedLine
      } else if (currentSection && trimmedLine.length > 0) {
        if (trimmedLine.includes(":") && trimmedLine.length < 30) continue

        if (currentSection === "ingredients") {
          sections.ingredients.push(trimmedLine.replace(/^[-•]\s*/, ""))
        } else if (currentSection === "steps") {
          sections.steps.push(trimmedLine.replace(/^[-•]\s*/, "").replace(/^\d+\.\s*/, ""))
        } else if (currentSection === "tips") {
          sections.tips.push(trimmedLine.replace(/^[-•]\s*/, ""))
        }
      }
    }

    return sections
  }

  const parsedRecipe = parseRecipe(recipe.recipe)

  // Extract servings from recipe text
  const extractServings = (recipeText) => {
    const lines = recipeText.split("\n")
    for (const line of lines) {
      const servingsMatch = line.match(/(\d+(?:\s*[-–]\s*\d+)?)\s*(?:คน|ที่|ท่าน|serving)/i)
      if (servingsMatch) {
        return parseServings(servingsMatch[1])
      }
    }
    return 4
  }

  const originalServings = useMemo(() => {
    return extractServings(recipe.recipe)
  }, [recipe.recipe])

  const [currentServings, setCurrentServings] = useState(originalServings)

  const scaledIngredients = useMemo(() => {
    if (!parsedRecipe.ingredients || parsedRecipe.ingredients.length === 0) {
      return []
    }

    const parsedIngredients = parsedRecipe.ingredients.map((ing) => parseIngredientString(ing))
    return scaleIngredients(parsedIngredients, originalServings, currentServings)
  }, [parsedRecipe.ingredients, originalServings, currentServings])

  const decreaseServings = () => {
    if (currentServings > 1) {
      setCurrentServings(currentServings - 1)
    }
  }

  const increaseServings = () => {
    if (currentServings < 99) {
      setCurrentServings(currentServings + 1)
    }
  }

  const resetServings = () => {
    setCurrentServings(originalServings)
  }

  const handleDelete = () => {
    Alert.alert("ลบสูตรอาหาร", "คุณต้องการลบสูตรนี้จากรายการโปรดหรือไม่?", [
      {
        text: "ยกเลิก",
        style: "cancel",
      },
      {
        text: "ลบ",
        style: "destructive",
        onPress: async () => {
          setIsDeleting(true)
          const success = await removeFavorite(recipe.id)
          if (success) {
            navigation.goBack()
          } else {
            Alert.alert("ข้อผิดพลาด", "ไม่สามารถลบสูตรได้")
          }
          setIsDeleting(false)
        },
      },
    ])
  }

  const handleAddToCollection = async (collectionId) => {
    if (isRecipeInCollection(collectionId, recipe.id)) {
      Alert.alert("แจ้งเตือน", "สูตรนี้อยู่ในคอลเลคชันนี้แล้ว")
      return
    }

    try {
      const recipeToAdd = {
        id: recipe.id,
        name: extractMenuName(recipe.recipe),
        image: recipe.image || require("../../assets/ai_bg.png"),
        time: parsedRecipe.time || "ไม่ระบุ",
        isAI: true,
        recipe: recipe.recipe,
      }
      await addRecipeToCollection(collectionId, recipeToAdd)
      setCollectionModalVisible(false)
      Alert.alert("สำเร็จ", "เพิ่มสูตรเข้าคอลเลคชันเรียบร้อยแล้ว")
    } catch (error) {
      console.error("Error adding to collection:", error)
      Alert.alert("ข้อผิดพลาด", "ไม่สามารถเพิ่มสูตรเข้าคอลเลคชันได้")
    }
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Hero Image with Gradient Overlay */}
      <Animated.View style={{ opacity: fadeAnim }}>
        <Image
          source={require("../../assets/ai_bg.png")}
          style={styles.heroImage}
          resizeMode="cover"
        />
        <LinearGradient
          colors={["rgba(0,0,0,0)", "rgba(0,0,0,0.0)", colors.background]}
          locations={[0, 0.55, 1]}
          style={styles.heroGradient}
        />
      </Animated.View>

      {/* Header Buttons */}
      <Animated.View style={[styles.headerButtons, { top: insets.top + 16, opacity: headerOpacity }]}>
        <TouchableOpacity onPress={() => navigation.goBack()} activeOpacity={0.7} style={styles.headerButton}>
          <Ionicons name="arrow-back" size={22} color="#3A3A3A" />
        </TouchableOpacity>

        <TouchableOpacity onPress={handleDelete} disabled={isDeleting} activeOpacity={0.7} style={styles.headerButton}>
          <Ionicons name="trash-outline" size={22} color="#3A3A3A" />
        </TouchableOpacity>
      </Animated.View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={{ paddingTop: height * 0.38 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Title Section */}
        <Animated.View
          style={[
            styles.titleSection,
            {
              opacity: headerOpacity,
              transform: [{ translateY: slideUpAnim }],
            },
          ]}
        >
          <Text style={[styles.recipeTitle, { color: colors.text }]}>{extractMenuName(recipe.recipe)}</Text>

          {/* Decorative Divider */}
          <View style={styles.decorativeDivider}>
            <View style={[styles.dividerDot, { backgroundColor: colors.primary }]} />
            <View style={[styles.dividerLine, { backgroundColor: colors.border }]} />
            <View style={[styles.dividerDot, { backgroundColor: colors.primary }]} />
          </View>

          <View style={styles.recipeLabelContainer}>
            <Ionicons name="sparkles" size={14} color={colors.primary} style={{ marginRight: 8 }} />
            <Text style={[styles.recipeLabel, { color: colors.textSecondary }]}>AI GENERATED RECIPE</Text>
          </View>
        </Animated.View>

        {/* Main Content */}
        <Animated.View style={[styles.mainContent, { opacity: contentOpacity }]}>
          {/* Info Cards */}
          <View style={styles.infoCardsContainer}>
            <View style={styles.infoCardsRow}>
              {/* Time Card */}
              {parsedRecipe.time && (
                <View style={[styles.infoCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
                  <MaterialCommunityIcons name="clock-outline" size={28} color={colors.primary} />
                  <Text style={[styles.infoCardValue, { color: colors.text }]}>
                    {parsedRecipe.time.replace("เวลา:", "").replace("⏱️", "").trim()}
                  </Text>
                  <Text style={[styles.infoCardLabel, { color: colors.textSecondary }]}>เวลา</Text>
                </View>
              )}

              {/* Servings Card */}
              <View style={[styles.infoCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
                <MaterialCommunityIcons name="account-group-outline" size={28} color={colors.primary} />
                <Text style={[styles.infoCardValue, { color: colors.text }]}>{originalServings}</Text>
                <Text style={[styles.infoCardLabel, { color: colors.textSecondary }]}>จำนวนคน</Text>
              </View>
            </View>
          </View>

          {/* Nutrition Card */}
          <View style={styles.sectionContainer}>
            <NutritionCard
              recipeId={recipe.id}
              recipeName={extractMenuName(recipe.recipe)}
              ingredients={parsedRecipe.ingredients || []}
              servings={originalServings}
            />
          </View>

          {/* Action Buttons */}
          <View style={styles.actionButtonsContainer}>
            <View style={styles.secondaryActions}>
              <TouchableOpacity
                onPress={() => setCollectionModalVisible(true)}
                activeOpacity={0.8}
                style={[styles.secondaryButton, { backgroundColor: colors.card, borderColor: colors.border }]}
              >
                <Ionicons name="folder-outline" size={20} color={colors.primary} />
                <Text style={[styles.secondaryButtonText, { color: colors.text }]}>คอลเลคชั่น</Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={() =>
                  navigation.navigate("Reviews", {
                    recipe: {
                      id: recipe.id,
                      name: extractMenuName(recipe.recipe),
                      image: null,
                    },
                  })
                }
                activeOpacity={0.8}
                style={[styles.secondaryButton, { backgroundColor: colors.card, borderColor: colors.border }]}
              >
                <MaterialIcons name="star-outline" size={20} color={colors.primary} />
                <Text style={[styles.secondaryButtonText, { color: colors.text }]}>รีวิว</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Ingredients Section */}
          {parsedRecipe.ingredients.length > 0 && (
            <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <View style={styles.sectionHeader}>
                <MaterialCommunityIcons name="food-apple-outline" size={22} color={colors.primary} />
                <Text style={[styles.sectionTitle, { color: colors.text }]}>วัตถุดิบอาหาร</Text>
              </View>

              {/* Servings Controller */}
              <View style={[styles.servingsController, { backgroundColor: colors.inputBackground, borderColor: colors.border }]}>
                <View style={styles.servingsRow}>
                  <View style={styles.servingsLabel}>
                    <Ionicons name="people-outline" size={16} color={colors.textSecondary} />
                    <Text style={[styles.servingsText, { color: colors.textSecondary }]}>จำนวน</Text>
                  </View>
                  <View style={styles.servingsControls}>
                    <TouchableOpacity
                      onPress={decreaseServings}
                      style={[
                        styles.servingsButton,
                        { borderColor: colors.border, opacity: currentServings <= 1 ? 0.3 : 1 },
                      ]}
                      disabled={currentServings <= 1}
                    >
                      <Ionicons name="remove" size={16} color={colors.primary} />
                    </TouchableOpacity>
                    <Text style={[styles.servingsNumber, { color: colors.text }]}>
                      {currentServings} <Text style={[styles.servingsUnit, { color: colors.textSecondary }]}>คน</Text>
                    </Text>
                    <TouchableOpacity
                      onPress={increaseServings}
                      style={[
                        styles.servingsButton,
                        { borderColor: colors.border, opacity: currentServings >= 99 ? 0.3 : 1 },
                      ]}
                      disabled={currentServings >= 99}
                    >
                      <Ionicons name="add" size={16} color={colors.primary} />
                    </TouchableOpacity>
                  </View>
                </View>
                {currentServings !== originalServings && (
                  <TouchableOpacity onPress={resetServings} style={styles.resetButton}>
                    <Ionicons name="refresh" size={12} color={colors.primary} />
                    <Text style={[styles.resetText, { color: colors.primary }]}>รีเซ็ตเป็น {originalServings} คน</Text>
                  </TouchableOpacity>
                )}
              </View>

              <View style={styles.ingredientsList}>
                {scaledIngredients.map((ingredient, index) => (
                  <View key={index} style={[styles.ingredientItem, { borderColor: colors.border }]}>
                    <View style={[styles.ingredientDot, { backgroundColor: colors.primary }]} />
                    <View style={styles.ingredientContent}>
                      <Text style={[styles.ingredientName, { color: colors.text }]}>{ingredient.name}</Text>
                      {ingredient.amount && (
                        <Text style={[styles.ingredientAmount, { color: colors.textSecondary }]}>
                          {ingredient.amount}
                        </Text>
                      )}
                    </View>
                  </View>
                ))}
              </View>
            </View>
          )}

          {/* Cooking Steps Section */}
          {parsedRecipe.steps.length > 0 && (
            <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <View style={styles.sectionHeader}>
                <MaterialCommunityIcons name="format-list-numbered" size={22} color={colors.primary} />
                <Text style={[styles.sectionTitle, { color: colors.text }]}>ขั้นตอนการทำ</Text>
              </View>

              <View style={styles.stepsList}>
                {parsedRecipe.steps.map((step, index) => (
                  <View key={index} style={styles.stepItem}>
                    <View style={[styles.stepNumber, { borderColor: colors.border }]}>
                      <Text style={[styles.stepNumberText, { color: colors.primary }]}>{index + 1}</Text>
                    </View>
                    <Text style={[styles.stepText, { color: colors.text }]}>{step}</Text>
                  </View>
                ))}
              </View>
            </View>
          )}

          {/* Tips Section */}
          {parsedRecipe.tips.length > 0 && (
            <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <View style={styles.sectionHeader}>
                <Ionicons name="bulb-outline" size={22} color={colors.primary} />
                <Text style={[styles.sectionTitle, { color: colors.text }]}>เคล็ดลับ</Text>
              </View>

              <View style={styles.tipsList}>
                {parsedRecipe.tips.map((tip, index) => (
                  <View key={index} style={[styles.tipItem, { borderColor: colors.border }]}>
                    <View style={[styles.ingredientDot, { backgroundColor: colors.primary }]} />
                    <Text style={[styles.tipText, { color: colors.text }]}>{tip}</Text>
                  </View>
                ))}
              </View>
            </View>
          )}

          {/* Date Info */}
          <View style={[styles.dateInfo, { backgroundColor: colors.inputBackground, borderColor: colors.border }]}>
            <Ionicons name="bookmark-outline" size={16} color={colors.textSecondary} />
            <Text style={[styles.dateText, { color: colors.textSecondary }]}>
              บันทึกเมื่อ{" "}
              {new Date(recipe.savedAt).toLocaleDateString("th-TH", {
                day: "numeric",
                month: "long",
                year: "numeric",
              })}
            </Text>
          </View>

          {/* Corner Decorations */}
          <View style={[styles.cornerBottomLeft, { borderColor: colors.border }]} />
          <View style={[styles.cornerBottomRight, { borderColor: colors.border }]} />
        </Animated.View>
      </ScrollView>

      {/* Collection Modal */}
      <Modal
        visible={collectionModalVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setCollectionModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View
            style={[
              styles.modalContent,
              {
                backgroundColor: colors.background,
                paddingBottom: insets.bottom + 24,
              },
            ]}
          >
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, { color: colors.text }]}>เลือกคอลเลคชัน</Text>
              <TouchableOpacity
                onPress={() => setCollectionModalVisible(false)}
                activeOpacity={0.7}
                style={[styles.modalCloseButton, { backgroundColor: colors.card, borderColor: colors.border }]}
              >
                <Ionicons name="close" size={20} color={colors.text} />
              </TouchableOpacity>
            </View>

            {collections.length === 0 ? (
              <View style={styles.emptyCollections}>
                <View style={[styles.emptyIcon, { backgroundColor: colors.card, borderColor: colors.border }]}>
                  <Ionicons name="folder-outline" size={32} color={colors.textSecondary} />
                </View>
                <Text style={[styles.emptyTitle, { color: colors.text }]}>ไม่มีคอลเลคชั่น</Text>
                <Text style={[styles.emptySubtitle, { color: colors.textSecondary }]}>
                  สร้างคอลเลกชันเพื่อจัดระเบียบสูตรอาหาร
                </Text>
                <TouchableOpacity
                  onPress={() => {
                    setCollectionModalVisible(false)
                    navigation.navigate("Collections")
                  }}
                  activeOpacity={0.8}
                  style={[styles.createButton, { backgroundColor: colors.primary }]}
                >
                  <Text style={styles.createButtonText}>สร้าง</Text>
                </TouchableOpacity>
              </View>
            ) : (
              <FlatList
                data={collections}
                keyExtractor={(item) => item.id}
                showsVerticalScrollIndicator={false}
                renderItem={({ item }) => {
                  const isInCollection = isRecipeInCollection(item.id, recipe.id)
                  return (
                    <TouchableOpacity
                      onPress={() => handleAddToCollection(item.id)}
                      disabled={isInCollection}
                      activeOpacity={0.8}
                      style={[
                        styles.collectionItem,
                        {
                          backgroundColor: colors.card,
                          opacity: isInCollection ? 0.5 : 1,
                          borderColor: isInCollection ? colors.primary : colors.border,
                        },
                      ]}
                    >
                      <View
                        style={[
                          styles.collectionIcon,
                          { backgroundColor: item.color || colors.primary, opacity: 0.2 },
                        ]}
                      >
                        <Ionicons name="folder" size={24} color={item.color || colors.primary} />
                      </View>
                      <View style={styles.collectionInfo}>
                        <Text style={[styles.collectionName, { color: colors.text }]}>{item.name}</Text>
                        <Text style={[styles.collectionCount, { color: colors.textSecondary }]}>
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

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  heroImage: {
    width: "100%",
    height: height * 0.45,
    position: "absolute",
    top: 0,
  },
  heroGradient: {
    width: "100%",
    height: height * 0.45,
    position: "absolute",
    top: 0,
  },
  headerButtons: {
    position: "absolute",
    left: 0,
    right: 0,
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: 24,
    zIndex: 10,
  },
  headerButton: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: "rgba(253, 252, 251, 0.95)",
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "rgba(139, 115, 85, 0.15)",
  },
  scrollView: {
    flex: 1,
  },
  titleSection: {
    paddingHorizontal: 24,
    paddingBottom: 32,
  },
  recipeTitle: {
    fontSize: 36,
    fontWeight: "200",
    letterSpacing: 4,
    marginBottom: 12,
  },
  decorativeDivider: {
    flexDirection: "row",
    alignItems: "center",
    marginVertical: 16,
  },
  dividerDot: {
    width: 4,
    height: 4,
    borderRadius: 2,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    marginHorizontal: 12,
  },
  recipeLabelContainer: {
    flexDirection: "row",
    alignItems: "center",
  },
  recipeLabel: {
    fontSize: 13,
    letterSpacing: 2,
    fontWeight: "400",
  },
  mainContent: {
    paddingBottom: 40,
  },
  infoCardsContainer: {
    paddingHorizontal: 24,
    marginBottom: 32,
    marginTop: 25,
  },
  infoCardsRow: {
    flexDirection: "row",
    gap: 16,
  },
  infoCard: {
    flex: 1,
    borderRadius: 16,
    padding: 20,
    alignItems: "center",
    borderWidth: 1,
  },
  infoCardValue: {
    fontSize: 18,
    fontWeight: "300",
    marginTop: 12,
    letterSpacing: 1,
  },
  infoCardLabel: {
    fontSize: 14,
    letterSpacing: 1.5,
    marginTop: 4,
  },
  sectionContainer: {
    paddingHorizontal: 24,
    marginBottom: 32,
  },
  actionButtonsContainer: {
    paddingHorizontal: 24,
    marginBottom: 32,
  },
  secondaryActions: {
    flexDirection: "row",
    gap: 12,
  },
  secondaryButton: {
    flex: 1,
    borderRadius: 14,
    padding: 16,
    alignItems: "center",
    borderWidth: 1,
  },
  secondaryButtonText: {
    fontSize: 11,
    fontWeight: "500",
    letterSpacing: 1.5,
    marginTop: 8,
  },
  section: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 20,
    marginBottom: 16,
    marginHorizontal: 24,
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: "500",
    letterSpacing: 2,
  },
  servingsController: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 14,
    marginBottom: 16,
  },
  servingsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  servingsLabel: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  servingsText: {
    fontSize: 13,
    letterSpacing: 1,
  },
  servingsControls: {
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
  },
  servingsButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  servingsNumber: {
    fontSize: 18,
    fontWeight: "500",
  },
  servingsUnit: {
    fontSize: 12,
    fontWeight: "400",
  },
  resetButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 4,
    marginTop: 10,
  },
  resetText: {
    fontSize: 11,
    letterSpacing: 1,
  },
  ingredientsList: {
    gap: 10,
  },
  ingredientItem: {
    flexDirection: "row",
    alignItems: "flex-start",
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  ingredientDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginTop: 6,
    marginRight: 12,
  },
  ingredientContent: {
    flex: 1,
  },
  ingredientName: {
    fontSize: 15,
    lineHeight: 22,
    fontWeight: "400",
  },
  ingredientAmount: {
    fontSize: 13,
    marginTop: 2,
    letterSpacing: 0.5,
  },
  stepsList: {
    gap: 20,
  },
  stepItem: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 14,
  },
  stepNumber: {
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  stepNumberText: {
    fontSize: 14,
    fontWeight: "500",
  },
  stepText: {
    flex: 1,
    fontSize: 15,
    lineHeight: 24,
    paddingTop: 4,
  },
  tipsList: {
    gap: 10,
  },
  tipItem: {
    flexDirection: "row",
    alignItems: "flex-start",
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  tipText: {
    flex: 1,
    fontSize: 15,
    lineHeight: 22,
  },
  dateInfo: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 12,
    borderWidth: 1,
    marginHorizontal: 24,
    marginBottom: 40,
  },
  dateText: {
    fontSize: 12,
    letterSpacing: 0.5,
  },
  cornerBottomLeft: {
    position: "absolute",
    bottom: 40,
    left: 24,
    width: 24,
    height: 24,
    borderBottomWidth: 1,
    borderLeftWidth: 1,
  },
  cornerBottomRight: {
    position: "absolute",
    bottom: 40,
    right: 24,
    width: 24,
    height: 24,
    borderBottomWidth: 1,
    borderRightWidth: 1,
  },
  modalOverlay: {
    flex: 1,
    justifyContent: "flex-end",
    backgroundColor: "rgba(0,0,0,0.5)",
  },
  modalContent: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
    maxHeight: height * 0.7,
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 24,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: "300",
    letterSpacing: 3,
  },
  modalCloseButton: {
    width: 36,
    height: 36,
    borderRadius: 10,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1,
  },
  emptyCollections: {
    padding: 40,
    alignItems: "center",
  },
  emptyIcon: {
    width: 64,
    height: 64,
    borderRadius: 16,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 20,
    borderWidth: 1,
  },
  emptyTitle: {
    fontSize: 14,
    fontWeight: "400",
    letterSpacing: 2,
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 12,
    textAlign: "center",
    marginBottom: 24,
    letterSpacing: 1,
  },
  createButton: {
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 10,
  },
  createButtonText: {
    color: "#FFFFFF",
    fontWeight: "500",
    fontSize: 14,
    letterSpacing: 2,
  },
  collectionItem: {
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
  },
  collectionIcon: {
    width: 48,
    height: 48,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 16,
  },
  collectionInfo: {
    flex: 1,
  },
  collectionName: {
    fontSize: 14,
    fontWeight: "500",
    letterSpacing: 1,
    marginBottom: 4,
  },
  collectionCount: {
    fontSize: 11,
    letterSpacing: 1,
  },
})

export default AIRecipeDetail
