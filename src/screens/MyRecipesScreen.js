import { View, Text, FlatList, TouchableOpacity, ActivityIndicator, Alert, Animated } from "react-native"
import { Ionicons } from "@expo/vector-icons"
import { useTheme } from "../hooks"
import { useRecipe } from "../hooks"
import { useSafeAreaInsets } from "react-native-safe-area-context"
import { useFocusEffect } from "@react-navigation/native"
import { useCallback, useRef, useEffect } from "react"
import { LinearGradient } from "expo-linear-gradient"

const RecipeItem = ({ item, colors, navigation, onDelete, index }) => {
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
      }}
    >
      <TouchableOpacity
        style={{
          backgroundColor: colors.card,
          borderRadius: 20,
          marginHorizontal: 20,
          marginBottom: 16,
          padding: 20,
          borderWidth: 1,
          borderColor: colors.border,
          shadowColor: colors.shadow,
          shadowOffset: { width: 0, height: 4 },
          shadowOpacity: 0.08,
          shadowRadius: 12,
          elevation: 3,
        }}
        onPress={() => navigation.navigate("DetailMenu", { menuItem: item })}
        activeOpacity={0.7}
      >
        {/* Corner decorations */}
        <View
          style={{
            position: "absolute",
            top: 12,
            left: 12,
            width: 16,
            height: 16,
            borderTopWidth: 1,
            borderLeftWidth: 1,
            borderColor: colors.border,
          }}
        />
        <View
          style={{
            position: "absolute",
            bottom: 12,
            right: 12,
            width: 16,
            height: 16,
            borderBottomWidth: 1,
            borderRightWidth: 1,
            borderColor: colors.border,
          }}
        />

        {/* Recipe name with elegant typography */}
        <Text
          style={{
            fontSize: 20,
            fontWeight: "300",
            letterSpacing: 1,
            color: colors.text,
            marginBottom: 12,
          }}
        >
          {item.name}
        </Text>

        {/* Status badge with refined design */}
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            alignSelf: "flex-start",
            paddingHorizontal: 12,
            paddingVertical: 6,
            borderRadius: 16,
            backgroundColor: item.isPublic ? "rgba(123, 155, 123, 0.12)" : "rgba(212, 165, 116, 0.12)",
            borderWidth: 1,
            borderColor: item.isPublic ? "rgba(123, 155, 123, 0.3)" : "rgba(212, 165, 116, 0.3)",
            marginBottom: 12,
          }}
        >
          <Ionicons
            name={item.isPublic ? "globe-outline" : "lock-closed-outline"}
            size={14}
            color={item.isPublic ? colors.success : colors.warning}
            style={{ marginRight: 6 }}
          />
          <Text
            style={{
              color: item.isPublic ? colors.success : colors.warning,
              fontSize: 12,
              fontWeight: "500",
              letterSpacing: 0.5,
            }}
          >
            {item.isPublic ? "เผยแพร่" : "ส่วนตัว"}
          </Text>
        </View>

        {/* Description */}
        {item.description && (
          <Text
            style={{
              color: colors.textSecondary,
              fontSize: 14,
              lineHeight: 20,
              marginBottom: 16,
            }}
            numberOfLines={2}
          >
            {item.description}
          </Text>
        )}

        {/* Divider */}
        <View
          style={{
            height: 1,
            backgroundColor: colors.border,
            marginVertical: 12,
          }}
        />

        {/* Info row */}
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <View style={{ flexDirection: "row", alignItems: "center", gap: 16 }}>
            <View style={{ flexDirection: "row", alignItems: "center" }}>
              <Ionicons name="time-outline" size={16} color={colors.primary} />
              <Text
                style={{
                  marginLeft: 6,
                  color: colors.textSecondary,
                  fontSize: 13,
                  letterSpacing: 0.3,
                }}
              >
                {item.time || "ไม่ระบุ"}
              </Text>
            </View>
            <View style={{ flexDirection: "row", alignItems: "center" }}>
              <Ionicons name="star" size={16} color={colors.warning} />
              <Text
                style={{
                  marginLeft: 6,
                  color: colors.textSecondary,
                  fontSize: 13,
                  letterSpacing: 0.3,
                }}
              >
                {item.averageRating || 0} ({item.reviewCount || 0})
              </Text>
            </View>
          </View>

          {/* Action buttons */}
          <View style={{ flexDirection: "row", gap: 8 }}>
            <TouchableOpacity
              onPress={() => navigation.navigate("EditRecipe", { recipe: item })}
              style={{
                width: 36,
                height: 36,
                borderRadius: 18,
                backgroundColor: colors.inputBackground,
                justifyContent: "center",
                alignItems: "center",
                borderWidth: 1,
                borderColor: colors.border,
              }}
            >
              <Ionicons name="create-outline" size={18} color={colors.primary} />
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => onDelete(item.id, item.name)}
              style={{
                width: 36,
                height: 36,
                borderRadius: 18,
                backgroundColor: "rgba(193, 123, 107, 0.1)",
                justifyContent: "center",
                alignItems: "center",
                borderWidth: 1,
                borderColor: "rgba(193, 123, 107, 0.3)",
              }}
            >
              <Ionicons name="trash-outline" size={18} color={colors.error} />
            </TouchableOpacity>
          </View>
        </View>
      </TouchableOpacity>
    </Animated.View>
  )
}

