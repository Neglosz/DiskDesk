import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  Alert,
  Image,
  Modal,
  TextInput,
  StyleSheet,
  Animated,
  Dimensions,
} from "react-native"
import { Ionicons } from "@expo/vector-icons"
import { useTheme } from "../hooks"
import { useCollection } from "../hooks"
import { useRecipe } from "../hooks"
import { useSafeAreaInsets } from "react-native-safe-area-context"
import { useState, useEffect, useRef } from "react"
import { LinearGradient } from "expo-linear-gradient"
import { menuData } from "../data/menuData"

const { width } = Dimensions.get("window")

const CollectionDetailScreen = ({ route, navigation }) => {
  const insets = useSafeAreaInsets()
  const { colors } = useTheme()
  const { collection } = route.params
  const { removeRecipeFromCollection, updateCollection, collections } = useCollection()
  const { getRecipeById } = useRecipe()

  const [recipes, setRecipes] = useState([])
  const [loading, setLoading] = useState(true)
  const [editModalVisible, setEditModalVisible] = useState(false)
  const [editName, setEditName] = useState(collection.name)
  const [editDescription, setEditDescription] = useState(collection.description || "")
  const [editColor, setEditColor] = useState(collection.color)

  const fadeAnim = useRef(new Animated.Value(0)).current
  const slideAnim = useRef(new Animated.Value(30)).current

  const colorOptions = [
    { color: "#8B7355", name: "น้ำตาล" },
    { color: "#9B8B7E", name: "ทราย" },
    { color: "#A89080", name: "เบจ" },
    { color: "#8B8B7A", name: "มอส" },
    { color: "#9A8B7D", name: "ทอง" },
    { color: "#7B8B8B", name: "เทา" },
  ]

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 600,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 600,
        useNativeDriver: true,
      }),
    ]).start()
  }, [])

  // ดึงข้อมูลสูตรอาหารทั้งหมดในคอลเลคชัน
  useEffect(() => {
    const loadRecipes = async () => {
      setLoading(true)
      try {
        const currentCollection = collections.find((c) => c.id === collection.id)
        const recipesInCollection = currentCollection?.recipes || collection.recipes || []

        if (recipesInCollection.length > 0 && recipesInCollection[0].id) {
          setRecipes(recipesInCollection)
        } else {
          const loadedRecipes = []
          for (const item of recipesInCollection) {
            const recipeId = typeof item === "string" ? item : item.id
            let recipe = menuData.find((r) => r.id === recipeId)

            if (!recipe) {
              try {
                recipe = await getRecipeById(recipeId)
              } catch (error) {
                console.error("Error loading recipe:", recipeId, error)
              }
            }

            if (recipe) {
              loadedRecipes.push(recipe)
            }
          }
          setRecipes(loadedRecipes)
        }
      } catch (error) {
        console.error("Error loading recipes:", error)
      } finally {
        setLoading(false)
      }
    }

    loadRecipes()
  }, [collection.id, collections])

  const handleRemoveRecipe = (recipeId, recipeName) => {
    Alert.alert("ลบสูตรอาหาร", `คุณต้องการลบ "${recipeName}" ออกจากคอลเลคชันนี้ใช่หรือไม่?`, [
      { text: "ยกเลิก", style: "cancel" },
      {
        text: "ลบ",
        style: "destructive",
        onPress: async () => {
          try {
            await removeRecipeFromCollection(collection.id, recipeId)
            setRecipes((prev) => prev.filter((r) => r.id !== recipeId))
            Alert.alert("สำเร็จ", "ลบสูตรออกจากคอลเลคชันเรียบร้อยแล้ว")
          } catch (error) {
            Alert.alert("ข้อผิดพลาด", "ไม่สามารถลบสูตรได้")
          }
        },
      },
    ])
  }

  const handleEditCollection = async () => {
    if (!editName.trim()) {
      Alert.alert("ข้อผิดพลาด", "กรุณากรอกชื่อคอลเลคชัน")
      return
    }

    try {
      await updateCollection(collection.id, editName.trim(), editDescription.trim(), editColor)
      setEditModalVisible(false)
      Alert.alert("สำเร็จ", "แก้ไขคอลเลคชันเรียบร้อยแล้ว")
      navigation.setOptions({ title: editName.trim() })
    } catch (error) {
      Alert.alert("ข้อผิดพลาด", "ไม่สามารถแก้ไขคอลเลคชันได้")
    }
  }

  const RecipeItem = ({ item, index }) => {
    const itemFadeAnim = useRef(new Animated.Value(0)).current
    const itemSlideAnim = useRef(new Animated.Value(20)).current

    useEffect(() => {
      Animated.parallel([
        Animated.timing(itemFadeAnim, {
          toValue: 1,
          duration: 400,
          delay: index * 100,
          useNativeDriver: true,
        }),
        Animated.timing(itemSlideAnim, {
          toValue: 0,
          duration: 400,
          delay: index * 100,
          useNativeDriver: true,
        }),
      ]).start()
    }, [])

    return (
      <Animated.View
        style={{
          opacity: itemFadeAnim,
          transform: [{ translateY: itemSlideAnim }],
        }}
      >
        <TouchableOpacity
          style={[styles.recipeCard, { backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border }]}
          onPress={() => navigation.navigate("DetailMenu", { menuItem: item })}
          activeOpacity={0.7}
        >
          {/* Decorative corner */}
          <View style={[styles.cornerDecor, { borderColor: colors.primary }]} />

          <View style={styles.recipeImageContainer}>
            <Image
              source={typeof item.image === "string" ? { uri: item.image } : item.image}
              style={styles.recipeImage}
              resizeMode="cover"
            />
            <LinearGradient colors={["transparent", "rgba(0,0,0,0.3)"]} style={styles.imageGradient} />
          </View>

          <View style={styles.recipeContent}>
            <Text style={[styles.recipeName, { color: colors.text }]} numberOfLines={2}>
              {item.name}
            </Text>

            {item.time && (
              <View style={styles.recipeTimeContainer}>
                <View style={[styles.timeDot, { backgroundColor: colors.primary }]} />
                <Text style={[styles.recipeTime, { color: colors.textSecondary }]}>{item.time}</Text>
              </View>
            )}

            <TouchableOpacity
              onPress={() => handleRemoveRecipe(item.id, item.name)}
              style={[styles.removeButton, { backgroundColor: colors.inputBackground }]}
              activeOpacity={0.7}
            >
              <Ionicons name="close" size={16} color={colors.error} />
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      </Animated.View>
    )
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <LinearGradient colors={colors.gradient} style={StyleSheet.absoluteFillObject} />

      {/* Elegant Header */}
      <Animated.View
        style={[
          styles.header,
          {
            paddingTop: insets.top + 15,
            opacity: fadeAnim,
            transform: [{ translateY: slideAnim }],
          },
        ]}
      >
        {/* Back Button */}
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={[styles.backButton, { backgroundColor: colors.card }]}
          activeOpacity={0.7}
        >
          <Ionicons name="arrow-back" size={22} color={colors.text} />
        </TouchableOpacity>

        {/* Collection Info */}
        <View style={styles.headerContent}>
          <View style={styles.headerTop}>
            <View style={[styles.colorIndicator, { backgroundColor: editColor }]} />
            <Text style={[styles.collectionTitle, { color: colors.text }]} numberOfLines={1}>
              {editName}
            </Text>
          </View>

          {editDescription ? (
            <Text style={[styles.collectionDescription, { color: colors.textSecondary }]} numberOfLines={2}>
              {editDescription}
            </Text>
          ) : null}

          <View style={styles.statsContainer}>
            <View style={[styles.statsDivider, { backgroundColor: colors.border }]} />
            <View style={styles.statsContent}>
              <Ionicons name="book-outline" size={14} color={colors.primary} />
              <Text style={[styles.statsText, { color: colors.textSecondary }]}>{recipes.length} สูตร</Text>
            </View>
            <View style={[styles.statsDivider, { backgroundColor: colors.border }]} />
          </View>
        </View>

        {/* Edit Button */}
        <TouchableOpacity
          onPress={() => setEditModalVisible(true)}
          style={[styles.editButton, { backgroundColor: colors.card }]}
          activeOpacity={0.7}
        >
          <Ionicons name="create-outline" size={20} color={colors.primary} />
        </TouchableOpacity>
      </Animated.View>

      {/* Recipe List */}
      {loading ? (
        <View style={styles.centerContainer}>
          <View style={[styles.loadingCircle, { borderColor: colors.primary }]} />
          <Text style={[styles.loadingText, { color: colors.textSecondary }]}>กำลังโหลด...</Text>
        </View>
      ) : recipes.length === 0 ? (
        <Animated.View
          style={[
            styles.emptyContainer,
            {
              opacity: fadeAnim,
              transform: [{ translateY: slideAnim }],
            },
          ]}
        >
          <View style={[styles.emptyCircle, { borderColor: colors.border }]}>
            <Ionicons name="book-outline" size={60} color={colors.textSecondary} />
          </View>
          <Text style={[styles.emptyTitle, { color: colors.text }]}>ยังไม่มีสูตรอาหาร</Text>
          <Text style={[styles.emptySubtitle, { color: colors.textSecondary }]}>เลือกสูตรที่คุณชอบและเพิ่มเข้าคอลเลคชันนี้</Text>
          <View style={styles.emptyDots}>
            <View style={[styles.emptyDot, { backgroundColor: colors.primary }]} />
            <View style={[styles.emptyDot, { backgroundColor: colors.primary, opacity: 0.5 }]} />
            <View style={[styles.emptyDot, { backgroundColor: colors.primary, opacity: 0.3 }]} />
          </View>
        </Animated.View>
      ) : (
        <FlatList
          data={recipes}
          renderItem={({ item, index }) => <RecipeItem item={item} index={index} />}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
        />
      )}

      {/* Elegant Edit Modal */}
      <Modal
        visible={editModalVisible}
        animationType="fade"
        transparent={true}
        onRequestClose={() => setEditModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <TouchableOpacity
            style={StyleSheet.absoluteFillObject}
            activeOpacity={1}
            onPress={() => setEditModalVisible(false)}
          />
          <View style={[styles.modalContent, { backgroundColor: colors.background }]}>
            <LinearGradient colors={colors.gradient} style={StyleSheet.absoluteFillObject} />

            {/* Modal Header */}
            <View style={styles.modalHeader}>
              <View style={[styles.modalTitleLine, { backgroundColor: colors.primary }]} />
              <Text style={[styles.modalTitle, { color: colors.text }]}>แก้ไขคอลเลคชัน</Text>
              <TouchableOpacity
                onPress={() => setEditModalVisible(false)}
                style={[styles.modalCloseButton, { backgroundColor: colors.card }]}
              >
                <Ionicons name="close" size={22} color={colors.text} />
              </TouchableOpacity>
            </View>

            {/* Name Input */}
            <View style={styles.inputContainer}>
              <Text style={[styles.inputLabel, { color: colors.textSecondary }]}>ชื่อคอลเลคชัน</Text>
              <View style={[styles.inputWrapper, { backgroundColor: colors.card, borderColor: colors.border }]}>
                <TextInput
                  placeholder="ระบุชื่อคอลเลคชัน"
                  placeholderTextColor={colors.placeholder}
                  value={editName}
                  onChangeText={setEditName}
                  style={[styles.input, { color: colors.text }]}
                />
              </View>
            </View>

            {/* Description Input */}
            <View style={styles.inputContainer}>
              <Text style={[styles.inputLabel, { color: colors.textSecondary }]}>คำอธิบาย</Text>
              <View
                style={[
                  styles.inputWrapper,
                  styles.textAreaWrapper,
                  { backgroundColor: colors.card, borderColor: colors.border },
                ]}
              >
                <TextInput
                  placeholder="เพิ่มคำอธิบาย (ไม่จำเป็น)"
                  placeholderTextColor={colors.placeholder}
                  value={editDescription}
                  onChangeText={setEditDescription}
                  multiline
                  numberOfLines={3}
                  style={[styles.input, styles.textArea, { color: colors.text }]}
                />
              </View>
            </View>

            {/* Color Picker */}
            <View style={styles.inputContainer}>
              <Text style={[styles.inputLabel, { color: colors.textSecondary }]}>เลือกสีธีม</Text>
              <View style={styles.colorGrid}>
                {colorOptions.map((option) => (
                  <TouchableOpacity
                    key={option.color}
                    onPress={() => setEditColor(option.color)}
                    style={[
                      styles.colorOption,
                      { backgroundColor: option.color },
                      editColor === option.color && styles.colorOptionSelected,
                    ]}
                    activeOpacity={0.7}
                  >
                    {editColor === option.color && (
                      <View style={styles.colorCheckContainer}>
                        <Ionicons name="checkmark" size={18} color="white" />
                      </View>
                    )}
                    <Text style={styles.colorName}>{option.name}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            {/* Save Button */}
            <TouchableOpacity
              onPress={handleEditCollection}
              style={[styles.saveButton, { backgroundColor: colors.primary }]}
              activeOpacity={0.8}
            >
              <Text style={styles.saveButtonText}>บันทึกการแก้ไข</Text>
            </TouchableOpacity>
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
  header: {
    paddingHorizontal: 20,
    paddingBottom: 20,
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 12,
  },
  backButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  headerContent: {
    flex: 1,
  },
  headerTop: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginBottom: 8,
  },
  colorIndicator: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  collectionTitle: {
    fontSize: 24,
    fontWeight: "300",
    letterSpacing: 2,
    flex: 1,
  },
  collectionDescription: {
    fontSize: 13,
    lineHeight: 20,
    letterSpacing: 0.5,
    marginBottom: 12,
  },
  statsContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  statsDivider: {
    width: 20,
    height: 1,
  },
  statsContent: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  statsText: {
    fontSize: 12,
    letterSpacing: 1,
  },
  editButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  centerContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  loadingCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 2,
    borderTopColor: "transparent",
    marginBottom: 15,
  },
  loadingText: {
    fontSize: 14,
    letterSpacing: 1,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 40,
  },
  emptyCircle: {
    width: 140,
    height: 140,
    borderRadius: 70,
    borderWidth: 1,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 30,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: "300",
    letterSpacing: 3,
    marginBottom: 10,
  },
  emptySubtitle: {
    fontSize: 13,
    textAlign: "center",
    lineHeight: 20,
    letterSpacing: 0.5,
    marginBottom: 20,
  },
  emptyDots: {
    flexDirection: "row",
    gap: 8,
  },
  emptyDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  listContent: {
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 30,
  },
  recipeCard: {
    borderRadius: 16,
    marginBottom: 20,
    overflow: "hidden",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  cornerDecor: {
    position: "absolute",
    top: 12,
    right: 12,
    width: 20,
    height: 20,
    borderTopWidth: 1,
    borderRightWidth: 1,
    zIndex: 1,
  },
  recipeImageContainer: {
    width: "100%",
    height: 180,
    position: "relative",
  },
  recipeImage: {
    width: "100%",
    height: "100%",
  },
  imageGradient: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    height: 60,
  },
  recipeContent: {
    padding: 16,
  },
  recipeName: {
    fontSize: 18,
    fontWeight: "400",
    letterSpacing: 1,
    marginBottom: 10,
    lineHeight: 24,
  },
  recipeTimeContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  timeDot: {
    width: 4,
    height: 4,
    borderRadius: 2,
  },
  recipeTime: {
    fontSize: 12,
    letterSpacing: 0.5,
  },
  removeButton: {
    position: "absolute",
    bottom: 16,
    right: 16,
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: "center",
    alignItems: "center",
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.6)",
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  modalContent: {
    width: "100%",
    maxWidth: 400,
    borderRadius: 20,
    padding: 25,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 8,
    overflow: "hidden",
  },
  modalHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 25,
    gap: 12,
  },
  modalTitleLine: {
    width: 3,
    height: 24,
    borderRadius: 2,
  },
  modalTitle: {
    fontSize: 22,
    fontWeight: "300",
    letterSpacing: 2,
    flex: 1,
  },
  modalCloseButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: "center",
    alignItems: "center",
  },
  inputContainer: {
    marginBottom: 20,
  },
  inputLabel: {
    fontSize: 11,
    letterSpacing: 1.5,
    textTransform: "uppercase",
    marginBottom: 8,
  },
  inputWrapper: {
    borderRadius: 12,
    borderWidth: 1,
    overflow: "hidden",
  },
  textAreaWrapper: {
    minHeight: 90,
  },
  input: {
    padding: 14,
    fontSize: 15,
    letterSpacing: 0.5,
  },
  textArea: {
    minHeight: 90,
    textAlignVertical: "top",
  },
  colorGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
  },
  colorOption: {
    width: (width - 120) / 3,
    height: 70,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
    position: "relative",
  },
  colorOptionSelected: {
    borderWidth: 2,
    borderColor: "white",
  },
  colorCheckContainer: {
    position: "absolute",
    top: 8,
    right: 8,
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: "rgba(0, 0, 0, 0.3)",
    justifyContent: "center",
    alignItems: "center",
  },
  colorName: {
    fontSize: 11,
    color: "white",
    letterSpacing: 1,
    fontWeight: "500",
    textShadowColor: "rgba(0, 0, 0, 0.3)",
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  saveButton: {
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: "center",
    marginTop: 10,
  },
  saveButtonText: {
    color: "white",
    fontSize: 15,
    fontWeight: "500",
    letterSpacing: 1.5,
  },
})

export default CollectionDetailScreen