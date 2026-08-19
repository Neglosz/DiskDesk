import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  Modal,
  TextInput,
  Dimensions,
  Animated,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  TouchableWithoutFeedback,
  Keyboard,
} from "react-native"
import { Ionicons } from "@expo/vector-icons"
import { useTheme } from "../hooks"
import { useCollection } from "../hooks"
import { useSafeAreaInsets } from "react-native-safe-area-context"
import { useFocusEffect } from "@react-navigation/native"
import { useState, useCallback, useRef, useEffect } from "react"
import { LinearGradient } from "expo-linear-gradient"

const { width } = Dimensions.get("window")

const CollectionItem = ({ item, index, colors, onPress, onDelete }) => {
  const itemAnim = useRef(new Animated.Value(0)).current

  useEffect(() => {
    Animated.timing(itemAnim, {
      toValue: 1,
      duration: 400,
      delay: index * 80,
      useNativeDriver: true,
    }).start()
  }, [index])

  return (
    <Animated.View
      style={{
        opacity: itemAnim,
        transform: [
          {
            translateY: itemAnim.interpolate({
              inputRange: [0, 1],
              outputRange: [20, 0],
            }),
          },
        ],
      }}
    >
      <TouchableOpacity
        style={{
          marginHorizontal: 20,
          marginBottom: 16,
          borderRadius: 2,
          overflow: "hidden",
          borderWidth: 1,
          borderColor: colors.border,
          backgroundColor: colors.card,
        }}
        onPress={onPress}
        activeOpacity={0.8}
      >
        {/* Decorative top border */}
        <View style={{ height: 3, backgroundColor: item.color }} />

        <View style={{ padding: 20 }}>
          {/* Header with icon and delete */}
          <View style={{ flexDirection: "row", alignItems: "flex-start", marginBottom: 12 }}>
            <View
              style={{
                width: 48,
                height: 48,
                borderRadius: 24,
                backgroundColor: `${item.color}15`,
                justifyContent: "center",
                alignItems: "center",
                marginRight: 14,
              }}
            >
              <Ionicons name="folder-outline" size={24} color={item.color} />
            </View>

            <View style={{ flex: 1 }}>
              <Text
                style={{
                  fontSize: 18,
                  fontWeight: "300",
                  letterSpacing: 1.5,
                  color: colors.text,
                  marginBottom: 4,
                }}
                numberOfLines={1}
              >
                {item.name}
              </Text>
              {item.description ? (
                <Text
                  style={{
                    fontSize: 13,
                    color: colors.textSecondary,
                    lineHeight: 18,
                  }}
                  numberOfLines={2}
                >
                  {item.description}
                </Text>
              ) : null}
            </View>

            <TouchableOpacity
              onPress={onDelete}
              style={{
                padding: 8,
                marginLeft: 8,
              }}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            >
              <Ionicons name="close-outline" size={22} color={colors.textSecondary} />
            </TouchableOpacity>
          </View>

          {/* Divider */}
          <View
            style={{
              height: 1,
              backgroundColor: colors.border,
              marginVertical: 12,
            }}
          />

          {/* Footer info */}
          <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
            <View style={{ flexDirection: "row", alignItems: "center" }}>
              <View
                style={{
                  width: 4,
                  height: 4,
                  borderRadius: 2,
                  backgroundColor: item.color,
                  marginRight: 8,
                }}
              />
              <Text
                style={{
                  fontSize: 12,
                  letterSpacing: 1,
                  color: colors.textSecondary,
                  fontWeight: "400",
                }}
              >
                {item.recipes?.length || 0} สูตร
              </Text>
            </View>

            <Ionicons name="chevron-forward-outline" size={18} color={colors.textSecondary} />
          </View>
        </View>
      </TouchableOpacity>
    </Animated.View>
  )
}

