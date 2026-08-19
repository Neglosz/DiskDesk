import { useEffect, useRef, useState } from "react"
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Animated,
  Easing,
  Alert,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from "react-native"
import { LinearGradient } from "expo-linear-gradient"
import { Ionicons } from "@expo/vector-icons"
import { useSelector } from "react-redux"
import { useAuth } from "../hooks"

const SignUpScreen = ({ navigation }) => {
  const { colors } = useSelector((state) => state.theme)
  const { register } = useAuth()

  // Form states
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [loading, setLoading] = useState(false)

  // Animation values
  const fadeAnim = useRef(new Animated.Value(0)).current
  const slideAnim = useRef(new Animated.Value(30)).current
  const circleScale1 = useRef(new Animated.Value(0)).current
  const circleScale2 = useRef(new Animated.Value(0)).current
  const circleScale3 = useRef(new Animated.Value(0)).current
  const inputOpacity = useRef(new Animated.Value(0)).current
  const buttonScale = useRef(new Animated.Value(0.95)).current

  useEffect(() => {
    // Entrance animation
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 800,
        easing: Easing.out(Easing.ease),
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 800,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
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
        Animated.spring(circleScale3, {
          toValue: 1,
          tension: 20,
          friction: 7,
          useNativeDriver: true,
        }),
      ]),
      Animated.timing(inputOpacity, {
        toValue: 1,
        duration: 1000,
        delay: 400,
        easing: Easing.out(Easing.ease),
        useNativeDriver: true,
      }),
    ]).start()

    // Button pulse animation
    Animated.loop(
      Animated.sequence([
        Animated.timing(buttonScale, {
          toValue: 1,
          duration: 1000,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(buttonScale, {
          toValue: 0.95,
          duration: 1000,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ])
    ).start()
  }, [])

  const handleRegister = async () => {
    if (!email || !password || !confirmPassword) {
      Alert.alert("แจ้งเตือน", "กรุณากรอกข้อมูลให้ครบถ้วน")
      return
    }

    if (password !== confirmPassword) {
      Alert.alert("แจ้งเตือน", "รหัสผ่านไม่ตรงกัน")
      return
    }

    if (password.length < 6) {
      Alert.alert("แจ้งเตือน", "รหัสผ่านต้องมีอย่างน้อย 6 ตัวอักษร")
      return
    }

    setLoading(true)
    try {
      await register(email, password)
      Alert.alert("สำเร็จ", "สมัครสมาชิกเรียบร้อยแล้ว")
    } catch (error) {
      let errorMessage = "เกิดข้อผิดพลาด กรุณาลองใหม่อีกครั้ง"

      if (error.code === "auth/email-already-in-use") {
        errorMessage = "อีเมลนี้ถูกใช้งานแล้ว"
      } else if (error.code === "auth/invalid-email") {
        errorMessage = "รูปแบบอีเมลไม่ถูกต้อง"
      } else if (error.code === "auth/weak-password") {
        errorMessage = "รหัสผ่านไม่ปลอดภัยเพียงพอ"
      }

      Alert.alert("สมัครสมาชิกไม่สำเร็จ", errorMessage)
    } finally {
      setLoading(false)
    }
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <LinearGradient colors={colors.gradient} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={StyleSheet.absoluteFillObject} />

      <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"} style={styles.keyboardView}>
        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
          <Animated.View style={[styles.content, { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }]}>
            {/* Corner marks */}
            <View style={[styles.cornerTopLeft, { borderColor: colors.border }]} />
            <View style={[styles.cornerBottomRight, { borderColor: colors.border }]} />

            {/* Header with concentric circles */}
            <View style={styles.header}>
              <View style={styles.circleContainer}>
                <Animated.View
                  style={[styles.circle, styles.circle1, { borderColor: colors.border, transform: [{ scale: circleScale1 }] }]}
                />
                <Animated.View
                  style={[
                    styles.circle,
                    styles.circle2,
                    { borderColor: `${colors.primary}40`, transform: [{ scale: circleScale2 }] },
                  ]}
                />
                <Animated.View
                  style={[
                    styles.circle,
                    styles.circle3,
                    { borderColor: `${colors.primary}60`, backgroundColor: `${colors.primary}08`, transform: [{ scale: circleScale3 }] },
                  ]}
                />
                <View style={styles.iconContainer}>
                  <Ionicons name="person-add-outline" size={32} color={colors.primary} />
                </View>
              </View>

              <Text style={[styles.title, { color: colors.text }]}>สร้างบัญชี</Text>

              <View style={styles.divider}>
                <View style={[styles.dot, { backgroundColor: colors.primary }]} />
                <View style={[styles.dot, styles.dotMiddle, { backgroundColor: colors.primary }]} />
                <View style={[styles.dot, { backgroundColor: colors.primary }]} />
              </View>

              <Text style={[styles.subtitle, { color: colors.textSecondary }]}>เริ่มต้นการเดินทางของคุณ</Text>
            </View>

            {/* Form inputs */}
            <Animated.View style={[styles.formContainer, { opacity: inputOpacity }]}>
              {/* Email input */}
              <View style={styles.inputWrapper}>
                <Text style={[styles.inputLabel, { color: colors.textSecondary }]}>อีเมล</Text>
                <View style={[styles.inputContainer, { backgroundColor: colors.inputBackground, borderColor: colors.border }]}>
                  <Ionicons name="mail-outline" size={18} color={colors.primary} style={styles.inputIcon} />
                  <TextInput
                    style={[styles.input, { color: colors.text }]}
                    placeholder="your@email.com"
                    placeholderTextColor={colors.placeholder}
                    value={email}
                    onChangeText={setEmail}
                    keyboardType="email-address"
                    autoCapitalize="none"
                    autoComplete="email"
                  />
                </View>
              </View>

              {/* Password input */}
              <View style={styles.inputWrapper}>
                <Text style={[styles.inputLabel, { color: colors.textSecondary }]}>รหัสผ่าน</Text>
                <View style={[styles.inputContainer, { backgroundColor: colors.inputBackground, borderColor: colors.border }]}>
                  <Ionicons name="lock-closed-outline" size={18} color={colors.primary} style={styles.inputIcon} />
                  <TextInput
                    style={[styles.input, { color: colors.text }]}
                    placeholder="อย่างน้อย 6 ตัวอักษร"
                    placeholderTextColor={colors.placeholder}
                    value={password}
                    onChangeText={setPassword}
                    secureTextEntry={!showPassword}
                    autoCapitalize="none"
                  />
                  <TouchableOpacity onPress={() => setShowPassword(!showPassword)} style={styles.eyeIcon}>
                    <Ionicons name={showPassword ? "eye-outline" : "eye-off-outline"} size={18} color={colors.textSecondary} />
                  </TouchableOpacity>
                </View>
              </View>

              {/* Confirm password input */}
              <View style={styles.inputWrapper}>
                <Text style={[styles.inputLabel, { color: colors.textSecondary }]}>ยืนยันรหัสผ่าน</Text>
                <View style={[styles.inputContainer, { backgroundColor: colors.inputBackground, borderColor: colors.border }]}>
                  <Ionicons name="lock-closed-outline" size={18} color={colors.primary} style={styles.inputIcon} />
                  <TextInput
                    style={[styles.input, { color: colors.text }]}
                    placeholder="ยืนยันรหัสผ่านอีกครั้ง"
                    placeholderTextColor={colors.placeholder}
                    value={confirmPassword}
                    onChangeText={setConfirmPassword}
                    secureTextEntry={!showConfirmPassword}
                    autoCapitalize="none"
                  />
                  <TouchableOpacity onPress={() => setShowConfirmPassword(!showConfirmPassword)} style={styles.eyeIcon}>
                    <Ionicons
                      name={showConfirmPassword ? "eye-outline" : "eye-off-outline"}
                      size={18}
                      color={colors.textSecondary}
                    />
                  </TouchableOpacity>
                </View>
              </View>

              {/* Sign up button */}
              <Animated.View style={{ transform: [{ scale: buttonScale }] }}>
                <TouchableOpacity
                  style={[styles.signUpButton, { backgroundColor: colors.primary, borderColor: colors.primary }]}
                  onPress={handleRegister}
                  disabled={loading}
                  activeOpacity={0.8}
                >
                  {loading ? (
                    <ActivityIndicator color="#8B7355" />
                  ) : (
                    <Text style={[styles.signUpButtonText, { color: colors.innerText }]}>สร้างบัญชี</Text>
                  )}
                </TouchableOpacity>
              </Animated.View>

              {/* Divider */}
              <View style={styles.dividerContainer}>
                <View style={[styles.dividerLine, { backgroundColor: colors.border }]} />
              </View>

              {/* Sign in link */}
              <View style={styles.signInContainer}>
                <Text style={[styles.signInText, { color: colors.textSecondary }]}>มีบัญชีอยู่แล้ว?</Text>
                <TouchableOpacity onPress={() => navigation.navigate("Login")} activeOpacity={0.7}>
                  <Text style={[styles.signInLink, { color: colors.primary }]}>เข้าสู่ระบบ</Text>
                </TouchableOpacity>
              </View>
            </Animated.View>
          </Animated.View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  keyboardView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 30,
    paddingTop: 60,
    paddingBottom: 40,
  },
  content: {
    flex: 1,
  },
  // Corner marks
  cornerTopLeft: {
    position: "absolute",
    top: 20,
    left: 10,
    width: 24,
    height: 24,
    borderTopWidth: 1,
    borderLeftWidth: 1,
  },
  cornerBottomRight: {
    position: "absolute",
    bottom: 20,
    right: 10,
    width: 24,
    height: 24,
    borderBottomWidth: 1,
    borderRightWidth: 1,
  },
  // Header
  header: {
    alignItems: "center",
    marginBottom: 50,
  },
  circleContainer: {
    width: 140,
    height: 140,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 30,
  },
  circle: {
    position: "absolute",
    borderRadius: 1000,
    borderWidth: 1,
  },
  circle1: {
    width: 130,
    height: 130,
  },
  circle2: {
    width: 100,
    height: 100,
  },
  circle3: {
    width: 70,
    height: 70,
  },
  iconContainer: {
    width: 50,
    height: 50,
    justifyContent: "center",
    alignItems: "center",
  },
  title: {
    fontSize: 28,
    fontWeight: "200",
    letterSpacing: 8,
    marginBottom: 12,
  },
  divider: {
    flexDirection: "row",
    alignItems: "center",
    marginVertical: 12,
  },
  dot: {
    width: 3,
    height: 3,
    borderRadius: 1.5,
  },
  dotMiddle: {
    marginHorizontal: 8,
  },
  subtitle: {
    fontSize: 11,
    fontWeight: "400",
    letterSpacing: 3,
    marginTop: 4,
  },
  // Form
  formContainer: {
    flex: 1,
  },
  inputWrapper: {
    marginBottom: 24,
  },
  inputLabel: {
    fontSize: 11,
    fontWeight: "400",
    letterSpacing: 2,
    marginBottom: 8,
    marginLeft: 4,
  },
  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 16,
    height: 52,
  },
  inputIcon: {
    marginRight: 12,
  },
  input: {
    flex: 1,
    fontSize: 15,
    fontWeight: "400",
    letterSpacing: 0.5,
  },
  eyeIcon: {
    padding: 4,
  },
  signUpButton: {
    height: 54,
    borderRadius: 8,
    borderWidth: 1,
    justifyContent: "center",
    alignItems: "center",
    marginTop: 8,
  },
  signUpButtonText: {
    fontSize: 15,
    fontWeight: "400",
    letterSpacing: 4,
  },
  dividerContainer: {
    marginVertical: 32,
    alignItems: "center",
  },
  dividerLine: {
    width: 60,
    height: 1,
  },
  signInContainer: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 6,
  },
  signInText: {
    fontSize: 13,
    fontWeight: "400",
    letterSpacing: 0.5,
  },
  signInLink: {
    fontSize: 13,
    fontWeight: "500",
    letterSpacing: 1,
  },
})

export default SignUpScreen