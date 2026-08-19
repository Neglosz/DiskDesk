import { useState } from "react"
import { View, TextInput, TouchableOpacity, FlatList, Text, StyleSheet } from "react-native"
import { Ionicons } from "@expo/vector-icons"
import { useTheme } from "../hooks"

const CookingStepInput = ({ steps, onStepsChange }) => {
  const { colors } = useTheme()
  const [newStep, setNewStep] = useState("")

  const addStep = () => {
    if (newStep.trim()) {
      onStepsChange([...steps, newStep.trim()])
      setNewStep("")
    }
  }

  const removeStep = (index) => {
    const updated = steps.filter((_, i) => i !== index)
    onStepsChange(updated)
  }

  const updateStep = (index, value) => {
    const updated = [...steps]
    updated[index] = value
    onStepsChange(updated)
  }

  const moveStepUp = (index) => {
    if (index === 0) return
    const updated = [...steps]
    ;[updated[index - 1], updated[index]] = [updated[index], updated[index - 1]]
    onStepsChange(updated)
  }

  const moveStepDown = (index) => {
    if (index === steps.length - 1) return
    const updated = [...steps]
    ;[updated[index], updated[index + 1]] = [updated[index + 1], updated[index]]
    onStepsChange(updated)
  }

  const renderStep = ({ item, index }) => (
    <View style={[styles.stepCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
      {/* Corner marks */}
      <View style={[styles.cornerTopLeft, { borderColor: colors.primary }]} />
      <View style={[styles.cornerBottomRight, { borderColor: colors.primary }]} />

      {/* Step number badge */}
      <View style={styles.stepNumberContainer}>
          <View style={[styles.stepNumberInnerCircle, { borderColor: colors.primary }]}>
            <Text style={[styles.stepNumber, { color: colors.primary }]}>{index + 1}</Text>
          </View>
      </View>

      {/* Step content */}
      <View style={styles.stepContent}>
        <TextInput
          value={item}
          onChangeText={(text) => updateStep(index, text)}
          placeholder={`ขั้นตอนที่ ${index + 1}`}
          placeholderTextColor={colors.placeholder}
          multiline
          style={[
            styles.stepInput,
            {
              color: colors.text,
              backgroundColor: colors.inputBackground,
              borderColor: colors.border,
            },
          ]}
        />

        {/* Action buttons */}
        <View style={styles.actionButtons}>
          {/* Reorder buttons */}
          <View style={styles.reorderButtons}>
            <TouchableOpacity
              onPress={() => moveStepUp(index)}
              disabled={index === 0}
              style={[
                styles.reorderButton,
                {
                  backgroundColor: index === 0 ? colors.inputBackground : colors.card,
                  borderColor: colors.border,
                },
              ]}
            >
              <Ionicons name="chevron-up" size={18} color={index === 0 ? colors.textSecondary : colors.primary} />
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => moveStepDown(index)}
              disabled={index === steps.length - 1}
              style={[
                styles.reorderButton,
                {
                  backgroundColor: index === steps.length - 1 ? colors.inputBackground : colors.card,
                  borderColor: colors.border,
                },
              ]}
            >
              <Ionicons
                name="chevron-down"
                size={18}
                color={index === steps.length - 1 ? colors.textSecondary : colors.primary}
              />
            </TouchableOpacity>
          </View>

          {/* Delete button */}
          <TouchableOpacity
            onPress={() => removeStep(index)}
            style={[styles.deleteButton, { backgroundColor: colors.error + "15", borderColor: colors.error + "30" }]}
          >
            <Ionicons name="trash-outline" size={20} color={colors.error} />
          </TouchableOpacity>
        </View>
      </View>

      {/* Decorative dots */}
      <View style={styles.decorativeDots}>
        <View style={[styles.dot, { backgroundColor: colors.primary }]} />
        <View style={[styles.dot, { backgroundColor: colors.primary }]} />
        <View style={[styles.dot, { backgroundColor: colors.primary }]} />
      </View>
    </View>
  )

  return (
    <View>
      <FlatList
        data={steps}
        renderItem={renderStep}
        keyExtractor={(_, index) => index.toString()}
        scrollEnabled={false}
      />

      {/* Add new step form */}
      <View style={[styles.addStepCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <View style={styles.addStepContent}>
          <Text style={[styles.addStepLabel, { color: colors.textSecondary }]}>ขั้นตอนที่ {steps.length + 1}</Text>
          <TextInput
            value={newStep}
            onChangeText={setNewStep}
            placeholder="เพิ่มขั้นตอนการทำอาหาร..."
            placeholderTextColor={colors.placeholder}
            multiline
            style={[
              styles.addStepInput,
              {
                color: colors.text,
                backgroundColor: colors.inputBackground,
                borderColor: colors.border,
              },
            ]}
            onSubmitEditing={addStep}
          />
          <TouchableOpacity onPress={addStep} style={[styles.addButton, { backgroundColor: colors.primary }]}>
            <Ionicons name="checkmark" size={20} color="#FFFFFF" />
            <Text style={styles.addButtonText}>เพิ่มขั้นตอน</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  stepCard: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 16,
    marginBottom: 16,
    position: "relative",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  cornerTopLeft: {
    position: "absolute",
    top: 8,
    left: 8,
    width: 16,
    height: 16,
    borderTopWidth: 1.5,
    borderLeftWidth: 1.5,
  },
  cornerBottomRight: {
    position: "absolute",
    bottom: 8,
    right: 8,
    width: 16,
    height: 16,
    borderBottomWidth: 1.5,
    borderRightWidth: 1.5,
  },
  stepNumberContainer: {
    position: "absolute",
    top: 4,
    right: 4,
    zIndex: 1,
  },
  stepNumberCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 1.5,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#FDFCFB",
  },
  stepNumberInnerCircle: {
    width: 26,
    height: 26,
    borderRadius: 16,
    borderWidth: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  stepNumber: {
    fontSize: 16,
    fontWeight: "600",
    letterSpacing: 0.5,
  },
  stepContent: {
    marginTop: 16,
  },
  stepInput: {
    fontSize: 15,
    lineHeight: 22,
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    minHeight: 80,
    textAlignVertical: "top",
  },
  actionButtons: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 12,
  },
  reorderButtons: {
    flexDirection: "row",
    gap: 8,
  },
  reorderButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  deleteButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 18,
    borderWidth: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  decorativeDots: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 6,
    marginTop: 12,
  },
  dot: {
    width: 3,
    height: 3,
    borderRadius: 1.5,
    opacity: 0.4,
  },
  addStepCard: {
    borderRadius: 12,
    borderWidth: 1,
    borderStyle: "dashed",
    padding: 16,
    position: "relative",
  },
  addIconContainer: {
    position: "absolute",
    top: -16,
    left: "50%",
    marginLeft: -20,
    zIndex: 1,
  },
  addIconCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 1.5,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#FDFCFB",
  },
  addStepContent: {
    marginTop: 16,
  },
  addStepLabel: {
    fontSize: 12,
    letterSpacing: 1,
    textTransform: "uppercase",
    marginBottom: 8,
    textAlign: "center",
  },
  addStepInput: {
    fontSize: 15,
    lineHeight: 22,
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    minHeight: 80,
    textAlignVertical: "top",
    marginBottom: 12,
  },
  addButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 24,
    gap: 8,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  addButtonText: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "600",
    letterSpacing: 0.5,
  },
})

export default CookingStepInput