const CollectionsScreen = ({ navigation }) => {
  const insets = useSafeAreaInsets()
  const { colors } = useTheme()
  const { collections, loading, createCollection, deleteCollection, fetchCollections } = useCollection()

  useFocusEffect(
    useCallback(() => {
      fetchCollections()
    }, []),
  )

  const [modalVisible, setModalVisible] = useState(false)
  const [newCollectionName, setNewCollectionName] = useState("")
  const [newCollectionDescription, setNewCollectionDescription] = useState("")

  const colorOptions = [
    { color: "#8B7355", name: "คลาสสิก" },
    { color: "#B8956F", name: "ทองอ่อน" },
    { color: "#9A8A7A", name: "เทาอุ่น" },
    { color: "#A67C52", name: "น้ำตาล" },
    { color: "#C4A57B", name: "ครีม" },
    { color: "#7B6B5D", name: "มอคค่า" },
  ]
  const [selectedColor, setSelectedColor] = useState(colorOptions[0])

  const handleCreateCollection = async () => {
    if (!newCollectionName.trim()) {
      Alert.alert("กรุณากรอกข้อมูล", "โปรดระบุชื่อคอลเลคชัน")
      return
    }

    try {
      await createCollection(newCollectionName.trim(), newCollectionDescription.trim(), selectedColor.color)
      setModalVisible(false)
      setNewCollectionName("")
      setNewCollectionDescription("")
      setSelectedColor(colorOptions[0])
      Alert.alert("สำเร็จ", "สร้างคอลเลคชันเรียบร้อยแล้ว")
    } catch (error) {
      Alert.alert("ข้อผิดพลาด", "ไม่สามารถสร้างคอลเลคชันได้")
    }
  }

  const handleDelete = (collectionId, collectionName) => {
    Alert.alert("ยืนยันการลบ", `ต้องการลบคอลเลคชัน "${collectionName}" หรือไม่?`, [
      { text: "ยกเลิก", style: "cancel" },
      {
        text: "ลบ",
        style: "destructive",
        onPress: async () => {
          try {
            await deleteCollection(collectionId)
          } catch (error) {
            Alert.alert("ข้อผิดพลาด", "ไม่สามารถลบคอลเลคชันได้")
          }
        },
      },
    ])
  }

  const renderCollectionItem = ({ item, index }) => (
    <CollectionItem
      item={item}
      index={index}
      colors={colors}
      onPress={() => navigation.navigate("CollectionDetail", { collection: item })}
      onDelete={() => handleDelete(item.id, item.name)}
    />
  )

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
          paddingHorizontal: 20,
          paddingBottom: 20,
        }}
      >
        <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 12 }}>
          {/* Back button */}
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            style={{
              padding: 8,
              backgroundColor: colors.card,
              borderRadius: 20,
              borderWidth: 1,
              borderColor: colors.border,
              width: 40,
              height: 40,
              justifyContent: "center",
              alignItems: "center",
            }}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <Ionicons name="arrow-back" size={22} color={colors.text} />
          </TouchableOpacity>

          {/* Title */}
          <Text
            style={{
              fontSize: 24,
              fontWeight: "200",
              letterSpacing: 6,
              color: colors.text,
              flex: 1,
              textAlign: "center",
              marginHorizontal: 16,
            }}
          >
            คอลเลคชัน
          </Text>

          {/* Add button */}
          <TouchableOpacity
            onPress={() => setModalVisible(true)}
            style={{
              padding: 8,
              backgroundColor: colors.primary,
              borderRadius: 20,
              borderWidth: 1,
              borderColor: "rgba(255, 255, 255, 0.2)",
              width: 40,
              height: 40,
              justifyContent: "center",
              alignItems: "center",
            }}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <Ionicons name="add" size={24} color="#FFFFFF" />
          </TouchableOpacity>
        </View>

        {/* Decorative divider */}
        <View style={{ flexDirection: "row", alignItems: "center", marginTop: 8 }}>
          <View style={{ width: 4, height: 4, borderRadius: 2, backgroundColor: colors.primary }} />
          <View
            style={{
              flex: 1,
              height: 1,
              backgroundColor: colors.border,
              marginHorizontal: 8,
            }}
          />
          <View style={{ width: 4, height: 4, borderRadius: 2, backgroundColor: colors.primary }} />
        </View>

        {/* Subtitle */}
        <Text
          style={{
            fontSize: 11,
            letterSpacing: 3,
            color: colors.textSecondary,
            marginTop: 12,
            fontWeight: "400",
            textAlign: "center",
          }}
        >
          จัดระเบียบสูตรอาหารของคุณ
        </Text>
      </View>

      {/* Content */}
      {collections.length === 0 ? (
        <View
          style={{
            flex: 1,
            justifyContent: "center",
            alignItems: "center",
            paddingHorizontal: 40,
          }}
        >
          {/* Decorative circle */}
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
                backgroundColor: `${colors.primary}05`,
              }}
            >
              <Ionicons name="folder-outline" size={36} color={colors.primary} />
            </View>
          </View>

          <Text
            style={{
              fontSize: 16,
              letterSpacing: 2,
              color: colors.text,
              marginBottom: 8,
              fontWeight: "300",
            }}
          >
            ยังไม่มีคอลเลคชัน
          </Text>
          <Text
            style={{
              fontSize: 12,
              letterSpacing: 1,
              color: colors.textSecondary,
              textAlign: "center",
              lineHeight: 18,
            }}
          >
            เริ่มสร้างคอลเลคชันเพื่อจัดกลุ่ม{"\n"}สูตรอาหารที่คุณชื่นชอบ
          </Text>
        </View>
      ) : (
        <FlatList
          data={collections}
          renderItem={renderCollectionItem}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ paddingTop: 8, paddingBottom: insets.bottom + 20 }}
          showsVerticalScrollIndicator={false}
        />
      )}

      {/* Create Collection Modal */}
      <Modal
        visible={modalVisible}
        animationType="fade"
        transparent={true}
        onRequestClose={() => setModalVisible(false)}
      >
        <KeyboardAvoidingView
          style={{ flex: 1 }}
          behavior={Platform.OS === "ios" ? "padding" : "height"}
        >
          <View
            style={{
              flex: 1,
              backgroundColor: "rgba(0, 0, 0, 0.6)",
              justifyContent: "flex-end",
            }}
          >
            <TouchableOpacity
              style={{ flex: 1 }}
              activeOpacity={1}
              onPress={() => {
                Keyboard.dismiss()
                setModalVisible(false)
              }}
            />

            <View
              style={{
                backgroundColor: colors.background,
                borderTopLeftRadius: 24,
                borderTopRightRadius: 24,
                maxHeight: '90%',
              }}
            >
              <ScrollView
                keyboardShouldPersistTaps="handled"
                showsVerticalScrollIndicator={false}
                contentContainerStyle={{
                  paddingTop: 24,
                  paddingHorizontal: 24,
                  paddingBottom: insets.bottom + 24,
                }}
              >
                {/* Modal Header */}
            <View style={{ flexDirection: "row", alignItems: "center", marginBottom: 24 }}>
              <View style={{ flex: 1 }}>
                <Text
                  style={{
                    fontSize: 22,
                    fontWeight: "300",
                    letterSpacing: 4,
                    color: colors.text,
                  }}
                >
                  คอลเลคชันใหม่
                </Text>
                <View
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                    marginTop: 8,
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
              <TouchableOpacity
                onPress={() => setModalVisible(false)}
                style={{ padding: 4 }}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              >
                <Ionicons name="close" size={28} color={colors.textSecondary} />
              </TouchableOpacity>
            </View>

            {/* Name Input */}
            <View style={{ marginBottom: 16 }}>
              <Text
                style={{
                  fontSize: 11,
                  letterSpacing: 2,
                  color: colors.textSecondary,
                  marginBottom: 8,
                  fontWeight: "500",
                }}
              >
                ชื่อคอลเลคชัน
              </Text>
              <TextInput
                placeholder="ระบุชื่อ"
                placeholderTextColor={colors.placeholder}
                value={newCollectionName}
                onChangeText={setNewCollectionName}
                returnKeyType="next"
                blurOnSubmit={false}
                style={{
                  backgroundColor: colors.inputBackground,
                  paddingVertical: 14,
                  paddingHorizontal: 16,
                  borderRadius: 2,
                  color: colors.text,
                  fontSize: 15,
                  borderWidth: 1,
                  borderColor: colors.border,
                  letterSpacing: 0.5,
                }}
              />
            </View>

            {/* Description Input */}
            <View style={{ marginBottom: 20 }}>
              <Text
                style={{
                  fontSize: 11,
                  letterSpacing: 2,
                  color: colors.textSecondary,
                  marginBottom: 8,
                  fontWeight: "500",
                }}
              >
                คำอธิบาย (ไม่บังคับ)
              </Text>
              <TextInput
                placeholder="เพิ่มรายละเอียด"
                placeholderTextColor={colors.placeholder}
                value={newCollectionDescription}
                onChangeText={setNewCollectionDescription}
                multiline
                numberOfLines={3}
                returnKeyType="done"
                blurOnSubmit={true}
                style={{
                  backgroundColor: colors.inputBackground,
                  paddingVertical: 14,
                  paddingHorizontal: 16,
                  borderRadius: 2,
                  color: colors.text,
                  fontSize: 15,
                  minHeight: 80,
                  textAlignVertical: "top",
                  borderWidth: 1,
                  borderColor: colors.border,
                  letterSpacing: 0.5,
                }}
              />
            </View>

            {/* Color Selection */}
            <View style={{ marginBottom: 24 }}>
              <Text
                style={{
                  fontSize: 11,
                  letterSpacing: 2,
                  color: colors.textSecondary,
                  marginBottom: 12,
                  fontWeight: "500",
                }}
              >
                เลือกสีธีม
              </Text>
              <View
                style={{
                  flexDirection: "row",
                  flexWrap: "wrap",
                  gap: 12,
                }}
              >
                {colorOptions.map((option) => (
                  <TouchableOpacity
                    key={option.color}
                    onPress={() => setSelectedColor(option)}
                    style={{
                      alignItems: "center",
                    }}
                  >
                    <View
                      style={{
                        width: 48,
                        height: 48,
                        borderRadius: 2,
                        backgroundColor: option.color,
                        justifyContent: "center",
                        alignItems: "center",
                        borderWidth: selectedColor.color === option.color ? 2 : 1,
                        borderColor: selectedColor.color === option.color ? colors.text : colors.border,
                      }}
                    >
                      {selectedColor.color === option.color && <Ionicons name="checkmark" size={24} color="#FFFFFF" />}
                    </View>
                    <Text
                      style={{
                        fontSize: 9,
                        letterSpacing: 1,
                        color: colors.textSecondary,
                        marginTop: 6,
                      }}
                    >
                      {option.name}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            {/* Create Button */}
            <TouchableOpacity
              onPress={handleCreateCollection}
              style={{
                backgroundColor: colors.primary,
                paddingVertical: 16,
                borderRadius: 2,
                alignItems: "center",
                borderWidth: 1,
                borderColor: "rgba(255, 255, 255, 0.1)",
              }}
              activeOpacity={0.8}
            >
              <Text
                style={{
                  color: "#FFFFFF",
                  fontSize: 14,
                  letterSpacing: 3,
                  fontWeight: "500",
                }}
              >
                สร้างคอลเลคชัน
              </Text>
            </TouchableOpacity>
              </ScrollView>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </View>
  )
}

export default CollectionsScreen