const MyRecipesScreen = ({ navigation }) => {
  const insets = useSafeAreaInsets()
  const { colors } = useTheme()
  const { myRecipes, loading, deleteRecipe, fetchMyRecipes } = useRecipe()

  useFocusEffect(
    useCallback(() => {
      fetchMyRecipes()
    }, []),
  )

  const handleDelete = (recipeId, recipeName) => {
    Alert.alert("ลบสูตรอาหาร", `คุณต้องการลบสูตร "${recipeName}" ใช่หรือไม่?`, [
      { text: "ยกเลิก", style: "cancel" },
      {
        text: "ลบ",
        style: "destructive",
        onPress: async () => {
          try {
            await deleteRecipe(recipeId)
            Alert.alert("สำเร็จ", "ลบสูตรเรียบร้อยแล้ว")
          } catch (error) {
            Alert.alert("ข้อผิดพลาด", "ไม่สามารถลบสูตรได้")
          }
        },
      },
    ])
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
            paddingHorizontal: 20,
            paddingBottom: 20,
            backgroundColor: colors.card,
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
            {/* Back button */}
            <TouchableOpacity
              onPress={() => navigation.goBack()}
              style={{
                width: 40,
                height: 40,
                borderRadius: 20,
                backgroundColor: colors.inputBackground,
                justifyContent: "center",
                alignItems: "center",
                borderWidth: 1,
                borderColor: colors.border,
              }}
            >
              <Ionicons name="arrow-back" size={20} color={colors.text} />
            </TouchableOpacity>

            {/* Title */}
            <Text
              style={{
                fontSize: 18,
                fontWeight: "300",
                letterSpacing: 2,
                color: colors.text,
              }}
            >
              สูตรของฉัน
            </Text>

            {/* Add button */}
            <TouchableOpacity
              onPress={() => navigation.navigate("AddRecipe")}
              style={{
                width: 40,
                height: 40,
                borderRadius: 20,
                backgroundColor: colors.primary,
                justifyContent: "center",
                alignItems: "center",
                shadowColor: colors.primary,
                shadowOffset: { width: 0, height: 4 },
                shadowOpacity: 0.3,
                shadowRadius: 8,
                elevation: 4,
              }}
            >
              <Ionicons name="add" size={24} color={colors.innerText} />
            </TouchableOpacity>
          </View>

          {/* Decorative dots */}
          <View
            style={{
              flexDirection: "row",
              justifyContent: "center",
              alignItems: "center",
              marginTop: 12,
              gap: 6,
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

        {/* Content */}
        {myRecipes.length === 0 ? (
          <View
            style={{
              flex: 1,
              justifyContent: "center",
              alignItems: "center",
              padding: 40,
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
                backgroundColor: colors.card,
              }}
            >
              <View
                style={{
                  width: 90,
                  height: 90,
                  borderRadius: 45,
                  borderWidth: 1,
                  borderColor: colors.border,
                  justifyContent: "center",
                  alignItems: "center",
                }}
              >
                <Ionicons name="restaurant-outline" size={40} color={colors.primary} />
              </View>
            </View>

            <Text
              style={{
                fontSize: 18,
                fontWeight: "300",
                letterSpacing: 1,
                color: colors.text,
                marginBottom: 12,
                textAlign: "center",
              }}
            >
              คุณยังไม่มีสูตรอาหาร
            </Text>
            <Text
              style={{
                fontSize: 14,
                color: colors.textSecondary,
                textAlign: "center",
                lineHeight: 20,
                letterSpacing: 0.3,
              }}
            >
              เริ่มสร้างสูตรแรกของคุณกันเถอะ!
            </Text>

            {/* Decorative corner marks */}
            <View
              style={{
                position: "absolute",
                top: 100,
                left: 40,
                width: 20,
                height: 20,
                borderTopWidth: 1,
                borderLeftWidth: 1,
                borderColor: colors.border,
              }}
            />
            <View
              style={{
                position: "absolute",
                bottom: 100,
                right: 40,
                width: 20,
                height: 20,
                borderBottomWidth: 1,
                borderRightWidth: 1,
                borderColor: colors.border,
              }}
            />
          </View>
        ) : (
          <FlatList
            data={myRecipes}
            renderItem={({ item, index }) => (
              <RecipeItem item={item} colors={colors} navigation={navigation} onDelete={handleDelete} index={index} />
            )}
            keyExtractor={(item) => item.id}
            contentContainerStyle={{ paddingVertical: 20 }}
            showsVerticalScrollIndicator={false}
          />
        )}
    </View>
  )
}

export default MyRecipesScreen