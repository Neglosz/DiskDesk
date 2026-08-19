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
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useSelector } from 'react-redux';
import { useAuth } from '../hooks';

const ForgotPasswordScreen = ({ navigation }) => {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  
  const colors = useSelector((state) => state.theme.colors);
  const { resetPassword } = useAuth();

  // Animation values
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(30)).current;
  const iconScale = useRef(new Animated.Value(0)).current;
  const dividerWidth = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Entrance animations
    Animated.sequence([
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
      ]),
      Animated.spring(iconScale, {
        toValue: 1,
        tension: 20,
        friction: 7,
        useNativeDriver: true,
      }),
      Animated.timing(dividerWidth, {
        toValue: 1,
        duration: 600,
        easing: Easing.out(Easing.ease),
        useNativeDriver: false,
      }),
    ]).start();
  }, []);

  const handleResetPassword = async () => {
    if (!email) {
      Alert.alert('แจ้งเตือน', 'กรุณากรอกอีเมล');
      return;
    }

    setLoading(true);
    try {
      await resetPassword(email);
      Alert.alert(
        'สำเร็จ',
        'ส่งลิงก์รีเซ็ตรหัสผ่านไปยังอีเมลของคุณแล้ว',
        [
          {
            text: 'ตกลง',
            onPress: () => navigation.navigate('Login')
          }
        ]
      );
    } catch (error) {
      let errorMessage = 'เกิดข้อผิดพลาด กรุณาลองใหม่อีกครั้ง';

      if (error.code === 'auth/invalid-email') {
        errorMessage = 'รูปแบบอีเมลไม่ถูกต้อง';
      } else if (error.code === 'auth/user-not-found') {
        errorMessage = 'ไม่พบผู้ใช้งานนี้ในระบบ';
      }

      Alert.alert('ไม่สามารถรีเซ็ตรหัสผ่านได้', errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const dividerWidthInterpolated = dividerWidth.interpolate({
    inputRange: [0, 1],
    outputRange: ['0%', '100%'],
  });

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={[styles.container, { backgroundColor: colors.background }]}
    >
      <LinearGradient
        colors={colors.gradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={StyleSheet.absoluteFillObject}
      />

      {/* Corner marks */}
      <View style={[styles.cornerTopLeft, { borderColor: colors.border }]} />
      <View style={[styles.cornerBottomRight, { borderColor: colors.border }]} />

      <Animated.View 
        style={[
          styles.content,
          {
            opacity: fadeAnim,
            transform: [{ translateY: slideAnim }],
          },
        ]}
      >
        {/* Back button */}
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
          activeOpacity={0.7}
        >
          <Ionicons name="arrow-back" size={22} color={colors.primary} />
        </TouchableOpacity>

        {/* Header with icon */}
        <View style={styles.header}>
          <Animated.View 
            style={[
              styles.iconContainer,
              { transform: [{ scale: iconScale }] }
            ]}
          >
            <View style={[styles.iconCircle, { borderColor: colors.border }]}>
              <Ionicons name="lock-closed-outline" size={40} color={colors.primary} />
            </View>
          </Animated.View>

          <Text style={[styles.title, { color: colors.text }]}>
            ลืมรหัสผ่าน
          </Text>

          {/* Decorative divider */}
          <View style={styles.dividerContainer}>
            <Animated.View 
              style={[
                styles.dividerLine, 
                { 
                  backgroundColor: colors.border,
                  width: dividerWidthInterpolated,
                }
              ]} 
            />
            <View style={styles.dotsContainer}>
              <View style={[styles.dot, { backgroundColor: colors.primary }]} />
              <View style={[styles.dot, styles.dotMiddle, { backgroundColor: colors.primary }]} />
              <View style={[styles.dot, { backgroundColor: colors.primary }]} />
            </View>
            <Animated.View 
              style={[
                styles.dividerLine, 
                { 
                  backgroundColor: colors.border,
                  width: dividerWidthInterpolated,
                }
              ]} 
            />
          </View>

          <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
            กรอกอีเมลของคุณเพื่อรับลิงก์{'\n'}รีเซ็ตรหัสผ่าน
          </Text>
        </View>

        {/* Form */}
        <View style={styles.form}>
          <View 
            style={[
              styles.inputContainer,
              { 
                borderColor: isFocused ? colors.primary : colors.border,
                backgroundColor: colors.inputBackground,
              }
            ]}
          >
            <Ionicons 
              name="mail-outline" 
              size={18} 
              color={isFocused ? colors.primary : colors.textSecondary} 
              style={styles.inputIcon} 
            />
            <TextInput
              style={[styles.input, { color: colors.text }]}
              placeholder="อีเมล"
              placeholderTextColor={colors.placeholder}
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
              autoComplete="email"
              onFocus={() => setIsFocused(true)}
              onBlur={() => setIsFocused(false)}
            />
          </View>

          <TouchableOpacity
            style={[
              styles.resetButton,
              { 
                backgroundColor: colors.primary,
                opacity: loading ? 0.7 : 1,
              }
            ]}
            onPress={handleResetPassword}
            disabled={loading}
            activeOpacity={0.8}
          >
            {loading ? (
              <ActivityIndicator color={colors.innerText} size="small" />
            ) : (
              <Text style={[styles.resetButtonText, { color: colors.innerText }]}>
                ส่งลิงก์รีเซ็ตรหัสผ่าน
              </Text>
            )}
          </TouchableOpacity>

          {/* Back to login */}
          <View style={styles.footerContainer}>
            <View style={[styles.footerDivider, { backgroundColor: colors.border }]} />
            <TouchableOpacity 
              onPress={() => navigation.navigate('Login')}
              activeOpacity={0.7}
            >
              <Text style={[styles.backToLogin, { color: colors.primary }]}>
                กลับไปหน้าเข้าสู่ระบบ
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </Animated.View>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    flex: 1,
    paddingHorizontal: 32,
    paddingTop: 60,
  },
  // Corner marks
  cornerTopLeft: {
    position: 'absolute',
    top: 40,
    left: 24,
    width: 24,
    height: 24,
    borderTopWidth: 1,
    borderLeftWidth: 1,
  },
  cornerBottomRight: {
    position: 'absolute',
    bottom: 40,
    right: 24,
    width: 24,
    height: 24,
    borderBottomWidth: 1,
    borderRightWidth: 1,
  },
  // Back button
  backButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    marginBottom: 20,
  },
  // Header
  header: {
    alignItems: 'center',
    marginTop: 20,
    marginBottom: 50,
  },
  iconContainer: {
    marginBottom: 28,
  },
  iconCircle: {
    width: 90,
    height: 90,
    borderRadius: 45,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    fontSize: 28,
    fontWeight: '200',
    letterSpacing: 8,
    marginBottom: 20,
  },
  // Divider
  dividerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
    marginVertical: 16,
  },
  dividerLine: {
    flex: 1,
    height: 1,
  },
  dotsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 16,
  },
  dot: {
    width: 3,
    height: 3,
    borderRadius: 1.5,
  },
  dotMiddle: {
    marginHorizontal: 6,
  },
  subtitle: {
    fontSize: 13,
    fontWeight: '400',
    letterSpacing: 1,
    textAlign: 'center',
    lineHeight: 20,
    marginTop: 8,
  },
  // Form
  form: {
    width: '100%',
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 2,
    paddingHorizontal: 18,
    marginBottom: 24,
    height: 54,
  },
  inputIcon: {
    marginRight: 12,
  },
  input: {
    flex: 1,
    fontSize: 15,
    letterSpacing: 0.5,
  },
  resetButton: {
    borderRadius: 2,
    paddingVertical: 16,
    alignItems: 'center',
    marginBottom: 32,
    height: 54,
    justifyContent: 'center',
  },
  resetButtonText: {
    fontSize: 14,
    fontWeight: '400',
    letterSpacing: 2,
  },
  // Footer
  footerContainer: {
    alignItems: 'center',
    marginTop: 20,
  },
  footerDivider: {
    width: 40,
    height: 1,
    marginBottom: 20,
  },
  backToLogin: {
    fontSize: 13,
    fontWeight: '400',
    letterSpacing: 1.5,
  },
});

export default ForgotPasswordScreen;