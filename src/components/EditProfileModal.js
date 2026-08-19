import { useState } from "react"
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Modal,
  StyleSheet,
  Alert,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from "react-native"
import { Ionicons } from "@expo/vector-icons"
import { doc, setDoc } from "firebase/firestore"
import { updateProfile } from "firebase/auth"
import { db, auth } from "../config/firebase"
import { useTheme } from "../hooks"

const EditProfileModal = ({ visible, onClose, currentName, onUpdate }) => {
  const [name, setName] = useState(currentName || "")
  const [saving, setSaving] = useState(false)
  const { colors } = useTheme()

  const handleSave = async () => {
    if (!name.trim()) {
      Alert.alert("แจ้งเตือน", "กรุณากรอกชื่อผู้ใช้")
      return
    }

    setSaving(true)
    try {
      // อัพเดท Firebase Auth Profile
      await updateProfile(auth.currentUser, {
        displayName: name,
      })

      // บันทึกลง Firestore
      await setDoc(
        doc(db, "users", auth.currentUser.uid),
        {
          displayName: name,
          email: auth.currentUser.email,
          updatedAt: new Date().toISOString(),
        },
        { merge: true },
      )

      Alert.alert("สำเร็จ", "อัพเดทชื่อผู้ใช้เรียบร้อยแล้ว")
      onUpdate({ displayName: name })
      onClose()
    } catch (error) {
      console.error("Error updating profile:", error)
      Alert.alert("ข้อผิดพลาด", "ไม่สามารถอัพเดทชื่อได้")
    } finally {
      setSaving(false)
    }
  }

  return (
    <Modal visible={visible} animationType="slide" transparent={true} onRequestClose={onClose}>
      <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"} style={styles.modalOverlay}>
        <TouchableOpacity style={styles.modalOverlay} activeOpacity={1} onPress={onClose}>
          <TouchableOpacity
            activeOpacity={1}
            onPress={(e) => e.stopPropagation()}
            style={[styles.modalContent, { backgroundColor: colors.background }]}
          >

            {/* Corner marks */}
            <View style={[styles.cornerTopLeft, { borderColor: colors.border }]} />
            <View style={[styles.cornerTopRight, { borderColor: colors.border }]} />

            {/* Header */}
            <View style={styles.modalHeader}>
              <View style={styles.headerContent}>
                <View style={styles.titleContainer}>
                  <View style={[styles.decorativeDot, { backgroundColor: colors.primary }]} />
                  <Text style={[styles.modalTitle, { color: colors.text }]}>แก้ไขโปรไฟล์</Text>
                  <View style={[styles.decorativeDot, { backgroundColor: colors.primary }]} />
                </View>
                <View style={[styles.dividerLine, { backgroundColor: colors.border }]} />
              </View>
              <TouchableOpacity onPress={onClose} style={[styles.closeButton, { backgroundColor: colors.card }]}>
                <Ionicons name="close" size={22} color={colors.text} />
              </TouchableOpacity>
            </View>

            {/* Icon section with decorative circles */}
            <View style={styles.iconSection}>
              <View style={styles.circleContainer}>
                <View style={[styles.outerCircle, { borderColor: colors.border }]} />
                <View style={[styles.middleCircle, { borderColor: colors.border }]} />
                <View style={[styles.innerCircle, { backgroundColor: colors.inputBackground }]}>
                  <Ionicons name="person" size={48} color={colors.primary} />
                </View>
              </View>
            </View>

            {/* Input section */}
            <View style={styles.inputSection}>
              <View style={styles.labelContainer}>
                <View style={[styles.labelDot, { backgroundColor: colors.primary }]} />
                <Text style={[styles.label, { color: colors.text }]}>ชื่อผู้ใช้</Text>
              </View>
              <View
                style={[
                  styles.inputWrapper,
                  {
                    backgroundColor: colors.inputBackground,
                    borderColor: colors.border,
                  },
                ]}
              >
                <Ionicons name="person-outline" size={20} color={colors.textSecondary} style={styles.inputIcon} />
                <TextInput
                  style={[styles.input, { color: colors.text }]}
                  value={name}
                  onChangeText={setName}
                  placeholder="กรอกชื่อผู้ใช้"
                  placeholderTextColor={colors.placeholder}
                />
              </View>
            </View>

            {/* Decorative divider */}
            <View style={styles.decorativeDivider}>
              <View style={[styles.dividerDot, { backgroundColor: colors.border }]} />
              <View style={[styles.dividerDot, { backgroundColor: colors.border }]} />
              <View style={[styles.dividerDot, { backgroundColor: colors.border }]} />
            </View>

            {/* Save button */}
            <TouchableOpacity
              style={[styles.saveButton, { backgroundColor: colors.primary }, saving && styles.saveButtonDisabled]}
              onPress={handleSave}
              disabled={saving}
            >
              {saving ? (
                <ActivityIndicator color={colors.innerText} />
              ) : (
                <>
                  <Ionicons name="checkmark-circle-outline" size={20} color={colors.innerText} />
                  <Text style={[styles.saveButtonText, { color: colors.innerText }]}>บันทึกการแก้ไข</Text>
                </>
              )}
            </TouchableOpacity>

            {/* Bottom decorative elements */}
            <View style={styles.bottomDecoration}>
              <View style={[styles.decorativeDot, { backgroundColor: colors.border }]} />
              <View style={[styles.decorativeDot, { backgroundColor: colors.border }]} />
              <View style={[styles.decorativeDot, { backgroundColor: colors.border }]} />
            </View>
          </TouchableOpacity>
        </TouchableOpacity>
      </KeyboardAvoidingView>
    </Modal>
  )
}

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.6)",
    justifyContent: "flex-end",
  },
  modalContent: {
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    padding: 28,
    paddingBottom: 40,
    position: "relative",
  },
  topBorder: {
    position: "absolute",
    top: 0,
    left: "40%",
    right: "40%",
    height: 4,
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
  },
  // Corner marks
  cornerTopLeft: {
    position: "absolute",
    top: 20,
    left: 20,
    width: 20,
    height: 20,
    borderTopWidth: 1.5,
    borderLeftWidth: 1.5,
  },
  cornerTopRight: {
    position: "absolute",
    top: 20,
    right: 20,
    width: 20,
    height: 20,
    borderTopWidth: 1.5,
    borderRightWidth: 1.5,
  },
  // Header
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 32,
    marginTop: 8,
  },
  headerContent: {
    flex: 1,
    marginRight: 12,
  },
  titleContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
  },
  modalTitle: {
    fontSize: 22,
    fontWeight: "300",
    letterSpacing: 3,
    marginHorizontal: 12,
  },
  decorativeDot: {
    width: 4,
    height: 4,
    borderRadius: 2,
  },
  dividerLine: {
    height: 1,
    width: "100%",
  },
  closeButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  // Icon section
  iconSection: {
    alignItems: "center",
    marginBottom: 36,
  },
  circleContainer: {
    width: 120,
    height: 120,
    justifyContent: "center",
    alignItems: "center",
  },
  outerCircle: {
    position: "absolute",
    width: 120,
    height: 120,
    borderRadius: 60,
    borderWidth: 1,
  },
  middleCircle: {
    position: "absolute",
    width: 96,
    height: 96,
    borderRadius: 48,
    borderWidth: 1,
  },
  innerCircle: {
    width: 72,
    height: 72,
    borderRadius: 36,
    justifyContent: "center",
    alignItems: "center",
  },
  // Input section
  inputSection: {
    marginBottom: 28,
  },
  labelContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
  },
  labelDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginRight: 8,
  },
  label: {
    fontSize: 14,
    fontWeight: "400",
    letterSpacing: 1.5,
  },
  inputWrapper: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 16,
    borderWidth: 1,
    paddingHorizontal: 16,
    paddingVertical: 4,
  },
  inputIcon: {
    marginRight: 12,
  },
  input: {
    flex: 1,
    fontSize: 16,
    paddingVertical: 14,
    letterSpacing: 0.5,
  },
  // Decorative divider
  decorativeDivider: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 28,
    gap: 8,
  },
  dividerDot: {
    width: 4,
    height: 4,
    borderRadius: 2,
  },
  // Save button
  saveButton: {
    borderRadius: 16,
    paddingVertical: 16,
    paddingHorizontal: 24,
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 5,
    gap: 8,
  },
  saveButtonDisabled: {
    opacity: 0.6,
  },
  saveButtonText: {
    fontSize: 16,
    fontWeight: "500",
    letterSpacing: 1.5,
  },
  // Bottom decoration
  bottomDecoration: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginTop: 24,
    gap: 6,
  },
})

export default EditProfileModal