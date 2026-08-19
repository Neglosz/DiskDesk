import { View, Text, ScrollView, TouchableOpacity, StyleSheet, Animated, Alert, Dimensions } from "react-native"
import { useSafeAreaInsets } from "react-native-safe-area-context"
import { Ionicons } from "@expo/vector-icons"
import { LinearGradient } from "expo-linear-gradient"
import { useTheme, useShoppingList, useAuth } from "../hooks"
import { useState, useMemo, useEffect, useRef } from "react"
import { useDispatch } from "react-redux"
import { addShoppingList, saveShoppingList } from "../redux/slices/shoppingListSlice"
import { parseServings, scaleIngredients, parseAmount, extractUnit } from "../utils/ingredientScaling"

const { width } = Dimensions.get("window")

const IngredientsScreen = ({ route, navigation }) => {
  const insets = useSafeAreaInsets()
  const { colors } = useTheme()
  const { menuItem } = route.params
  const { shoppingLists, createShoppingListFromRecipe, deleteShoppingListFull, fetchShoppingLists } = useShoppingList()
  const { user } = useAuth()
  const dispatch = useDispatch()

  // Parse original servings from menuItem
  const originalServings = useMemo(() => {
    return parseServings(menuItem.servings)
  }, [menuItem.servings])

  // State for current servings
  const [currentServings, setCurrentServings] = useState(originalServings)

  // State for selected ingredients
  const [selectedIngredients, setSelectedIngredients] = useState(new Set())

  // Animation values
  const fadeAnim = useRef(new Animated.Value(0)).current
  const headerAnim = useRef(new Animated.Value(0)).current
  const titleSlide = useRef(new Animated.Value(30)).current
  const circleScale1 = useRef(new Animated.Value(0)).current
  const circleScale2 = useRef(new Animated.Value(0)).current
  const servingsAnim = useRef(new Animated.Value(0)).current
  const ingredientAnims = useRef([]).current
  const buttonAnim = useRef(new Animated.Value(0)).current

  // Calculate scaled ingredients
  const scaledIngredients = useMemo(() => {
    if (!menuItem.ingredients) return []
    return scaleIngredients(menuItem.ingredients, originalServings, currentServings)
  }, [menuItem.ingredients, originalServings, currentServings])

  // Initialize animations for ingredients
  useEffect(() => {
    ingredientAnims.length = 0
    scaledIngredients.forEach((_, index) => {
      ingredientAnims[index] = new Animated.Value(0)
    })
  }, [scaledIngredients.length])

  // Entrance animations
  useEffect(() => {
    // Header and basic animations
    Animated.sequence([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 600,
        useNativeDriver: true,
      }),
      Animated.parallel([
        Animated.timing(headerAnim, {
          toValue: 1,
          duration: 700,
          useNativeDriver: true,
        }),
        Animated.timing(titleSlide, {
          toValue: 0,
          duration: 700,
          useNativeDriver: true,
        }),
      ]),
    ]).start()

    // Decorative circles (parallel)
    Animated.stagger(200, [
      Animated.spring(circleScale1, {
        toValue: 1,
        tension: 20,
        friction: 7,
        useNativeDriver: true,
      }),
      Animated.spring(circleScale2, {
        toValue: 1,
        tension: 20,
        friction: 7,
        useNativeDriver: true,
      }),
    ]).start()

    // Servings card - แสดงเร็วขึ้น (delay เพียง 400ms)
    Animated.timing(servingsAnim, {
      toValue: 1,
      duration: 600,
      delay: 1000,
      useNativeDriver: true,
    }).start()

    // Stagger ingredient animations
    const animations = ingredientAnims.map((anim, index) =>
      Animated.timing(anim, {
        toValue: 1,
        duration: 500,
        delay: index * 60,
        useNativeDriver: true,
      }),
    )
    Animated.stagger(40, animations).start()

    // Button animation
    Animated.timing(buttonAnim, {
      toValue: 1,
      duration: 600,
      delay: 1000,
      useNativeDriver: true,
    }).start()
  }, [])

  // Handlers for adjusting servings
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

  // Toggle ingredient selection
  const toggleIngredient = (index) => {
    const newSelected = new Set(selectedIngredients)
    if (newSelected.has(index)) {
      newSelected.delete(index)
    } else {
      newSelected.add(index)
    }
    setSelectedIngredients(newSelected)
  }

  // Select all ingredients
  const selectAllIngredients = () => {
    const allIndices = scaledIngredients.map((_, index) => index)
    setSelectedIngredients(new Set(allIndices))
  }

  // Clear all selections
  const clearAllSelections = () => {
    setSelectedIngredients(new Set())
  }

  // Check if recipe already has a shopping list
  const hasExistingShoppingList = useMemo(() => {
    const actualMenuId = menuItem.id || menuItem.menuId
    return shoppingLists.some((list) => list.recipeId === actualMenuId)
  }, [shoppingLists, menuItem.id, menuItem.menuId])

  // Add selected ingredients to shopping list
  const handleAddToShoppingList = async () => {
    if (selectedIngredients.size === 0) {
      Alert.alert("แจ้งเตือน", "กรุณาเลือกวัตถุดิบอย่างน้อย 1 รายการ")
      return
    }

    const addToList = async (shouldReplace = false) => {
      try {
        const actualMenuId = menuItem.id || menuItem.menuId

        const selectedItems = scaledIngredients
          .filter((_, index) => selectedIngredients.has(index))
          .map((item, idx) => {
            const quantity = parseAmount(item.amount)
            const unit = extractUnit(item.amount)

            return {
              id: `${Date.now()}-${idx}-${Math.random().toString(36).substr(2, 9)}`,
              name: item.name,
              quantity: quantity !== null ? quantity.toString() : "",
              unit: unit || "",
              checked: false,
            }
          })

        let updatedLists = [...shoppingLists]
        if (shouldReplace) {
          updatedLists = shoppingLists.filter((list) => list.recipeId !== actualMenuId)
        }

        const newList = {
          id: `list-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
          recipeId: actualMenuId,
          recipeName: menuItem.name,
          recipeImage: typeof menuItem.image === "string" ? menuItem.image : null,
          items: selectedItems,
          createdAt: new Date().toISOString(),
        }

        if (!user) {
          Alert.alert("ข้อผิดพลาด", "กรุณาเข้าสู่ระบบก่อน")
          return
        }

        dispatch(addShoppingList(newList))
        await dispatch(
          saveShoppingList({
            userId: user.uid,
            lists: [...updatedLists, newList],
          }),
        ).unwrap()

        await fetchShoppingLists()
        Alert.alert("สำเร็จ", "เพิ่มวัตถุดิบไปยังรายการซื้อของเรียบร้อยแล้ว")
        setSelectedIngredients(new Set())
      } catch (error) {
        console.error("Error adding to shopping list:", error)
        Alert.alert("ข้อผิดพลาด", "ไม่สามารถเพิ่มรายการซื้อได้")
      }
    }

    if (hasExistingShoppingList) {
      Alert.alert("แจ้งเตือน", "คุณได้เพิ่มรายการซื้อของของเมนูนี้ไปแล้ว\nต้องการลบรายการเก่าและเพิ่มรายการใหม่หรือไม่?", [
        {
          text: "ยกเลิก",
          style: "cancel",
        },
        {
          text: "แทนที่รายการเก่า",
          style: "destructive",
          onPress: async () => {
            await addToList(true)
          },
        },
      ])
    } else {
      await addToList(false)
    }
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Decorative corner marks */}
      <View style={[styles.cornerTopLeft, { borderColor: colors.border }]} />
      <View style={[styles.cornerBottomRight, { borderColor: colors.border }]} />

      {/* Header */}
      <Animated.View
        style={[
          styles.header,
          {
            paddingTop: insets.top + 20,
            opacity: headerAnim,
          },
        ]}
      >
        <TouchableOpacity style={[styles.backButton, { backgroundColor: colors.inputBackground, borderColor: colors.border }]} onPress={() => navigation.goBack()} activeOpacity={0.7}>
          <Ionicons name="arrow-back" size={22} color={colors.primary} />
        </TouchableOpacity>

        <Animated.View style={[styles.headerCenter, { transform: [{ translateY: titleSlide }] }]}>
          <Text style={[styles.headerTitle, { color: colors.text }]}>วัตถุดิบ</Text>
          <View style={styles.headerDivider}>
            <View style={[styles.headerDot, { backgroundColor: colors.primary }]} />
            <View style={[styles.headerDot, styles.headerDotMiddle, { backgroundColor: colors.primary }]} />
            <View style={[styles.headerDot, { backgroundColor: colors.primary }]} />
          </View>
        </Animated.View>

        <View style={{ width: 40 }} />
      </Animated.View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={[styles.scrollContent, { paddingBottom: insets.bottom + 40 }]}
        showsVerticalScrollIndicator={false}
      >
        {/* Recipe Name with Decorative Circles */}
        <Animated.View style={[styles.recipeSection, { opacity: fadeAnim }]}>
          <View style={styles.circleContainer}>
            <Animated.View
              style={[styles.decorativeCircle, styles.circle1, { borderColor: colors.border, transform: [{ scale: circleScale1 }] }]}
            />
            <Animated.View
              style={[styles.decorativeCircle, styles.circle2, { borderColor: colors.border, backgroundColor: colors.inputBackground, transform: [{ scale: circleScale2 }] }]}
            />
            <View style={styles.iconCircle}>
              <Ionicons name="restaurant-outline" size={28} color={colors.primary} />
            </View>
          </View>
          <Text style={[styles.recipeName, { color: colors.text }]} numberOfLines={2}>
            {menuItem.name}
          </Text>
        </Animated.View>

        {/* Servings Controller */}
        <Animated.View
          style={[
            styles.servingsCard,
            {
              backgroundColor: colors.card,
              borderColor: colors.border,
              opacity: servingsAnim,
              transform: [
                {
                  translateY: servingsAnim.interpolate({
                    inputRange: [0, 1],
                    outputRange: [30, 0],
                  }),
                },
              ],
            },
          ]}
        >
          <View style={styles.servingsHeader}>
            <Ionicons name="people-outline" size={20} color={colors.primary} />
            <Text style={[styles.servingsLabel, { color: colors.primary }]}>จำนวนคน</Text>
          </View>

          <View style={styles.servingsControls}>
            <TouchableOpacity
              onPress={decreaseServings}
              style={[styles.servingsButton, { backgroundColor: colors.inputBackground, borderColor: colors.border }, currentServings <= 1 && styles.servingsButtonDisabled]}
              disabled={currentServings <= 1}
              activeOpacity={0.7}
            >
              <Ionicons name="remove" size={20} color={colors.primary} />
            </TouchableOpacity>

            <View style={styles.servingsDisplay}>
              <Text style={[styles.servingsNumber, { color: colors.primary }]}>{currentServings}</Text>
              <Text style={[styles.servingsUnit, { color: colors.textSecondary }]}>คน</Text>
            </View>

            <TouchableOpacity
              onPress={increaseServings}
              style={[styles.servingsButton, { backgroundColor: colors.inputBackground, borderColor: colors.border }, currentServings >= 99 && styles.servingsButtonDisabled]}
              disabled={currentServings >= 99}
              activeOpacity={0.7}
            >
              <Ionicons name="add" size={20} color={colors.primary} />
            </TouchableOpacity>
          </View>

          {currentServings !== originalServings && (
            <TouchableOpacity onPress={resetServings} style={styles.resetButton} activeOpacity={0.7}>
              <Ionicons name="refresh-outline" size={16} color={colors.primary} />
              <Text style={[styles.resetText, { color: colors.primary }]}>รีเซ็ตเป็น {originalServings} คน</Text>
            </TouchableOpacity>
          )}
        </Animated.View>

        {/* Section Divider */}
        <View style={styles.sectionDivider}>
          <View style={[styles.dividerLine, { backgroundColor: colors.border }]} />
          <View style={[styles.dividerDot, { backgroundColor: colors.primary }]} />
          <View style={[styles.dividerLine, { backgroundColor: colors.border }]} />
        </View>

        {/* Ingredients List Header */}
        <View style={styles.ingredientsHeader}>
          <Text style={[styles.ingredientsTitle, { color: colors.text }]}>รายการวัตถุดิบ</Text>
          <View style={[styles.countBadge, { backgroundColor: colors.inputBackground, borderColor: colors.border }]}>
            <Text style={[styles.countText, { color: colors.primary }]}>{scaledIngredients.length}</Text>
          </View>
        </View>

        {/* Selection Controls */}
        {scaledIngredients.length > 0 && (
          <View style={styles.selectionControls}>
            <TouchableOpacity
              onPress={
                selectedIngredients.size === scaledIngredients.length ? clearAllSelections : selectAllIngredients
              }
              style={styles.selectAllButton}
              activeOpacity={0.7}
            >
              <Ionicons
                name={selectedIngredients.size === scaledIngredients.length ? "checkbox" : "square-outline"}
                size={18}
                color={colors.primary}
              />
              <Text style={[styles.selectAllText, { color: colors.primary }]}>
                {selectedIngredients.size === scaledIngredients.length ? "ยกเลิกทั้งหมด" : "เลือกทั้งหมด"}
              </Text>
            </TouchableOpacity>
            <Text style={[styles.selectedCount, { color: colors.textSecondary }]}>
              {selectedIngredients.size}/{scaledIngredients.length}
            </Text>
          </View>
        )}

        {/* Ingredients List */}
        {scaledIngredients && scaledIngredients.length > 0 ? (
          scaledIngredients.map((item, index) => {
            const translateY =
              ingredientAnims[index]?.interpolate({
                inputRange: [0, 1],
                outputRange: [20, 0],
              }) || 0

            const isSelected = selectedIngredients.has(index)

            return (
              <Animated.View
                key={index}
                style={{
                  opacity: ingredientAnims[index] || 1,
                  transform: [{ translateY }],
                }}
              >
                <TouchableOpacity
                  onPress={() => toggleIngredient(index)}
                  activeOpacity={0.7}
                  style={[styles.ingredientCard, { backgroundColor: colors.card, borderColor: colors.border }, isSelected && { backgroundColor: colors.inputBackground, borderColor: colors.primary }]}
                >
                  <View style={styles.ingredientLeft}>
                    <View style={[styles.checkBox, { borderColor: colors.border }, isSelected && { backgroundColor: colors.primary, borderColor: colors.primary }]}>
                      {isSelected && <Ionicons name="checkmark" size={16} color={colors.background} />}
                    </View>
                    <View style={styles.ingredientInfo}>
                      <Text style={[styles.ingredientName, { color: colors.text }]}>{item.name}</Text>
                      <Text style={[styles.ingredientAmount, { color: colors.primary }]}>{item.amount}</Text>
                    </View>
                  </View>
                  <View style={[styles.ingredientNumber, { backgroundColor: colors.inputBackground, borderColor: colors.border }]}>
                    <Text style={[styles.ingredientNumberText, { color: colors.primary }]}>{String(index + 1).padStart(2, "0")}</Text>
                  </View>
                </TouchableOpacity>
              </Animated.View>
            )
          })
        ) : (
          <View style={styles.emptyContainer}>
            <Ionicons name="nutrition-outline" size={60} color={colors.border} />
            <Text style={[styles.emptyText, { color: colors.textSecondary }]}>ยังไม่มีข้อมูลวัตถุดิบ</Text>
          </View>
        )}

        {/* Add Button - อยู่ข้างล่างสุดของหน้า */}
        {scaledIngredients.length > 0 && (
          <Animated.View
            style={[
              {
                marginTop: 32,
                opacity: buttonAnim,
                transform: [
                  {
                    translateY: buttonAnim.interpolate({
                      inputRange: [0, 1],
                      outputRange: [30, 0],
                    }),
                  },
                ],
              },
            ]}
          >
            <TouchableOpacity
              onPress={handleAddToShoppingList}
              disabled={selectedIngredients.size === 0}
              activeOpacity={0.85}
              style={[styles.addButton, selectedIngredients.size === 0 && styles.addButtonDisabled]}
            >
              <View
                style={[styles.addButtonGradient, { backgroundColor: selectedIngredients.size > 0 ? colors.primary : colors.border }]}
              >
                <Ionicons name="cart-outline" size={22} color={colors.background} />
                <Text style={[styles.addButtonText, { color: colors.background }]}>เพิ่มไปยังรายการซื้อของ</Text>
                {hasExistingShoppingList && selectedIngredients.size > 0 && (
                  <View style={styles.warningBadge}>
                    <Ionicons name="alert-circle" size={16} color={colors.accent} />
                  </View>
                )}
              </View>
            </TouchableOpacity>
            {hasExistingShoppingList && selectedIngredients.size > 0 && (
              <Text style={[styles.warningText, { color: colors.textSecondary }]}>มีรายการซื้อของของเมนูนี้อยู่แล้ว</Text>
            )}
          </Animated.View>
        )}
      </ScrollView>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  cornerTopLeft: {
    position: "absolute",
    top: 60,
    left: 20,
    width: 24,
    height: 24,
    borderTopWidth: 1.5,
    borderLeftWidth: 1.5,
    zIndex: 1,
  },
  cornerBottomRight: {
    position: "absolute",
    bottom: 60,
    right: 20,
    width: 24,
    height: 24,
    borderBottomWidth: 1.5,
    borderRightWidth: 1.5,
    zIndex: 1,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 24,
    paddingBottom: 20,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1,
  },
  headerCenter: {
    alignItems: "center",
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: "300",
    letterSpacing: 8,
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
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 24,
    paddingTop: 12,
  },
  recipeSection: {
    alignItems: "center",
    marginBottom: 32,
  },
  circleContainer: {
    width: 100,
    height: 100,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 20,
  },
  decorativeCircle: {
    position: "absolute",
    borderRadius: 1000,
    borderWidth: 1,
  },
  circle1: {
    width: 90,
    height: 90,
  },
  circle2: {
    width: 60,
    height: 60,
  },
  iconCircle: {
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: "center",
    alignItems: "center",
  },
  recipeName: {
    fontSize: 22,
    fontWeight: "300",
    letterSpacing: 2,
    textAlign: "center",
    lineHeight: 30,
    paddingHorizontal: 20,
  },
  servingsCard: {
    borderRadius: 20,
    padding: 24,
    marginBottom: 32,
    borderWidth: 1,
  },
  servingsHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    marginBottom: 20,
  },
  servingsLabel: {
    fontSize: 13,
    fontWeight: "400",
    letterSpacing: 3,
  },
  servingsControls: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 24,
  },
  servingsButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  servingsButtonDisabled: {
    opacity: 0.3,
  },
  servingsDisplay: {
    alignItems: "center",
    minWidth: 80,
  },
  servingsNumber: {
    fontSize: 36,
    fontWeight: "200",
    letterSpacing: 2,
  },
  servingsUnit: {
    fontSize: 11,
    fontWeight: "400",
    letterSpacing: 2,
    marginTop: 2,
  },
  resetButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    marginTop: 16,
    paddingVertical: 10,
  },
  resetText: {
    fontSize: 12,
    fontWeight: "400",
    letterSpacing: 1,
  },
  sectionDivider: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 28,
    gap: 12,
  },
  dividerLine: {
    width: 40,
    height: 1,
  },
  dividerDot: {
    width: 4,
    height: 4,
    borderRadius: 2,
  },
  ingredientsHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 16,
  },
  ingredientsTitle: {
    fontSize: 15,
    fontWeight: "400",
    letterSpacing: 4,
  },
  countBadge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
    borderWidth: 1,
  },
  countText: {
    fontSize: 12,
    fontWeight: "500",
    letterSpacing: 1,
  },
  selectionControls: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 16,
    paddingHorizontal: 4,
  },
  selectAllButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  selectAllText: {
    fontSize: 13,
    fontWeight: "400",
    letterSpacing: 1,
  },
  selectedCount: {
    fontSize: 12,
    fontWeight: "400",
    letterSpacing: 1,
  },
  ingredientCard: {
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderWidth: 1,
  },
  ingredientLeft: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
    gap: 14,
  },
  checkBox: {
    width: 24,
    height: 24,
    borderRadius: 6,
    borderWidth: 1.5,
    justifyContent: "center",
    alignItems: "center",
  },
  ingredientInfo: {
    flex: 1,
    gap: 4,
  },
  ingredientName: {
    fontSize: 15,
    fontWeight: "400",
    letterSpacing: 0.5,
    lineHeight: 20,
  },
  ingredientAmount: {
    fontSize: 12,
    fontWeight: "400",
    letterSpacing: 0.5,
  },
  ingredientNumber: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1,
  },
  ingredientNumberText: {
    fontSize: 12,
    fontWeight: "500",
    letterSpacing: 1,
  },
  emptyContainer: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 60,
    gap: 16,
  },
  emptyText: {
    fontSize: 14,
    fontWeight: "400",
    letterSpacing: 2,
  },
  addButton: {
    width: "100%",
    borderRadius: 16,
    overflow: "hidden",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 12,
    elevation: 8,
  },
  addButtonDisabled: {
    shadowOpacity: 0.05,
    elevation: 2,
  },
  addButtonGradient: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    paddingVertical: 18,
    paddingHorizontal: 24,
    borderRadius: 16,
  },
  addButtonText: {
    fontSize: 15,
    fontWeight: "400",
    letterSpacing: 2,
  },
  warningBadge: {
    marginLeft: 4,
  },
  warningText: {
    fontSize: 11,
    fontWeight: "400",
    letterSpacing: 1,
    textAlign: "center",
    marginTop: 8,
  },
})

export default IngredientsScreen