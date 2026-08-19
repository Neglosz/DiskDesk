import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  Alert,
  ActivityIndicator,
  Animated,
  Easing,
  ScrollView
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useAuth } from '../hooks';
import { useSelector } from 'react-redux';

const LoginScreen = ({ navigation }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const { login } = useAuth();
  const { colors } = useSelector((state) => state.theme);

  // Animation values
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const circleScale1 = useRef(new Animated.Value(0)).current;
  const circleScale2 = useRef(new Animated.Value(0)).current;
  const slideUp = useRef(new Animated.Value(30)).current;
  const inputOpacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.sequence([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 600,
        easing: Easing.out(Easing.ease),
        useNativeDriver: true,
      }),
      Animated.stagger(200, [
        Animated.spring(circleScale1, {
          toValue: 1,
          tension: 25,
          friction: 8,
          useNativeDriver: true,
        }),
        Animated.spring(circleScale2, {
          toValue: 1,
          tension: 25,
          friction: 8,
          useNativeDriver: true,
        }),
      ]),
      Animated.parallel([
        Animated.timing(slideUp, {
          toValue: 0,
          duration: 800,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
        Animated.timing(inputOpacity, {
          toValue: 1,
          duration: 800,
          useNativeDriver: true,
        }),
      ]),
    ]).start();
  }, []);

  const handleLogin = async () => {
    if (!email || !password) {
      Alert.alert('แจ้งเตือน', 'กรุณากรอกอีเมลและรหัสผ่าน');
      return;
    }

    setLoading(true);
    try {
      await login(email, password);
    } catch (error) {
      let errorMessage = 'เกิดข้อผิดพลาด กรุณาลองใหม่อีกครั้ง';

      if (error.code === 'auth/invalid-email') {
        errorMessage = 'รูปแบบอีเมลไม่ถูกต้อง';
      } else if (error.code === 'auth/user-not-found') {
        errorMessage = 'ไม่พบผู้ใช้งานนี้ในระบบ';
      } else if (error.code === 'auth/wrong-password') {
        errorMessage = 'รหัสผ่านไม่ถูกต้อง';
      } else if (error.code === 'auth/invalid-credential') {
        errorMessage = 'อีเมลหรือรหัสผ่านไม่ถูกต้อง';
      }

      Alert.alert('เข้าสู่ระบบไม่สำเร็จ', errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={[styles.container, { backgroundColor: colors.background }]}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <LinearGradient
        colors={colors.gradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={StyleSheet.absoluteFillObject}
      />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <Animated.View style={[styles.content, { opacity: fadeAnim }]}>
          {/* Corner marks */}
          <View style={[styles.cornerTopLeft, { borderColor: colors.border }]} />
          <View style={[styles.cornerBottomRight, { borderColor: colors.border }]} />

          {/* Header with circles */}
          <View style={styles.header}>
            <View style={styles.circleContainer}>
              <Animated.View
                style={[
                  styles.circle,
                  styles.circle1,
                  { borderColor: colors.border, transform: [{ scale: circleScale1 }] },
                ]}
              />
              <Animated.View
                style={[
                  styles.circle,
                  styles.circle2,
                  {
                    borderColor: `${colors.primary}40`,
                    backgroundColor: `${colors.primary}08`,
                    transform: [{ scale: circleScale2 }],
                  },
                ]}
              />
              <View style={styles.iconContainer}>
                <Ionicons name="person-outline" size={32} color={colors.primary} />
              </View>
            </View>

            <Text style={[styles.title, { color: colors.text }]}>เข้าสู่ระบบ</Text>
            <View style={styles.divider}>
              <View style={[styles.dot, { backgroundColor: colors.primary }]} />
              <View style={[styles.dot, styles.dotMiddle, { backgroundColor: colors.primary }]} />
              <View style={[styles.dot, { backgroundColor: colors.primary }]} />
            </View>
            <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
              ยินดีต้อนรับกลับมา
            </Text>
          </View>

          {/* Form */}
          <Animated.View
            style={[
              styles.formContainer,
              {
                opacity: inputOpacity,
                transform: [{ translateY: slideUp }],
              },
            ]}
          >
            {/* Email Input */}
            <View style={styles.inputWrapper}>
              <Text style={[styles.label, { color: colors.textSecondary }]}>อีเมล</Text>
              <View style={[styles.inputContainer, { borderColor: colors.border, backgroundColor: colors.inputBackground }]}>
                <Ionicons name="mail-outline" size={18} color={colors.primary} style={styles.inputIcon} />
                <TextInput
                  placeholder="example@email.com"
                  placeholderTextColor={colors.placeholder}
                  style={[styles.input, { color: colors.text }]}
                  value={email}
                  onChangeText={setEmail}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoComplete="email"
                />
              </View>
            </View>

            {/* Password Input */}
            <View style={styles.inputWrapper}>
              <Text style={[styles.label, { color: colors.textSecondary }]}>รหัสผ่าน</Text>
              <View style={[styles.inputContainer, { borderColor: colors.border, backgroundColor: colors.inputBackground }]}>
                <Ionicons name="lock-closed-outline" size={18} color={colors.primary} style={styles.inputIcon} />
                <TextInput
                  placeholder="••••••••"
                  placeholderTextColor={colors.placeholder}
                  style={[styles.input, { color: colors.text }]}
                  value={password}
                  onChangeText={setPassword}
                  secureTextEntry={!showPassword}
                  autoCapitalize="none"
                />
                <TouchableOpacity onPress={() => setShowPassword(!showPassword)} style={styles.eyeIcon}>
                  <Ionicons
                    name={showPassword ? 'eye-outline' : 'eye-off-outline'}
                    size={18}
                    color={colors.textSecondary}
                  />
                </TouchableOpacity>
              </View>
            </View>

            {/* Forgot Password */}
            <TouchableOpacity onPress={() => navigation.navigate('ForgotPassword')} style={styles.forgotContainer}>
              <Text style={[styles.forgotText, { color: colors.primary }]}>ลืมรหัสผ่าน?</Text>
            </TouchableOpacity>

            {/* Login Button */}
            <TouchableOpacity
              style={[styles.loginButton, { backgroundColor: colors.primary }]}
              onPress={handleLogin}
              disabled={loading}
              activeOpacity={0.8}
            >
              {loading ? (
                <ActivityIndicator color="#8B7355" />
              ) : (
                <Text style={[styles.loginButtonText, { color: colors.innerText }]}>เข้าสู่ระบบ</Text>
              )}
            </TouchableOpacity>

            {/* Divider */}
            <View style={styles.orDivider}>
              <View style={[styles.line, { backgroundColor: colors.border }]} />
              <Text style={[styles.orText, { color: colors.textSecondary }]}>หรือ</Text>
              <View style={[styles.line, { backgroundColor: colors.border }]} />
            </View>

            {/* Register Link */}
            <TouchableOpacity
              style={[styles.registerButton, { borderColor: colors.border }]}
              onPress={() => navigation.navigate('Register')}
              activeOpacity={0.8}
            >
              <Text style={[styles.registerButtonText, { color: colors.text }]}>สร้างบัญชีใหม่</Text>
            </TouchableOpacity>
          </Animated.View>
        </Animated.View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
  },
  content: {
    flex: 1,
    paddingHorizontal: 30,
    paddingTop: 80,
    paddingBottom: 40,
  },
  // Corner marks
  cornerTopLeft: {
    position: 'absolute',
    top: 50,
    left: 20,
    width: 30,
    height: 30,
    borderTopWidth: 1,
    borderLeftWidth: 1,
  },
  cornerBottomRight: {
    position: 'absolute',
    bottom: 50,
    right: 20,
    width: 30,
    height: 30,
    borderBottomWidth: 1,
    borderRightWidth: 1,
  },
  // Header
  header: {
    alignItems: 'center',
    marginBottom: 50,
  },
  circleContainer: {
    width: 120,
    height: 120,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 30,
  },
  circle: {
    position: 'absolute',
    borderRadius: 1000,
    borderWidth: 1,
  },
  circle1: {
    width: 110,
    height: 110,
  },
  circle2: {
    width: 80,
    height: 80,
  },
  iconContainer: {
    width: 50,
    height: 50,
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    fontSize: 28,
    fontWeight: '200',
    letterSpacing: 8,
    marginBottom: 12,
  },
  divider: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 8,
  },
  dot: {
    width: 3,
    height: 3,
    borderRadius: 2,
  },
  dotMiddle: {
    marginHorizontal: 6,
  },
  subtitle: {
    fontSize: 11,
    fontWeight: '400',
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
  label: {
    fontSize: 11,
    fontWeight: '400',
    letterSpacing: 2,
    marginBottom: 8,
    textTransform: 'uppercase',
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 2,
    paddingHorizontal: 16,
    height: 52,
  },
  inputIcon: {
    marginRight: 12,
  },
  input: {
    flex: 1,
    fontSize: 15,
    fontWeight: '300',
    letterSpacing: 0.5,
  },
  eyeIcon: {
    padding: 4,
  },
  forgotContainer: {
    alignItems: 'flex-end',
    marginBottom: 32,
  },
  forgotText: {
    fontSize: 12,
    fontWeight: '400',
    letterSpacing: 1,
  },
  loginButton: {
    height: 52,
    borderRadius: 2,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
  },
  loginButtonText: {
    fontSize: 13,
    fontWeight: '400',
    letterSpacing: 3,
    textTransform: 'uppercase',
  },
  orDivider: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 24,
  },
  line: {
    flex: 1,
    height: 1,
  },
  orText: {
    fontSize: 11,
    fontWeight: '400',
    letterSpacing: 2,
    marginHorizontal: 16,
  },
  registerButton: {
    height: 52,
    borderRadius: 2,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  registerButtonText: {
    fontSize: 13,
    fontWeight: '400',
    letterSpacing: 3,
    textTransform: 'uppercase',
  },
});

export default LoginScreen;