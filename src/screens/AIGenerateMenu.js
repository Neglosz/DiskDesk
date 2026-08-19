import {
  ScrollView,
  View,
  Image,
  Text,
  TextInput,
  TouchableOpacity,
  Animated,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
  Alert,
} from "react-native"
import { useSafeAreaInsets } from "react-native-safe-area-context"
import { useState, useRef, useEffect, useCallback } from "react"
import { MaterialIcons, Ionicons } from "@expo/vector-icons"
import { generateRecipeFromIngredients, chatWithAI } from "../config/gemini"
import { useFavorite } from "../hooks"
import { useTheme } from "../hooks"
import { useFocusEffect } from "@react-navigation/native"

const AiGenerateMenu = () => {
  const insets = useSafeAreaInsets()
  const scrollViewRef = useRef(null)
  const chatSectionRef = useRef(null)
  const { addFavorite, isFavorite } = useFavorite()
  const { colors } = useTheme()

  const [meat, setMeat] = useState([""])
  const [vegetable, setVegetable] = useState([""])
  const [fruit, setFruit] = useState([""])
  const [messages, setMessages] = useState([])
  const [inputText, setInputText] = useState("")
  const [isAILoading, setIsAILoading] = useState(false)
  const [latestRecipe, setLatestRecipe] = useState(null)
  const [activeSection, setActiveSection] = useState("ingredients") // 'ingredients' or 'chat'
  const [hasGeneratedRecipe, setHasGeneratedRecipe] = useState(false) // เช็คว่าได้สร้างสูตรแล้วหรือยัง

  // Animation values
  const fadeAnim = useRef(new Animated.Value(0)).current
  const slideAnim = useRef(new Animated.Value(30)).current

  useFocusEffect(
    useCallback(() => {
      fadeAnim.setValue(0)
      slideAnim.setValue(30)

      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 800,
          useNativeDriver: true,
        }),
        Animated.timing(slideAnim, {
          toValue: 0,
          duration: 800,
          useNativeDriver: true,
        }),
      ]).start()

      // ล้างวัตถุดิบเมื่อกลับมาหน้า AI (ไม่ว่าจะมีการสนทนาหรือไม่)
      setMeat([""])
      setVegetable([""])
      setFruit([""])
    }, [])
  )

  const addItem = (category) => {
    if (category === "meat") setMeat([...meat, ""])
    else if (category === "vegetable") setVegetable([...vegetable, ""])
    else if (category === "fruit") setFruit([...fruit, ""])
  }

  const removeItem = (category, index) => {
    if (category === "meat") {
      const newMeat = meat.filter((_, i) => i !== index)
      setMeat(newMeat.length > 0 ? newMeat : [""])
    } else if (category === "vegetable") {
      const newVeg = vegetable.filter((_, i) => i !== index)
      setVegetable(newVeg.length > 0 ? newVeg : [""])
    } else if (category === "fruit") {
      const newFruit = fruit.filter((_, i) => i !== index)
      setFruit(newFruit.length > 0 ? newFruit : [""])
    }
  }

  const updateItem = (category, index, value) => {
    if (category === "meat") {
      const newMeat = [...meat]
      newMeat[index] = value
      setMeat(newMeat)
    } else if (category === "vegetable") {
      const newVeg = [...vegetable]
      newVeg[index] = value
      setVegetable(newVeg)
    } else if (category === "fruit") {
      const newFruit = [...fruit]
      newFruit[index] = value
      setFruit(newFruit)
    }
  }

  const scrollToChatSection = () => {
    setTimeout(() => {
      chatSectionRef.current?.measureLayout(
        scrollViewRef.current,
        (x, y) => {
          scrollViewRef.current?.scrollTo({ y: y - 20, animated: true })
        },
        () => { },
      )
    }, 300)
  }

  const generateRecipe = async () => {
    const allIngredients = [...meat, ...vegetable, ...fruit].filter((item) => item.trim() !== "")

    if (allIngredients.length === 0) {
      Alert.alert("แจ้งเตือน", "กรุณาระบุวัตถุดิบอย่างน้อย 1 อย่าง")
      return
    }

    setIsAILoading(true)
    setActiveSection("chat")
    scrollToChatSection()

    try {
      const loadingMessage = {
        id: Date.now(),
        text: "กำลังคิดสูตรอาหารที่เหมาะสมให้คุณ...",
        isUser: false,
      }
      setMessages((prev) => [...prev, loadingMessage])

      const recipe = await generateRecipeFromIngredients({
        meat: meat.filter((item) => item.trim() !== ""),
        vegetable: vegetable.filter((item) => item.trim() !== ""),
        fruit: fruit.filter((item) => item.trim() !== ""),
      })

      setMessages((prev) => {
        const filtered = prev.filter((msg) => msg.id !== loadingMessage.id)
        return [
          ...filtered,
          {
            id: Date.now(),
            text: recipe,
            isUser: false,
          },
        ]
      })

      setLatestRecipe(recipe)
      setHasGeneratedRecipe(true) // ปลดล็อคแท็บสนทนา
    } catch (error) {
      console.error("Error:", error)
      Alert.alert(
        "เกิดข้อผิดพลาด",
        "ไม่สามารถเชื่อมต่อกับ AI ได้ กรุณาตรวจสอบ API Key ใน src/config/gemini.js\n\nหรือลองอีกครั้งในภายหลัง",
      )
      setMessages((prev) => prev.filter((msg) => !msg.text.includes("กำลังคิดสูตร")))
    } finally {
      setIsAILoading(false)
    }
  }

  const sendMessage = async () => {
    if (inputText.trim() === "" || isAILoading) return

    const userMessage = {
      id: Date.now(),
      text: inputText,
      isUser: true,
    }

    setMessages((prev) => [...prev, userMessage])
    const currentInput = inputText
    setInputText("")
    setIsAILoading(true)

    try {
      const loadingMessage = {
        id: Date.now() + 1,
        text: "กำลังคิด...",
        isUser: false,
      }
      setMessages((prev) => [...prev, loadingMessage])

      const aiResponseText = await chatWithAI(messages, currentInput)

      setMessages((prev) => {
        const filtered = prev.filter((msg) => msg.id !== loadingMessage.id)
        return [
          ...filtered,
          {
            id: Date.now(),
            text: aiResponseText,
            isUser: false,
          },
        ]
      })

      const isRecipeResponse =
        aiResponseText.length > 100 ||
        aiResponseText.includes("ส่วนผสม") ||
        aiResponseText.includes("วิธีทำ") ||
        aiResponseText.includes("🍳")

      if (isRecipeResponse) {
        setLatestRecipe(aiResponseText)
      }
    } catch (error) {
      console.error("Error:", error)
      setMessages((prev) => prev.filter((msg) => msg.text !== "กำลังคิด..."))

      const errorMessage = {
        id: Date.now(),
        text: "ขออภัย ไม่สามารถตอบกลับได้ในขณะนี้ กรุณาลองใหม่อีกครั้ง",
        isUser: false,
      }
      setMessages((prev) => [...prev, errorMessage])
    } finally {
      setIsAILoading(false)
    }
  }

  const handleSaveRecipe = async () => {
    if (!latestRecipe) {
      Alert.alert("แจ้งเตือน", "ยังไม่มีสูตรที่จะบันทึก")
      return
    }

    if (isFavorite(latestRecipe)) {
      Alert.alert("แจ้งเตือน", "สูตรนี้ถูกบันทึกแล้ว")
      return
    }

    const success = await addFavorite({ recipe: latestRecipe })

    if (success) {
      Alert.alert("สำเร็จ!", "บันทึกสูตรเรียบร้อยแล้ว", [{ text: "ตกลง" }])
    } else {
      Alert.alert("ข้อผิดพลาด", "ไม่สามารถบันทึกสูตรได้")
    }
  }

  const getCategoryLabel = (category) => {
    if (category === "meat") return "เนื้อ"
    if (category === "vegetable") return "ผัก"
    if (category === "fruit") return "ผลไม้"
  }

  const renderMinimalCategory = (title, items, category) => (
    <View style={{ marginBottom: 40 }}>
      {/* Category Header */}
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          marginBottom: 20,
          paddingBottom: 12,
          borderBottomWidth: 1,
          borderBottomColor: colors.border,
        }}
      >
        <View
          style={{
            width: 6,
            height: 6,
            borderRadius: 3,
            backgroundColor: colors.primary,
            marginRight: 12,
          }}
        />
        <Text
          style={{
            fontSize: 14,
            fontWeight: "500",
            letterSpacing: 3,
            color: colors.textSecondary,
            textTransform: "uppercase",
          }}
        >
          {getCategoryLabel(category)}
        </Text>
      </View>

      {/* Items */}
      {(items || []).map((item, index) => (
        <View key={index} style={{ marginBottom: 12 }}>
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              backgroundColor: colors.inputBackground,
              borderRadius: 2,
              borderLeftWidth: 2,
              borderLeftColor: colors.primary,
              paddingHorizontal: 16,
              paddingVertical: 4,
            }}
          >
            <TextInput
              style={{
                flex: 1,
                fontSize: 15,
                color: colors.text,
                paddingVertical: 12,
                fontWeight: "300",
                letterSpacing: 0.5,
              }}
              placeholder={`${title} ${index + 1}`}
              placeholderTextColor={colors.placeholder}
              value={item}
              onChangeText={(text) => updateItem(category, index, text)}
            />
            <TouchableOpacity
              onPress={() => removeItem(category, index)}
              style={{
                padding: 8,
                marginLeft: 8,
              }}
            >
              <Ionicons name="close" size={18} color={colors.textSecondary} />
            </TouchableOpacity>
          </View>
        </View>
      ))}

      {/* Add Button */}
      <TouchableOpacity
        onPress={() => addItem(category)}
        style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "center",
          paddingVertical: 14,
          borderWidth: 1,
          borderColor: colors.border,
          borderRadius: 2,
          marginTop: 8,
        }}
      >
        <Ionicons name="add" size={16} color={colors.primary} />
        <Text
          style={{
            color: colors.primary,
            fontSize: 11,
            fontWeight: "500",
            letterSpacing: 2,
            marginLeft: 8,
            textTransform: "uppercase",
          }}
        >
          เพิ่ม
        </Text>
      </TouchableOpacity>
    </View>
  )

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: colors.background, bottom: 40 }}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      keyboardVerticalOffset={0}
    >
      {/* Corner Decorations */}
      <View
        style={{
          position: "absolute",
          top: insets.top + 20,
          left: 20,
          width: 24,
          height: 24,
          borderTopWidth: 1,
          borderLeftWidth: 1,
          borderColor: colors.border,
          zIndex: 10,
        }}
      />
      <View
        style={{
          position: "absolute",
          top: insets.top + 20,
          right: 20,
          width: 24,
          height: 24,
          borderTopWidth: 1,
          borderRightWidth: 1,
          borderColor: colors.border,
          zIndex: 10,
        }}
      />

      <ScrollView ref={scrollViewRef} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
        <Animated.View
          style={{
            opacity: fadeAnim,
            transform: [{ translateY: slideAnim }],
          }}
        >
          {/* Header */}
          <View
            style={{
              paddingTop: insets.top + 60,
              paddingHorizontal: 30,
              paddingBottom: 50,
              alignItems: "center",
            }}
          >
            {/* Decorative Circle */}
            <View
              style={{
                width: 80,
                height: 80,
                borderRadius: 40,
                borderWidth: 1,
                borderColor: colors.border,
                justifyContent: "center",
                alignItems: "center",
                marginBottom: 24,
              }}
            >
              <View
                style={{
                  width: 60,
                  height: 60,
                  borderRadius: 30,
                  borderWidth: 1,
                  borderColor: colors.border,
                  justifyContent: "center",
                  alignItems: "center",
                  backgroundColor: colors.inputBackground,
                }}
              >
                <MaterialIcons name="auto-awesome" size={28} color={colors.primary} />
              </View>
            </View>

            <Text
              style={{
                fontSize: 28,
                fontWeight: "200",
                letterSpacing: 8,
                color: colors.text,
                marginBottom: 12,
              }}
            >
              AI CHEF
            </Text>

            {/* Divider Dots */}
            <View style={{ flexDirection: "row", alignItems: "center", marginVertical: 12 }}>
              <View style={{ width: 4, height: 4, borderRadius: 2, backgroundColor: colors.primary }} />
              <View
                style={{ width: 4, height: 4, borderRadius: 2, backgroundColor: colors.primary, marginHorizontal: 8 }}
              />
              <View style={{ width: 4, height: 4, borderRadius: 2, backgroundColor: colors.primary }} />
            </View>

            <Text
              style={{
                fontSize: 11,
                fontWeight: "400",
                letterSpacing: 3,
                color: colors.textSecondary,
                textTransform: "uppercase",
              }}
            >
              Recipe Generator
            </Text>
          </View>

          {/* Section Toggle */}
          <View
            style={{
              flexDirection: "row",
              paddingHorizontal: 30,
              marginBottom: 40,
              gap: 16,
            }}
          >
            <TouchableOpacity
              onPress={() => setActiveSection("ingredients")}
              style={{
                flex: 1,
                paddingVertical: 12,
                borderBottomWidth: activeSection === "ingredients" ? 2 : 1,
                borderBottomColor: activeSection === "ingredients" ? colors.primary : colors.border,
                alignItems: "center",
              }}
            >
              <Text
                style={{
                  fontSize: 14,
                  fontWeight: "500",
                  letterSpacing: 2,
                  color: activeSection === "ingredients" ? colors.primary : colors.textSecondary,
                  textTransform: "uppercase",
                }}
              >
                วัตถุดิบ
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => {
                if (!hasGeneratedRecipe) {
                  Alert.alert(
                    "ไม่สามารถใช้งานได้",
                    "กรุณาใส่วัตถุดิบและกดปุ่ม 'คิดค้นสูตรอาหาร' ก่อนเพื่อเริ่มการสนทนา"
                  )
                  return
                }
                setActiveSection("chat")
                scrollToChatSection()
              }}
              style={{
                flex: 1,
                paddingVertical: 12,
                borderBottomWidth: activeSection === "chat" ? 2 : 1,
                borderBottomColor: activeSection === "chat" ? colors.primary : colors.border,
                alignItems: "center",
                opacity: hasGeneratedRecipe ? 1 : 0.5,
              }}
            >
              <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
                <Text
                  style={{
                    fontSize: 14,
                    fontWeight: "500",
                    letterSpacing: 2,
                    color: activeSection === "chat" ? colors.primary : colors.textSecondary,
                    textTransform: "uppercase",
                  }}
                >
                  สนทนา
                </Text>
                {!hasGeneratedRecipe && (
                  <Ionicons name="lock-closed" size={14} color={colors.textSecondary} />
                )}
              </View>
            </TouchableOpacity>
          </View>

          {/* Ingredients Section */}
          {activeSection === "ingredients" && (
            <View style={{ paddingHorizontal: 30 }}>
              {renderMinimalCategory("เนื้อ", meat, "meat")}
              {renderMinimalCategory("ผัก", vegetable, "vegetable")}
              {renderMinimalCategory("ผลไม้", fruit, "fruit")}

              {/* Generate Button */}
              <TouchableOpacity
                onPress={generateRecipe}
                disabled={isAILoading}
                style={{
                  backgroundColor: colors.primary,
                  paddingVertical: 18,
                  borderRadius: 2,
                  alignItems: "center",
                  marginTop: 20,
                  marginBottom: 60,
                  opacity: isAILoading ? 0.6 : 1,
                }}
              >
                {isAILoading ? (
                  <ActivityIndicator size="small" color={colors.background} />
                ) : (
                  <Text
                    style={{
                      color: colors.background,
                      fontSize: 14,
                      fontWeight: "600",
                      letterSpacing: 3,
                      textTransform: "uppercase",
                    }}
                  >
                    คิดค้นสูตรอาหาร
                  </Text>
                )}
              </TouchableOpacity>
            </View>
          )}

          {/* Chat Section */}
          {activeSection === "chat" && (
            <View ref={chatSectionRef} style={{ paddingHorizontal: 30, marginBottom: 40 }} collapsable={false}>
              {/* Loading Message */}
              {isAILoading && !hasGeneratedRecipe && (
                <View
                  style={{
                    backgroundColor: colors.inputBackground,
                    padding: 40,
                    borderRadius: 2,
                    borderLeftWidth: 2,
                    borderLeftColor: colors.primary,
                    marginBottom: 30,
                    alignItems: "center",
                  }}
                >
                  <ActivityIndicator size="large" color={colors.primary} style={{ marginBottom: 20 }} />
                  <Text
                    style={{
                      fontSize: 15,
                      fontWeight: "500",
                      color: colors.text,
                      textAlign: "center",
                      letterSpacing: 0.5,
                    }}
                  >
                    กำลังคิดสูตรอาหาร...
                  </Text>
                  <Text
                    style={{
                      fontSize: 13,
                      color: colors.textSecondary,
                      textAlign: "center",
                      marginTop: 8,
                      letterSpacing: 0.3,
                    }}
                  >
                    โปรดรอสักครู่
                  </Text>
                </View>
              )}

              {/* Locked Message */}
              {!hasGeneratedRecipe && !isAILoading && (
                <View
                  style={{
                    backgroundColor: colors.inputBackground,
                    padding: 24,
                    borderRadius: 2,
                    borderLeftWidth: 2,
                    borderLeftColor: colors.primary,
                    marginBottom: 30,
                    alignItems: "center",
                  }}
                >
                  <Ionicons name="lock-closed" size={48} color={colors.textSecondary} style={{ marginBottom: 16 }} />
                  <Text
                    style={{
                      fontSize: 15,
                      fontWeight: "500",
                      color: colors.text,
                      marginBottom: 8,
                      textAlign: "center",
                      letterSpacing: 0.5,
                    }}
                  >
                    ล็อคหน้าสนทนา
                  </Text>
                  <Text
                    style={{
                      fontSize: 13,
                      color: colors.textSecondary,
                      textAlign: "center",
                      lineHeight: 20,
                      letterSpacing: 0.3,
                    }}
                  >
                    กรุณากลับไปที่แท็บ "วัตถุดิบ"{"\n"}ใส่วัตถุดิบและกดปุ่ม "คิดค้นสูตรอาหาร"{"\n"}เพื่อเริ่มการสนทนา
                  </Text>
                </View>
              )}

              {/* Chat Header */}
              {hasGeneratedRecipe && (
                <View
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                    justifyContent: "space-between",
                    paddingBottom: 20,
                    borderBottomWidth: 1,
                    borderBottomColor: colors.border,
                    marginBottom: 30,
                  }}
                >
                  <View style={{ flexDirection: "row", alignItems: "center" }}>
                    <View
                      style={{
                        width: 32,
                        height: 32,
                        borderRadius: 16,
                        backgroundColor: colors.inputBackground,
                        justifyContent: "center",
                        alignItems: "center",
                        marginRight: 12,
                        overflow: "hidden",
                      }}
                    >
                      <Image source={require("../../assets/ai_avater.png")} style={{ width: "150%", height: "150%" }} />
                    </View>
                    <View>
                      <Text
                        style={{
                          fontSize: 13,
                          fontWeight: "500",
                          color: colors.text,
                          letterSpacing: 1,
                        }}
                      >
                        AI Assistant
                      </Text>
                      <Text
                        style={{
                          fontSize: 10,
                          color: colors.textSecondary,
                          letterSpacing: 1,
                          marginTop: 2,
                        }}
                      >
                        Online
                      </Text>
                    </View>
                  </View>

                  <View style={{ flexDirection: "row", gap: 12 }}>
                    {latestRecipe && !isFavorite(latestRecipe) && (
                      <TouchableOpacity
                        onPress={handleSaveRecipe}
                        style={{
                          padding: 8,
                        }}
                      >
                        <Ionicons name="heart-outline" size={20} color={colors.primary} />
                      </TouchableOpacity>
                    )}
                    {messages.length > 0 && (
                      <TouchableOpacity
                        onPress={() => {
                          setMessages([])
                          setLatestRecipe(null)
                          setHasGeneratedRecipe(false)
                          setActiveSection("ingredients")
                          // ล้างวัตถุดิบเมื่อลบแชท
                          setMeat([""])
                          setVegetable([""])
                          setFruit([""])
                        }}
                        style={{
                          padding: 8,
                        }}
                      >
                        <Ionicons name="trash-outline" size={20} color={colors.textSecondary} />
                      </TouchableOpacity>
                    )}
                  </View>
                </View>
              )}

              {/* Messages */}
              {hasGeneratedRecipe && (
                <View style={{ minHeight: 300, marginBottom: 30 }}>
                  {messages.length === 0 ? (
                    <View
                      style={{
                        flex: 1,
                        justifyContent: "center",
                        alignItems: "center",
                        paddingTop: 80,
                      }}
                    >
                      <View
                        style={{
                          width: 60,
                          height: 60,
                          borderRadius: 30,
                          borderWidth: 1,
                          borderColor: colors.border,
                          justifyContent: "center",
                          alignItems: "center",
                          marginBottom: 20,
                        }}
                      >
                        <Ionicons name="chatbubble-outline" size={24} color={colors.textSecondary} />
                      </View>
                      <Text
                        style={{
                          fontSize: 11,
                          fontWeight: "400",
                          letterSpacing: 2,
                          color: colors.textSecondary,
                          textTransform: "uppercase",
                        }}
                      >
                        Start Conversation
                      </Text>
                    </View>
                  ) : (
                    (messages || []).map((message) => (
                      <View
                        key={message.id}
                        style={{
                          flexDirection: message.isUser ? "row-reverse" : "row",
                          marginBottom: 20,
                          alignItems: "flex-start",
                        }}
                      >
                        {!message.isUser && (
                          <View
                            style={{
                              width: 32,
                              height: 32,
                              borderRadius: 16,
                              backgroundColor: colors.inputBackground,
                              justifyContent: "center",
                              alignItems: "center",
                              marginRight: 12,
                              overflow: "hidden",
                            }}
                          >
                            <Image
                              source={require("../../assets/ai_avater.png")}
                              style={{ width: "150%", height: "150%" }}
                            />
                          </View>
                        )}
                        <View
                          style={{
                            maxWidth: "80%",
                            backgroundColor: message.isUser ? colors.primary : colors.inputBackground,
                            paddingHorizontal: 16,
                            paddingVertical: 12,
                            borderRadius: 2,
                            borderLeftWidth: message.isUser ? 0 : 2,
                            borderLeftColor: colors.primary,
                          }}
                        >
                          <Text
                            style={{
                              color: message.isUser ? colors.background : colors.text,
                              fontSize: 14,
                              lineHeight: 22,
                              fontWeight: "300",
                              letterSpacing: 0.3,
                            }}
                          >
                            {message.text}
                          </Text>
                        </View>
                      </View>
                    ))
                  )}
                </View>
              )}

              {/* Input Area */}
              {hasGeneratedRecipe && (
                <View
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                    borderTopWidth: 1,
                    borderTopColor: colors.border,
                    paddingTop: 20,
                    paddingBottom: 20,
                  }}
                >
                  <TextInput
                    placeholder="พิมพ์ข้อความ..."
                    placeholderTextColor={colors.placeholder}
                    value={inputText}
                    onChangeText={setInputText}
                    style={{
                      flex: 1,
                      fontSize: 14,
                      color: colors.text,
                      backgroundColor: colors.inputBackground,
                      paddingHorizontal: 16,
                      paddingVertical: 12,
                      borderRadius: 2,
                      marginRight: 12,
                      fontWeight: "300",
                      letterSpacing: 0.5,
                    }}
                    onSubmitEditing={sendMessage}
                    returnKeyType="send"
                    blurOnSubmit={false}
                  />
                  <TouchableOpacity
                    onPress={sendMessage}
                    disabled={!inputText.trim() || isAILoading}
                    style={{
                      backgroundColor: inputText.trim() && !isAILoading ? colors.primary : colors.border,
                      width: 44,
                      height: 44,
                      borderRadius: 2,
                      justifyContent: "center",
                      alignItems: "center",
                    }}
                  >
                    {isAILoading ? (
                      <ActivityIndicator size="small" color={colors.background} />
                    ) : (
                      <Ionicons
                        name="arrow-forward"
                        size={18}
                        color={inputText.trim() && !isAILoading ? colors.background : colors.textSecondary}
                      />
                    )}
                  </TouchableOpacity>
                </View>
              )}
            </View>
          )}
        </Animated.View>
      </ScrollView>

      {/* Bottom Corner Decorations */}
      <View
        style={{
          position: "absolute",
          bottom: insets.bottom + 20,
          left: 20,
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
          bottom: insets.bottom + 20,
          right: 20,
          width: 24,
          height: 24,
          borderBottomWidth: 1,
          borderRightWidth: 1,
          borderColor: colors.border,
        }}
      />
    </KeyboardAvoidingView>
  )
}

export default AiGenerateMenu