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
import { useState } from "react"
import IngredientInput from "../components/IngredientInput"
import CookingStepInput from "../components/CookingStepInput"
import { LinearGradient } from "expo-linear-gradient"

const AddRecipeScreen = ({ navigation }) => {
  const insets = useSafeAreaInsets()
  const { colors } = useTheme()
  const { addRecipe, loading } = useRecipe()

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

  const handleSubmit = async () => {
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

      await addRecipe(recipeData)
      Alert.alert("สำเร็จ", "เพิ่มสูตรอาหารเรียบร้อยแล้ว", [
        {
          text: "ตรวจสอบ",
          onPress: () => navigation.navigate("MyRecipes"),
        },
      ])
    } catch (error) {
      Alert.alert("ข้อผิดพลาด", "ไม่สามารถเพิ่มสูตรอาหารได้")
    }
  }

  const SectionHeader = ({ title, icon }) => (
    <View style={{ marginBottom: 16, marginTop: 8 }}>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
        <View
          style={{
            width: 3,
            height: 3,
            borderRadius: 1.5,
            backgroundColor: colors.primary,
          }}
        />
        <Ionicons name={icon} size={18} color={colors.primary} />
        <Text
          style={{
            fontSize: 15,
            fontWeight: "300",
            letterSpacing: 3,
            color: colors.text,
            textTransform: "uppercase",
          }}
        >
          {title}
        </Text>
        <View
          style={{
            flex: 1,
            height: 1,
            backgroundColor: colors.border,
            marginLeft: 12,
          }}
        />
      </View>
    </View>
  )

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"}>
        <View style={{ flex: 1, paddingTop: insets.top, backgroundColor:colors.background }}>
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
            <View style={{ flex: 1, alignItems: "center" }}>
              <Text
                style={{
                  fontSize: 18,
                  fontWeight: "300",
                  letterSpacing: 4,
                  color: colors.text,
                }}
              >
                เพิ่มสูตรอาหาร
              </Text>
            </View>
            <View style={{ width: 40 }}>{loading && <ActivityIndicator color={colors.primary} size="small" />}</View>
          </View>

          <ScrollView contentContainerStyle={{ padding: 20 }} showsVerticalScrollIndicator={false}>
            {/* Basic Information */}
            <SectionHeader title="ข้อมูลพื้นฐาน" icon="information-circle-outline" />

            <View style={{ marginBottom: 20 }}>
              <Text
                style={{
                  fontSize: 13,
                  fontWeight: "400",
                  letterSpacing: 1,
                  color: colors.textSecondary,
                  marginBottom: 8,
                }}
              >
                ชื่อสูตรอาหาร *
              </Text>
              <View
                style={{
                  backgroundColor: colors.card,
                  borderRadius: 12,
                  borderWidth: 1,
                  borderColor: colors.border,
                  overflow: "hidden",
                }}
              >
                <TextInput
                  value={name}
                  onChangeText={setName}
                  placeholder="เช่น ผัดไทย, ต้มยำกุ้ง"
                  placeholderTextColor={colors.placeholder}
                  style={{
                    padding: 16,
                    color: colors.text,
                    fontSize: 15,
                    fontWeight: "300",
                  }}
                />
              </View>
            </View>

            <View style={{ marginBottom: 24 }}>
              <Text
                style={{
                  fontSize: 13,
                  fontWeight: "400",
                  letterSpacing: 1,
                  color: colors.textSecondary,
                  marginBottom: 8,
                }}
              >
                คำอธิบาย
              </Text>
              <View
                style={{
                  backgroundColor: colors.card,
                  borderRadius: 12,
                  borderWidth: 1,
                  borderColor: colors.border,
                  overflow: "hidden",
                }}
              >
                <TextInput
                  value={description}
                  onChangeText={setDescription}
                  placeholder="อธิบายเกี่ยวกับสูตรนี้..."
                  placeholderTextColor={colors.placeholder}
                  multiline
                  numberOfLines={4}
                  style={{
                    padding: 16,
                    color: colors.text,
                    fontSize: 15,
                    fontWeight: "300",
                    minHeight: 100,
                    textAlignVertical: "top",
                  }}
                />
              </View>
            </View>

            {/* Time & Servings */}
            <View style={{ flexDirection: "row", gap: 12, marginBottom: 24 }}>
              <View style={{ flex: 1 }}>
                <Text
                  style={{
                    fontSize: 13,
                    fontWeight: "400",
                    letterSpacing: 1,
                    color: colors.textSecondary,
                    marginBottom: 8,
                  }}
                >
                  เวลาทำ
                </Text>
                <View
                  style={{
                    backgroundColor: colors.card,
                    borderRadius: 12,
                    borderWidth: 1,
                    borderColor: colors.border,
                    overflow: "hidden",
                  }}
                >
                  <TextInput
                    value={time}
                    onChangeText={setTime}
                    placeholder="30 นาที"
                    placeholderTextColor={colors.placeholder}
                    style={{
                      padding: 16,
                      color: colors.text,
                      fontSize: 15,
                      fontWeight: "300",
                    }}
                  />
                </View>
              </View>
              <View style={{ flex: 1 }}>
                <Text
                  style={{
                    fontSize: 13,
                    fontWeight: "400",
                    letterSpacing: 1,
                    color: colors.textSecondary,
                    marginBottom: 8,
                  }}
                >
                  จำนวนที่
                </Text>
                <View
                  style={{
                    backgroundColor: colors.card,
                    borderRadius: 12,
                    borderWidth: 1,
                    borderColor: colors.border,
                    overflow: "hidden",
                  }}
                >
                  <TextInput
                    value={servings}
                    onChangeText={setServings}
                    placeholder="4"
                    placeholderTextColor={colors.placeholder}
                    keyboardType="numeric"
                    style={{
                      padding: 16,
                      color: colors.text,
                      fontSize: 15,
                      fontWeight: "300",
                    }}
                  />
                </View>
              </View>
            </View>

            {/* Region */}
            <SectionHeader title="ภูมิภาค" icon="location-outline" />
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
            <View style={{ flexDirection: "row", gap: 10, marginBottom: 24 }}>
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
                      fontSize: 14,
                      fontWeight: "300",
                      letterSpacing: 1,
                    }}
                  >
                    {r}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            {/* Difficulty */}
            <SectionHeader title="ความยาก" icon="speedometer-outline" />
            <View style={{ flexDirection: "row", gap: 10, marginBottom: 24 }}>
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
                      fontSize: 14,
                      fontWeight: "300",
                      letterSpacing: 1,
                    }}
                  >
                    {d}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            {/* Privacy Status */}
            <SectionHeader title="สถานะการเผยแพร่" icon="eye-outline" />
            <View style={{ flexDirection: "row", gap: 12, marginBottom: 24 }}>
              <TouchableOpacity
                onPress={() => setIsPublic(true)}
                style={{
                  flex: 1,
                  paddingVertical: 16,
                  borderRadius: 12,
                  backgroundColor: isPublic ? colors.success : colors.card,
                  flexDirection: "row",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 8,
                  borderWidth: 1,
                  borderColor: isPublic ? colors.success : colors.border,
                }}
              >
                <Ionicons name="globe-outline" size={18} color={isPublic ? colors.innerText : colors.text} />
                <Text
                  style={{
                    color: isPublic ? colors.innerText : colors.text,
                    fontSize: 14,
                    fontWeight: "300",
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
                  backgroundColor: !isPublic ? colors.warning : colors.card,
                  flexDirection: "row",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 8,
                  borderWidth: 1,
                  borderColor: !isPublic ? colors.warning : colors.border,
                }}
              >
                <Ionicons name="lock-closed-outline" size={18} color={!isPublic ? colors.innerText : colors.text} />
                <Text
                  style={{
                    color: !isPublic ? colors.innerText : colors.text,
                    fontSize: 14,
                    fontWeight: "300",
                    letterSpacing: 1,
                  }}
                >
                  ส่วนตัว
                </Text>
              </TouchableOpacity>
            </View>

            {/* Ingredients */}
            <SectionHeader title="วัตถุดิบ" icon="nutrition-outline" />
            <View style={{ marginBottom: 24 }}>
              <IngredientInput ingredients={ingredients} onIngredientsChange={setIngredients} />
            </View>

            {/* Cooking Steps */}
            <SectionHeader title="ขั้นตอนการทำ" icon="list-outline" />
            <View style={{ marginBottom: 24 }}>
              <CookingStepInput steps={steps} onStepsChange={setSteps} />
            </View>

            <View style={{ marginTop: 8, marginBottom: 40 }}>
              <View
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  justifyContent: "center",
                  marginBottom: 16,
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
                    marginHorizontal: 8,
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

              <TouchableOpacity
                onPress={handleSubmit}
                disabled={loading}
                style={{
                  backgroundColor: loading ? colors.textSecondary : colors.primary,
                  paddingVertical: 18,
                  borderRadius: 12,
                  alignItems: "center",
                  shadowColor: colors.primary,
                  shadowOffset: { width: 0, height: 4 },
                  shadowOpacity: 0.3,
                  shadowRadius: 8,
                  elevation: 8,
                }}
              >
                {loading ? (
                  <ActivityIndicator color={colors.innerText} />
                ) : (
                  <Text
                    style={{
                      color: colors.innerText,
                      fontSize: 15,
                      fontWeight: "300",
                      letterSpacing: 3,
                    }}
                  >
                    บันทึกสูตรอาหาร
                  </Text>
                )}
              </TouchableOpacity>
            </View>
          </ScrollView>
        </View>
    </KeyboardAvoidingView>
  )
}

export default AddRecipeScreen