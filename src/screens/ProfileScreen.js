import { View, Text, TouchableOpacity, Alert, StyleSheet, ScrollView, Switch, Animated } from "react-native"
import { useSafeAreaInsets } from "react-native-safe-area-context"
import { Ionicons } from "@expo/vector-icons"
import { useAuth } from "../hooks"
import { useTheme } from "../hooks"
import { useState, useEffect, useRef, useCallback } from "react"
import { doc, getDoc } from "firebase/firestore"
import { db } from "../config/firebase"
import EditProfileModal from "../components/EditProfileModal"
import { useNavigation, useFocusEffect } from "@react-navigation/native"

const ProfileScreen = () => {
  const insets = useSafeAreaInsets()
  const navigation = useNavigation()
  const { user, logout, deleteAccount } = useAuth()
  const { isDarkMode, toggleTheme, colors } = useTheme()
  const [modalVisible, setModalVisible] = useState(false)
  const [displayName, setDisplayName] = useState(user?.displayName || "ผู้ใช้งาน")

  // Animation refs
  const fadeAnim = useRef(new Animated.Value(0)).current
  const scaleAnim = useRef(new Animated.Value(0.95)).current
  const cornerAnim = useRef(new Animated.Value(0)).current

  useEffect(() => {
    loadUserProfile()
  }, [user])

  // Run animations on focus
  useFocusEffect(
    useCallback(() => {
      // Reset animations
      fadeAnim.setValue(0)
      scaleAnim.setValue(0.95)
      cornerAnim.setValue(0)

      // Run animations
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 800,
          useNativeDriver: true,
        }),
        Animated.spring(scaleAnim, {
          toValue: 1,
          tension: 50,
          friction: 7,
          useNativeDriver: true,
        }),
        Animated.spring(cornerAnim, {
          toValue: 1,
          tension: 20,
          friction: 7,
          delay: 200,
          useNativeDriver: true,
        }),
      ]).start()
    }, [])
  )

  const loadUserProfile = async () => {
    if (!user) return

    try {
      const userDoc = await getDoc(doc(db, "users", user.uid))
      if (userDoc.exists()) {
        const data = userDoc.data()
        setDisplayName(data.displayName || user.displayName || "ผู้ใช้งาน")
      } else {
        setDisplayName(user.displayName || "ผู้ใช้งาน")
      }
    } catch (error) {
      console.error("Error loading profile:", error)
    }
  }

  const handleProfileUpdate = (newData) => {
    setDisplayName(newData.displayName)
  }

  const handleLogout = () => {
    Alert.alert("ออกจากระบบ", "คุณต้องการออกจากระบบใช่หรือไม่?", [
      {
        text: "ยกเลิก",
        style: "cancel",
      },
      {
        text: "ออกจากระบบ",
        onPress: async () => {
          try {
            await logout()
          } catch (error) {
            Alert.alert("ข้อผิดพลาด", "ไม่สามารถออกจากระบบได้")
          }
        },
      },
    ])
  }

  const handleDeleteAccount = () => {
    // Alert ครั้งที่ 1 - เตือนว่านี่คือการลบบัญชีถาวร ไม่ใช่การออกจากระบบ
    Alert.alert(
      "⚠️ ลบบัญชีถาวร",
      "คุณกำลังจะลบบัญชีของคุณอย่างถาวร\n\n⚠️ หมายเหตุ: นี่ไม่ใช่การออกจากระบบ\n\nการลบบัญชีจะทำให้:\n• ข้อมูลส่วนตัวทั้งหมดถูกลบ\n• สูตรอาหารที่สร้างทั้งหมดถูกลบ\n• คอลเลคชันและรายการโปรดหายไป\n• ไม่สามารถกู้คืนข้อมูลได้อีก\n\nคุณแน่ใจหรือไม่ว่าต้องการดำเนินการต่อ?",
      [
        {
          text: "ยกเลิก",
          style: "cancel",
        },
        {
          text: "ดำเนินการต่อ",
          style: "destructive",
          onPress: () => {
            // Alert ครั้งที่ 2 - ยืนยันอีกครั้งเพื่อความแน่ใจ
            Alert.alert(
              "🚨 ยืนยันการลบบัญชี",
              "นี่คือการยืนยันครั้งสุดท้าย!\n\nบัญชีของคุณจะถูกลบอย่างถาวรและไม่สามารถกู้คืนได้\n\nคุณต้องการลบบัญชีจริงๆ หรือไม่?",
              [
                {
                  text: "ยกเลิก",
                  style: "cancel",
                },
                {
                  text: "ยืนยันลบบัญชี",
                  style: "destructive",
                  onPress: async () => {
                    try {
                      await deleteAccount()
                      Alert.alert("สำเร็จ", "ลบบัญชีเรียบร้อยแล้ว")
                    } catch (error) {
                      let errorMessage = "ไม่สามารถลบบัญชีได้"

                      // จัดการ error message ต่างๆ
                      if (error.message?.includes("requires-recent-login")) {
                        errorMessage = "กรุณาออกจากระบบและเข้าสู่ระบบใหม่ก่อนลบบัญชี"
                      }

                      Alert.alert("ข้อผิดพลาด", errorMessage)
                    }
                  },
                },
              ],
              { cancelable: false }
            )
          },
        },
      ],
      { cancelable: false }
    )
  }

  const MenuItem = ({ icon, title, onPress, danger = false, showSwitch = false, switchValue = false }) => (
    <TouchableOpacity style={styles.menuItem} onPress={onPress} activeOpacity={0.7}>
      <View style={styles.menuLeft}>
        <Ionicons name={icon} size={20} color={danger ? colors.error : colors.primary} />
        <Text style={[styles.menuTitle, { color: danger ? colors.error : colors.text }]}>{title}</Text>
      </View>
      {showSwitch ? (
        <Switch
          value={switchValue}
          onValueChange={onPress}
          trackColor={{ false: colors.border, true: colors.primary + "40" }}
          thumbColor={switchValue ? colors.primary : colors.textSecondary}
        />
      ) : (
        <Ionicons name="chevron-forward" size={18} color={colors.textSecondary} />
      )}
    </TouchableOpacity>
  )

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Animated.View
        style={[
          styles.cornerTopLeft,
          {
            borderColor: colors.border,
            opacity: cornerAnim,
            transform: [{ scale: cornerAnim }],
          }
        ]}
      />
      <Animated.View
        style={[
          styles.cornerTopRight,
          {
            borderColor: colors.border,
            opacity: cornerAnim,
            transform: [{ scale: cornerAnim }],
          }
        ]}
      />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[styles.scrollContent, { paddingTop: insets.top + 60 }]}
      >
        <Animated.View
          style={[
            styles.header,
            {
              opacity: fadeAnim,
              transform: [{ scale: scaleAnim }],
            }
          ]}
        >
          {/* Concentric circles */}
          <View style={styles.circleContainer}>
            <View style={[styles.circle, styles.circle1, { borderColor: colors.border }]} />
            <View style={[styles.circle, styles.circle2, { borderColor: colors.primary + "40" }]} />
            <View
              style={[
                styles.circle,
                styles.circle3,
                { borderColor: colors.primary + "60", backgroundColor: colors.primary + "05" },
              ]}
            />

            {/* Center icon */}
            <View style={[styles.iconCircle, { backgroundColor: colors.card }]}>
              <Ionicons name="person" size={40} color={colors.primary} />
            </View>
          </View>

          {/* User info with elegant typography */}
          <View style={styles.userInfo}>
            <Text style={[styles.userName, { color: colors.text }]}>{displayName}</Text>
            <View style={styles.divider}>
              <View style={[styles.dot, { backgroundColor: colors.primary }]} />
              <View style={[styles.dot, styles.dotMiddle, { backgroundColor: colors.primary }]} />
              <View style={[styles.dot, { backgroundColor: colors.primary }]} />
            </View>
            <Text style={[styles.userEmail, { color: colors.textSecondary }]}>{user?.email || "ไม่พบข้อมูล"}</Text>
          </View>

          {/* Edit button */}
          <TouchableOpacity
            onPress={() => setModalVisible(true)}
            style={[styles.editButton, { borderColor: colors.border }]}
          >
            <Ionicons name="create-outline" size={16} color={colors.primary} />
            <Text style={[styles.editButtonText, { color: colors.primary }]}>แก้ไขโปรไฟล์</Text>
          </TouchableOpacity>
        </Animated.View>

        <Animated.View style={[styles.content, { opacity: fadeAnim }]}>
          {/* Recipe Management */}
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>จัดการสูตร</Text>
            <View style={[styles.menuGroup, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <MenuItem icon="restaurant-outline" title="สูตรของฉัน" onPress={() => navigation.navigate("MyRecipes")} />
              <MenuItem
                icon="time-outline"
                title="ประวัติการทำอาหาร"
                onPress={() => navigation.navigate("CookingHistory")}
              />
              <MenuItem icon="cart-outline" title="รายการซื้อของ" onPress={() => navigation.navigate("ShoppingList")} />
              <MenuItem icon="folder-outline" title="คอลเลคชัน" onPress={() => navigation.navigate("Collections")} />
            </View>
          </View>

          {/* Account Settings */}
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>บัญชีของฉัน</Text>
            <View style={[styles.menuGroup, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <MenuItem icon="heart-outline" title="รายการโปรด" onPress={() => navigation.navigate("Favorite")} />
              <MenuItem icon="key-outline" title="เปลี่ยนรหัสผ่าน" onPress={() => navigation.navigate("ChangePassword")} />
              <MenuItem
                icon={isDarkMode ? "moon" : "moon-outline"}
                title="โหมดมืด"
                onPress={toggleTheme}
                showSwitch={true}
                switchValue={isDarkMode}
              />
            </View>
          </View>

          {/* Danger Zone */}
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>การจัดการ</Text>
            <View style={[styles.menuGroup, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <MenuItem icon="log-out-outline" title="ลงชื่อออก" onPress={handleLogout} />
              <MenuItem icon="trash-outline" title="ลบบัญชี" danger={true} onPress={handleDeleteAccount} />
            </View>
          </View>

          {/* Footer */}
          <View style={styles.footer}>
            <View style={styles.footerDivider}>
              <View style={[styles.footerLine, { backgroundColor: colors.border }]} />
              <Ionicons name="restaurant-outline" size={20} color={colors.textSecondary} />
              <View style={[styles.footerLine, { backgroundColor: colors.border }]} />
            </View>
            <Text style={[styles.footerText, { color: colors.textSecondary }]}>DISH DECK</Text>
            <Text style={[styles.footerVersion, { color: colors.textSecondary }]}>Version 1.0.0</Text>
          </View>
        </Animated.View>
      </ScrollView>

      {/* Bottom corner decorations */}
      <Animated.View
        style={[
          styles.cornerBottomLeft,
          {
            borderColor: colors.border,
            opacity: cornerAnim,
            transform: [{ scale: cornerAnim }],
          }
        ]}
      />
      <Animated.View
        style={[
          styles.cornerBottomRight,
          {
            borderColor: colors.border,
            opacity: cornerAnim,
            transform: [{ scale: cornerAnim }],
          }
        ]}
      />

      {/* Edit Profile Modal */}
      <EditProfileModal
        visible={modalVisible}
        onClose={() => setModalVisible(false)}
        currentName={displayName}
        onUpdate={handleProfileUpdate}
      />
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 100,
  },
  // Corner decorations
  cornerTopLeft: {
    position: "absolute",
    top: 40,
    left: 20,
    width: 24,
    height: 24,
    borderTopWidth: 1,
    borderLeftWidth: 1,
    zIndex: 10,
  },
  cornerTopRight: {
    position: "absolute",
    top: 40,
    right: 20,
    width: 24,
    height: 24,
    borderTopWidth: 1,
    borderRightWidth: 1,
    zIndex: 10,
  },
  cornerBottomLeft: {
    position: "absolute",
    bottom: 40,
    left: 20,
    width: 24,
    height: 24,
    borderBottomWidth: 1,
    borderLeftWidth: 1,
  },
  cornerBottomRight: {
    position: "absolute",
    bottom: 40,
    right: 20,
    width: 24,
    height: 24,
    borderBottomWidth: 1,
    borderRightWidth: 1,
  },
  // Header
  header: {
    alignItems: "center",
    paddingHorizontal: 30,
    marginBottom: 50,
  },
  circleContainer: {
    width: 160,
    height: 160,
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
    width: 160,
    height: 160,
  },
  circle2: {
    width: 120,
    height: 120,
  },
  circle3: {
    width: 80,
    height: 80,
  },
  iconCircle: {
    width: 70,
    height: 70,
    borderRadius: 35,
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  userInfo: {
    alignItems: "center",
    marginBottom: 20,
  },
  userName: {
    fontSize: 24,
    fontWeight: "300",
    letterSpacing: 2,
    marginBottom: 12,
  },
  divider: {
    flexDirection: "row",
    alignItems: "center",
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
  userEmail: {
    fontSize: 12,
    letterSpacing: 1,
    marginTop: 4,
  },
  editButton: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderWidth: 1,
    borderRadius: 20,
    gap: 6,
  },
  editButtonText: {
    fontSize: 13,
    letterSpacing: 0.5,
    fontWeight: "400",
  },
  // Content
  content: {
    paddingHorizontal: 30,
  },
  section: {
    marginBottom: 35,
  },
  sectionTitle: {
    fontSize: 10,
    fontWeight: "500",
    letterSpacing: 2,
    textTransform: "uppercase",
    marginBottom: 12,
    marginLeft: 2,
  },
  menuGroup: {
    borderWidth: 1,
    borderRadius: 2,
    overflow: "hidden",
  },
  menuItem: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 18,
    paddingHorizontal: 20,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(139, 115, 85, 0.08)",
  },
  menuLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    flex: 1,
  },
  menuTitle: {
    fontSize: 15,
    fontWeight: "400",
    letterSpacing: 0.3,
  },
  // Footer
  footer: {
    alignItems: "center",
    paddingVertical: 40,
    marginTop: 20,
  },
  footerDivider: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginBottom: 16,
  },
  footerLine: {
    width: 30,
    height: 1,
  },
  footerText: {
    fontSize: 11,
    fontWeight: "400",
    letterSpacing: 3,
    marginBottom: 6,
  },
  footerVersion: {
    fontSize: 10,
    letterSpacing: 1,
  },
})

export default ProfileScreen