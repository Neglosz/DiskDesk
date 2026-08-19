import {
  View,
  Text,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from "react-native"
import { Ionicons } from "@expo/vector-icons"
import { useTheme } from "../hooks"
import { useRecipe } from "../hooks"
import { useSafeAreaInsets } from "react-native-safe-area-context"
import { useState, useEffect } from "react"
import IngredientInput from "../components/IngredientInput"
import CookingStepInput from "../components/CookingStepInput"
import { LinearGradient } from "expo-linear-gradient"

const EditRecipeScreen = ({ route, navigation }) => {
  const insets = useSafeAreaInsets()
  const { colors } = useTheme()
  const { updateRecipe, loading } = useRecipe()
  const { recipe } = route.params

  const [name, setName] = useState("")
  const [description, setDescription] = useState("")
  const [ingredients, setIngredients] = useState([])
  const [steps, setSteps] = useState([])
  const [time, setTime] = useState("")
  const [servings, setServings] = useState("")
  const [region, setRegion] = useState("")
  const [difficulty, setDifficulty] = useState("ง่าย")
  const [isPublic, setIsPublic] = useState(true)

  const regions = ["เหนือ", "อีสาน", "กลาง", "ใต้"]
  const difficulties = ["ง่าย", "ปานกลาง", "ยาก"]

  useEffect(() => {
    if (recipe) {
      setName(recipe.name || "")
      setDescription(recipe.description || "")
      setIngredients(recipe.ingredients || [])
      setSteps(recipe.steps || [])
      setTime(recipe.time || "")
      setServings(recipe.servings?.toString() || "")
      setRegion(recipe.region || "")
      setDifficulty(recipe.difficulty || "ง่าย")
      setIsPublic(recipe.isPublic !== undefined ? recipe.isPublic : true)
    }
  }, [recipe])

  const handleSubmit = async () => {
    // Validation
    if (!name.trim()) {
      Alert.alert("ข้อผิดพลาด", "กรุณากรอกชื่อสูตรอาหาร")
      return
    }
    if (ingredients.length === 0) {
      Alert.alert("ข้อผิดพลาด", "กรุณาเพิ่มวัตถุดิบอย่างน้อย 1 รายการ")
      return
    }
    if (steps.length === 0) {
      Alert.alert("ข้อผิดพลาด", "กรุณาเพิ่มขั้นตอนการทำอย่างน้อย 1 ขั้นตอน")
      return
    }

    try {
      const recipeData = {
        name: name.trim(),
        description: description.trim(),
        ingredients: ingredients,
        steps: steps,
        time: time.trim() || "ไม่ระบุ",
        servings: Number.parseInt(servings) || 1,
        region: region || "ต่างประเทศ",
        difficulty: difficulty,
        isPublic: isPublic,
      }

      await updateRecipe(recipe.id, recipeData)
      Alert.alert("สำเร็จ", "แก้ไขสูตรอาหารเรียบร้อยแล้ว", [
        {
          text: "ตกลง",
          onPress: () => navigation.goBack(),
        },
      ])
    } catch (error) {
      Alert.alert("ข้อผิดพลาด", "ไม่สามารถแก้ไขสูตรอาหารได้")
    }
  }

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"}>
      <LinearGradient colors={colors.gradient} style={{ flex: 1 }}>
        <View style={{ flex: 1, paddingTop: insets.top }}>
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              paddingHorizontal: 20,
              paddingVertical: 16,
              backgroundColor: colors.card,
              borderBottomWidth: 1,
              borderBottomColor: colors.border,
            }}
          >
            <TouchableOpacity
              onPress={() => navigation.goBack()}
              style={{
                width: 40,
                height: 40,
                borderRadius: 20,
                backgroundColor: colors.background,
                justifyContent: "center",
                alignItems: "center",
                borderWidth: 1,
                borderColor: colors.border,
              }}
            >
              <Ionicons name="arrow-back" size={20} color={colors.text} />
            </TouchableOpacity>

            <Text
              style={{
                fontSize: 18,
                fontWeight: "300",
                letterSpacing: 2,
                color: colors.text,
                flex: 1,
                textAlign: "center",
                marginRight: 40,
              }}
            >
              แก้ไขสูตรอาหาร
            </Text>
          </View>

          <ScrollView contentContainerStyle={{ padding: 20 }} showsVerticalScrollIndicator={false}>
            <View style={{ marginBottom: 24, alignItems: "center" }}>
              <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
                <View style={{ width: 30, height: 1, backgroundColor: colors.border }} />
                <Ionicons name="restaurant-outline" size={20} color={colors.primary} />
                <View style={{ width: 30, height: 1, backgroundColor: colors.border }} />
              </View>
              <Text
                style={{
                  fontSize: 13,
                  color: colors.textSecondary,
                  letterSpacing: 3,
                  marginTop: 12,
                }}
              >
                ข้อมูลพื้นฐาน
              </Text>
            </View>

            <View style={{ marginBottom: 20 }}>
              <Text
                style={{
                  fontSize: 13,
                  fontWeight: "400",
                  letterSpacing: 1,
                  color: colors.textSecondary,
                  marginBottom: 10,
                }}
              >
                ชื่อสูตรอาหาร *
              </Text>
              <TextInput
                value={name}
                onChangeText={setName}
                placeholder="เช่น ผัดไทย, ต้มยำกุ้ง"
                placeholderTextColor={colors.placeholder}
                style={{
                  backgroundColor: colors.card,
                  padding: 16,
                  borderRadius: 12,
                  color: colors.text,
                  fontSize: 15,
                  borderWidth: 1,
                  borderColor: colors.border,
                }}
              />
            </View>

            <View style={{ marginBottom: 20 }}>
              <Text
                style={{
                  fontSize: 13,
                  fontWeight: "400",
                  letterSpacing: 1,
                  color: colors.textSecondary,
                  marginBottom: 10,
                }}
              >
                คำอธิบาย
              </Text>
              <TextInput
                value={description}
                onChangeText={setDescription}
                placeholder="อธิบายเกี่ยวกับสูตรนี้..."
                placeholderTextColor={colors.placeholder}
                multiline
                numberOfLines={4}
                style={{
                  backgroundColor: colors.card,
                  padding: 16,
                  borderRadius: 12,
                  color: colors.text,
                  fontSize: 15,
                  minHeight: 100,
                  textAlignVertical: "top",
                  borderWidth: 1,
                  borderColor: colors.border,
                }}
              />
            </View>

            <View style={{ flexDirection: "row", gap: 12, marginBottom: 20 }}>
              <View style={{ flex: 1 }}>
                <Text
                  style={{
                    fontSize: 13,
                    fontWeight: "400",
                    letterSpacing: 1,
                    color: colors.textSecondary,
                    marginBottom: 10,
                  }}
                >
                  เวลาทำ
                </Text>
                <TextInput
                  value={time}
                  onChangeText={setTime}
                  placeholder="30 นาที"
                  placeholderTextColor={colors.placeholder}
                  style={{
                    backgroundColor: colors.card,
                    padding: 16,
                    borderRadius: 12,
                    color: colors.text,
                    fontSize: 15,
                    borderWidth: 1,
                    borderColor: colors.border,
                  }}
                />
              </View>
              <View style={{ flex: 1 }}>
                <Text
                  style={{
                    fontSize: 13,
                    fontWeight: "400",
                    letterSpacing: 1,
                    color: colors.textSecondary,
                    marginBottom: 10,
                  }}
                >
                  จำนวนที่
                </Text>
                <TextInput
                  value={servings}
                  onChangeText={setServings}
                  placeholder="4"
                  placeholderTextColor={colors.placeholder}
                  keyboardType="numeric"
                  style={{
                    backgroundColor: colors.card,
                    padding: 16,
                    borderRadius: 12,
                    color: colors.text,
                    fontSize: 15,
                    borderWidth: 1,
                    borderColor: colors.border,
                  }}
                />
              </View>
            </View>

            <View style={{ marginVertical: 24, alignItems: "center" }}>
              <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
                <View style={{ width: 30, height: 1, backgroundColor: colors.border }} />
                <Ionicons name="location-outline" size={20} color={colors.primary} />
                <View style={{ width: 30, height: 1, backgroundColor: colors.border }} />
              </View>
              <Text
                style={{
                  fontSize: 13,
                  color: colors.textSecondary,
                  letterSpacing: 3,
                  marginTop: 12,
                }}
              >
                ภูมิภาคและความยาก
              </Text>
            </View>

            <View style={{ marginBottom: 20 }}>
              <Text
                style={{
                  fontSize: 13,
                  fontWeight: "400",
                  letterSpacing: 1,
                  color: colors.textSecondary,
                  marginBottom: 10,
                }}
              >
                ภูมิภาค
              </Text>
              <View style={{ marginBottom: 8 }}>
                <Text
                  style={{
                    fontSize: 11,
                    color: colors.textSecondary,
                    letterSpacing: 0.5,
                    marginBottom: 12,
                  }}
                >
                  {region ? `เลือก: ${region}` : "ไม่ระบุภูมิภาค (ต่างประเทศ)"} • กดซ้ำเพื่อยกเลิก
                </Text>
              </View>
              <View style={{ flexDirection: "row", gap: 10 }}>
                {regions.map((r) => (
                  <TouchableOpacity
                    key={r}
                    onPress={() => setRegion(region === r ? "" : r)}
                    style={{
                      flex: 1,
                      paddingVertical: 14,
                      borderRadius: 12,
                      backgroundColor: region === r ? colors.primary : colors.card,
                      alignItems: "center",
                      borderWidth: 1,
                      borderColor: region === r ? colors.primary : colors.border,
                    }}
                  >
                    <Text
                      style={{
                        color: region === r ? colors.innerText : colors.text,
                        fontWeight: region === r ? "500" : "300",
                        fontSize: 14,
                        letterSpacing: 1,
                      }}
                    >
                      {r}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            <View style={{ marginBottom: 20 }}>
              <Text
                style={{
                  fontSize: 13,
                  fontWeight: "400",
                  letterSpacing: 1,
                  color: colors.textSecondary,
                  marginBottom: 10,
                }}
              >
                ความยาก
              </Text>
              <View style={{ flexDirection: "row", gap: 10 }}>
                {difficulties.map((d) => (
                  <TouchableOpacity
                    key={d}
                    onPress={() => setDifficulty(d)}
                    style={{
                      flex: 1,
                      paddingVertical: 14,
                      borderRadius: 12,
                      backgroundColor: difficulty === d ? colors.primary : colors.card,
                      alignItems: "center",
                      borderWidth: 1,
                      borderColor: difficulty === d ? colors.primary : colors.border,
                    }}
                  >
                    <Text
                      style={{
                        color: difficulty === d ? colors.innerText : colors.text,
                        fontWeight: difficulty === d ? "500" : "300",
                        fontSize: 14,
                        letterSpacing: 1,
                      }}
                    >
                      {d}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            <View style={{ marginBottom: 20 }}>
              <Text
                style={{
                  fontSize: 13,
                  fontWeight: "400",
                  letterSpacing: 1,
                  color: colors.textSecondary,
                  marginBottom: 10,
                }}
              >
                สถานะการเผยแพร่
              </Text>
              <View style={{ flexDirection: "row", gap: 10 }}>
                <TouchableOpacity
                  onPress={() => setIsPublic(true)}
                  style={{
                    flex: 1,
                    paddingVertical: 16,
                    borderRadius: 12,
                    backgroundColor: isPublic ? "#7B9B7B" : colors.card,
                    flexDirection: "row",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 8,
                    borderWidth: 1,
                    borderColor: isPublic ? "#7B9B7B" : colors.border,
                  }}
                >
                  <Ionicons name="globe-outline" size={18} color={isPublic ? colors.innerText : colors.text} />
                  <Text
                    style={{
                      color: isPublic ? colors.innerText : colors.text,
                      fontWeight: isPublic ? "500" : "300",
                      fontSize: 14,
                      letterSpacing: 1,
                    }}
                  >
                    เผยแพร่
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  onPress={() => setIsPublic(false)}
                  style={{
                    flex: 1,
                    paddingVertical: 16,
                    borderRadius: 12,
                    backgroundColor: !isPublic ? "#D4A574" : colors.card,
                    flexDirection: "row",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 8,
                    borderWidth: 1,
                    borderColor: !isPublic ? "#D4A574" : colors.border,
                  }}
                >
                  <Ionicons name="lock-closed-outline" size={18} color={!isPublic ? colors.innerText : colors.text} />
                  <Text
                    style={{
                      color: !isPublic ? colors.innerText : colors.text,
                      fontWeight: !isPublic ? "500" : "300",
                      fontSize: 14,
                      letterSpacing: 1,
                    }}
                  >
                    ส่วนตัว
                  </Text>
                </TouchableOpacity>
              </View>
            </View>

            <View style={{ marginVertical: 24, alignItems: "center" }}>
              <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
                <View style={{ width: 30, height: 1, backgroundColor: colors.border }} />
                <Ionicons name="nutrition-outline" size={20} color={colors.primary} />
                <View style={{ width: 30, height: 1, backgroundColor: colors.border }} />
              </View>
              <Text
                style={{
                  fontSize: 13,
                  color: colors.textSecondary,
                  letterSpacing: 3,
                  marginTop: 12,
                }}
              >
                วัตถุดิบ
              </Text>
            </View>

            <View style={{ marginBottom: 20 }}>
              <IngredientInput ingredients={ingredients} onIngredientsChange={setIngredients} />
            </View>

            <View style={{ marginVertical: 24, alignItems: "center" }}>
              <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
                <View style={{ width: 30, height: 1, backgroundColor: colors.border }} />
                <Ionicons name="list-outline" size={20} color={colors.primary} />
                <View style={{ width: 30, height: 1, backgroundColor: colors.border }} />
              </View>
              <Text
                style={{
                  fontSize: 13,
                  color: colors.textSecondary,
                  letterSpacing: 3,
                  marginTop: 12,
                }}
              >
                ขั้นตอนการทำ
              </Text>
            </View>

            <View style={{ marginBottom: 20 }}>
              <CookingStepInput steps={steps} onStepsChange={setSteps} />
            </View>

            <View
              style={{
                flexDirection: "row",
                justifyContent: "center",
                gap: 8,
                marginTop: 20,
                marginBottom: 16,
              }}
            >
              <View style={{ width: 4, height: 4, borderRadius: 2, backgroundColor: colors.primary }} />
              <View style={{ width: 4, height: 4, borderRadius: 2, backgroundColor: colors.primary, opacity: 0.6 }} />
              <View style={{ width: 4, height: 4, borderRadius: 2, backgroundColor: colors.primary, opacity: 0.3 }} />
            </View>

            <TouchableOpacity
              onPress={handleSubmit}
              disabled={loading}
              style={{
                backgroundColor: loading ? colors.textSecondary : colors.primary,
                paddingVertical: 18,
                borderRadius: 12,
                alignItems: "center",
                marginBottom: 40,
                shadowColor: colors.primary,
                shadowOffset: { width: 0, height: 4 },
                shadowOpacity: 0.2,
                shadowRadius: 8,
                elevation: 4,
              }}
            >
              {loading ? (
                <ActivityIndicator color={colors.innerText} />
              ) : (
                <Text
                  style={{
                    color: colors.innerText,
                    fontSize: 15,
                    fontWeight: "400",
                    letterSpacing: 2,
                  }}
                >
                  บันทึกการแก้ไข
                </Text>
              )}
            </TouchableOpacity>
          </ScrollView>
        </View>
      </LinearGradient>
    </KeyboardAvoidingView>
  )
}

export default EditRecipeScreen