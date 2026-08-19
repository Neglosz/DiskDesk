import { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Animated,
  Dimensions,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '../hooks';
import { useAuth } from '../hooks';

const { width } = Dimensions.get('window');

const ChangePasswordScreen = ({ navigation }) => {
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();
  const { changePassword } = useAuth();

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  // Animation values
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(30)).current;
  const circleScale1 = useRef(new Animated.Value(0)).current;
  const circleScale2 = useRef(new Animated.Value(0)).current;
  const circleScale3 = useRef(new Animated.Value(0)).current;

  useEffect(() => {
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
      Animated.stagger(150, [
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
    ]).start();
  }, []);

  const handleChangePassword = async () => {
    // Validation
    if (!currentPassword || !newPassword || !confirmPassword) {
      Alert.alert('แจ้งเตือน', 'กรุณากรอกข้อมูลให้ครบทุกช่อง');
      return;
    }

    if (newPassword.length < 6) {
      Alert.alert('แจ้งเตือน', 'รหัสผ่านใหม่ต้องมีอย่างน้อย 6 ตัวอักษร');
      return;
    }

    if (newPassword !== confirmPassword) {
      Alert.alert('แจ้งเตือน', 'รหัสผ่านใหม่ไม่ตรงกัน');
      return;
    }

    if (currentPassword === newPassword) {
      Alert.alert('แจ้งเตือน', 'รหัสผ่านใหม่ต้องไม่ซ้ำกับรหัสผ่านเดิม');
      return;
    }

    setLoading(true);
    try {
      await changePassword(currentPassword, newPassword);
      Alert.alert('สำเร็จ!', 'เปลี่ยนรหัสผ่านเรียบร้อยแล้ว', [
        {
          text: 'ตกลง',
          onPress: () => navigation.goBack(),
        },
      ]);
    } catch (error) {
      let errorMessage = 'เกิดข้อผิดพลาด กรุณาลองใหม่อีกครั้ง';

      if (error.code === 'auth/wrong-password' || error.code === 'auth/invalid-credential') {
        errorMessage = 'รหัสผ่านปัจจุบันไม่ถูกต้อง';
      } else if (error.code === 'auth/weak-password') {
        errorMessage = 'รหัสผ่านใหม่ไม่ปลอดภัยเพียงพอ';
      } else if (error.code === 'auth/requires-recent-login') {
        errorMessage = 'กรุณาออกจากระบบและเข้าสู่ระบบใหม่ก่อนเปลี่ยนรหัสผ่าน';
      }

      Alert.alert('ไม่สามารถเปลี่ยนรหัสผ่านได้', errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={[styles.container, { backgroundColor: colors.background }]}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >

      {/* Floating Back Button */}
      <Animated.View
        style={[
          styles.floatingBackButton,
          {
            top: insets.top + 20,
            opacity: fadeAnim,
          },
        ]}
      >
        <TouchableOpacity
          style={[styles.backButton, { borderColor: colors.border, backgroundColor: colors.card }]}
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="arrow-back" size={20} color={colors.text} />
        </TouchableOpacity>
      </Animated.View>

      <ScrollView
        contentContainerStyle={[styles.scrollContent, { paddingTop: insets.top }]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* Corner marks */}
        <View style={[styles.cornerTopLeft, { borderColor: colors.border }]} />
        <View style={[styles.cornerBottomRight, { borderColor: colors.border }]} />

        {/* Header */}
        <Animated.View
          style={[
            styles.header,
            {
              opacity: fadeAnim,
              transform: [{ translateY: slideAnim }],
            },
          ]}
        >
          <View style={styles.headerTextContainer}>
            <Text style={[styles.headerTitle, { color: colors.text }]}>เปลี่ยนรหัสผ่าน</Text>
            <View style={styles.divider}>
              <View style={[styles.dot, { backgroundColor: colors.primary }]} />
              <View style={[styles.dot, styles.dotMiddle, { backgroundColor: colors.primary }]} />
              <View style={[styles.dot, { backgroundColor: colors.primary }]} />
            </View>
            <Text style={[styles.headerSubtitle, { color: colors.textSecondary }]}>
              SECURITY SETTINGS
            </Text>
          </View>
        </Animated.View>

        {/* Lock Icon with Concentric Circles */}
        <Animated.View
          style={[
            styles.iconSection,
            {
              opacity: fadeAnim,
            },
          ]}
        >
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
                { borderColor: colors.border, transform: [{ scale: circleScale2 }] },
              ]}
            />
            <Animated.View
              style={[
                styles.circle,
                styles.circle3,
                {
                  borderColor: colors.border,
                  backgroundColor: `${colors.primary}08`,
                  transform: [{ scale: circleScale3 }],
                },
              ]}
            />
            <View style={[styles.iconCircle, { backgroundColor: colors.primary }]}>
              <Ionicons name="lock-closed" size={28} color={colors.innerText} />
            </View>
          </View>
        </Animated.View>

        {/* Form Content */}
        <Animated.View
          style={[
            styles.formContainer,
            {
              opacity: fadeAnim,
              transform: [{ translateY: slideAnim }],
            },
          ]}
        >
          <Text style={[styles.description, { color: colors.textSecondary }]}>
            กรุณากรอกรหัสผ่านปัจจุบันและรหัสผ่านใหม่ของคุณ
          </Text>

          {/* Current Password Input */}
          <View style={styles.inputWrapper}>
            <Text style={[styles.inputLabel, { color: colors.textSecondary }]}>รหัสผ่านปัจจุบัน</Text>
            <View style={[styles.inputContainer, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <Ionicons name="lock-closed-outline" size={18} color={colors.primary} style={styles.inputIcon} />
              <TextInput
                style={[styles.input, { color: colors.text }]}
                placeholder="••••••••"
                placeholderTextColor={colors.placeholder}
                value={currentPassword}
                onChangeText={setCurrentPassword}
                secureTextEntry={!showCurrentPassword}
                autoCapitalize="none"
              />
              <TouchableOpacity
                onPress={() => setShowCurrentPassword(!showCurrentPassword)}
                style={styles.eyeButton}
              >
                <Ionicons
                  name={showCurrentPassword ? 'eye-outline' : 'eye-off-outline'}
                  size={18}
                  color={colors.textSecondary}
                />
              </TouchableOpacity>
            </View>
          </View>

          {/* Divider Line */}
          <View style={[styles.sectionDivider, { backgroundColor: colors.border }]} />

          {/* New Password Input */}
          <View style={styles.inputWrapper}>
            <Text style={[styles.inputLabel, { color: colors.textSecondary }]}>รหัสผ่านใหม่</Text>
            <View style={[styles.inputContainer, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <Ionicons name="lock-open-outline" size={18} color={colors.primary} style={styles.inputIcon} />
              <TextInput
                style={[styles.input, { color: colors.text }]}
                placeholder="อย่างน้อย 6 ตัวอักษร"
                placeholderTextColor={colors.placeholder}
                value={newPassword}
                onChangeText={setNewPassword}
                secureTextEntry={!showNewPassword}
                autoCapitalize="none"
              />
              <TouchableOpacity onPress={() => setShowNewPassword(!showNewPassword)} style={styles.eyeButton}>
                <Ionicons
                  name={showNewPassword ? 'eye-outline' : 'eye-off-outline'}
                  size={18}
                  color={colors.textSecondary}
                />
              </TouchableOpacity>
            </View>
          </View>

          {/* Confirm Password Input */}
          <View style={styles.inputWrapper}>
            <Text style={[styles.inputLabel, { color: colors.textSecondary }]}>ยืนยันรหัสผ่านใหม่</Text>
            <View style={[styles.inputContainer, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <Ionicons name="checkmark-circle-outline" size={18} color={colors.primary} style={styles.inputIcon} />
              <TextInput
                style={[styles.input, { color: colors.text }]}
                placeholder="กรอกรหัสผ่านอีกครั้ง"
                placeholderTextColor={colors.placeholder}
                value={confirmPassword}
                onChangeText={setConfirmPassword}
                secureTextEntry={!showConfirmPassword}
                autoCapitalize="none"
              />
              <TouchableOpacity
                onPress={() => setShowConfirmPassword(!showConfirmPassword)}
                style={styles.eyeButton}
              >
                <Ionicons
                  name={showConfirmPassword ? 'eye-outline' : 'eye-off-outline'}
                  size={18}
                  color={colors.textSecondary}
                />
              </TouchableOpacity>
            </View>
          </View>

          {/* Info Box */}
          <View style={[styles.infoBox, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Ionicons name="information-circle-outline" size={16} color={colors.primary} />
            <Text style={[styles.infoText, { color: colors.textSecondary }]}>
              รหัสผ่านควรมีความยาวอย่างน้อย 6 ตัวอักษร และควรผสมตัวอักษรและตัวเลข
            </Text>
          </View>

          {/* Change Password Button */}
          <TouchableOpacity
            style={[styles.changeButton, { backgroundColor: colors.primary }]}
            onPress={handleChangePassword}
            disabled={loading}
            activeOpacity={0.8}
          >
            {loading ? (
              <ActivityIndicator color={colors.innerText} />
            ) : (
              <>
                <Text style={[styles.changeButtonText, { color: colors.innerText }]}>บันทึกการเปลี่ยนแปลง</Text>
                <Ionicons name="arrow-forward" size={18} color={colors.innerText} />
              </>
            )}
          </TouchableOpacity>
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
    paddingHorizontal: 24,
    paddingBottom: 40,
  },
  // Corner marks
  cornerTopLeft: {
    position: 'absolute',
    top: 60,
    left: 20,
    width: 24,
    height: 24,
    borderTopWidth: 1,
    borderLeftWidth: 1,
  },
  cornerBottomRight: {
    position: 'absolute',
    bottom: 40,
    right: 20,
    width: 24,
    height: 24,
    borderBottomWidth: 1,
    borderRightWidth: 1,
  },
  // Floating Back Button
  floatingBackButton: {
    position: 'absolute',
    left: 24,
    zIndex: 10,
  },
  // Header
  header: {
    alignItems: 'center',
    marginTop: 40,
    marginBottom: 20,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTextContainer: {
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 24,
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
    borderRadius: 1.5,
  },
  dotMiddle: {
    marginHorizontal: 6,
  },
  headerSubtitle: {
    fontSize: 9,
    fontWeight: '400',
    letterSpacing: 3,
    marginTop: 4,
  },
  // Icon Section
  iconSection: {
    alignItems: 'center',
    marginBottom: 20,
  },
  circleContainer: {
    width: 140,
    height: 140,
    justifyContent: 'center',
    alignItems: 'center',
  },
  circle: {
    position: 'absolute',
    borderRadius: 1000,
    borderWidth: 1,
  },
  circle1: {
    width: 140,
    height: 140,
  },
  circle2: {
    width: 100,
    height: 100,
  },
  circle3: {
    width: 70,
    height: 70,
  },
  iconCircle: {
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
  },
  // Form
  formContainer: {
    width: '100%',
  },
  description: {
    fontSize: 13,
    textAlign: 'center',
    marginBottom: 32,
    lineHeight: 20,
    letterSpacing: 0.5,
  },
  inputWrapper: {
    marginBottom: 20,
  },
  inputLabel: {
    fontSize: 11,
    letterSpacing: 2,
    marginBottom: 8,
    fontWeight: '400',
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 14,
    height: 50,
  },
  inputIcon: {
    marginRight: 10,
  },
  input: {
    flex: 1,
    fontSize: 14,
    letterSpacing: 0.5,
  },
  eyeButton: {
    padding: 4,
  },
  sectionDivider: {
    height: 1,
    width: '100%',
    marginVertical: 14,
  },
  infoBox: {
    flexDirection: 'row',
    padding: 14,
    borderRadius: 8,
    borderWidth: 1,
    marginTop: 8,
    marginBottom: 32,
  },
  infoText: {
    flex: 1,
    fontSize: 11,
    lineHeight: 16,
    marginLeft: 10,
    letterSpacing: 0.3,
  },
  changeButton: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 16,
    borderRadius: 8,
    gap: 8,
  },
  changeButtonText: {
    fontSize: 13,
    fontWeight: '400',
    letterSpacing: 2,
  },
});

export default ChangePasswordScreen;