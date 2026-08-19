import { useState } from "react"
import { View, TextInput, TouchableOpacity, FlatList, Text, StyleSheet } from "react-native"
import { Ionicons } from "@expo/vector-icons"
import { useTheme } from "../hooks"

const IngredientInput = ({ ingredients, onIngredientsChange }) => {
  const { colors } = useTheme()
  const [newIngredient, setNewIngredient] = useState({ name: "", quantity: "", unit: "" })

  const addIngredient = () => {
    if (newIngredient.name.trim()) {
      onIngredientsChange([...ingredients, newIngredient])
      setNewIngredient({ name: "", quantity: "", unit: "" })
    }
  }

  const removeIngredient = (index) => {
    const updated = ingredients.filter((_, i) => i !== index)
    onIngredientsChange(updated)
  }

  const updateIngredient = (index, field, value) => {
    const updated = [...ingredients]
    updated[index][field] = value
    onIngredientsChange(updated)
  }

  const renderIngredient = ({ item, index }) => (
    <View
      style={[
        styles.ingredientCard,
        {
          backgroundColor: colors.card,
          borderColor: colors.border,
          shadowColor: colors.shadow,
        },
      ]}
    >
      {/* Corner marks */}
      <View style={[styles.cornerTopLeft, { borderColor: colors.primary }]} />
      <View style={[styles.cornerBottomRight, { borderColor: colors.primary }]} />

      {/* Ingredient number badge */}
      <View style={[styles.numberBadge, { backgroundColor: colors.primary }]}>
        <Text style={styles.numberText}>{index + 1}</Text>
      </View>

      <View style={styles.ingredientContent}>
        {/* Name input */}
        <View style={styles.inputGroup}>
          <Text style={[styles.label, { color: colors.textSecondary }]}>วัตถุดิบ</Text>
          <TextInput
            value={item.name}
            onChangeText={(text) => updateIngredient(index, "name", text)}
            placeholder="ชื่อวัตถุดิบ"
            placeholderTextColor={colors.placeholder}
            style={[
              styles.input,
              styles.nameInput,
              {
                color: colors.text,
                backgroundColor: colors.inputBackground,
                borderColor: colors.border,
              },
            ]}
          />
        </View>

        {/* Quantity and Unit row */}
        <View style={styles.quantityRow}>
          <View style={[styles.inputGroup, { flex: 1 }]}>
            <Text style={[styles.label, { color: colors.textSecondary }]}>จำนวน</Text>
            <TextInput
              value={item.quantity}
              onChangeText={(text) => updateIngredient(index, "quantity", text)}
              placeholder="0"
              placeholderTextColor={colors.placeholder}
              style={[
                styles.input,
                styles.quantityInput,
                {
                  color: colors.text,
                  backgroundColor: colors.inputBackground,
                  borderColor: colors.border,
                },
              ]}
              keyboardType="numeric"
            />
          </View>

          <View style={[styles.inputGroup, { flex: 1 }]}>
            <Text style={[styles.label, { color: colors.textSecondary }]}>หน่วย</Text>
            <TextInput
              value={item.unit}
              onChangeText={(text) => updateIngredient(index, "unit", text)}
              placeholder="กรัม"
              placeholderTextColor={colors.placeholder}
              style={[
                styles.input,
                styles.unitInput,
                {
                  color: colors.text,
                  backgroundColor: colors.inputBackground,
                  borderColor: colors.border,
                },
              ]}
            />
          </View>

          {/* Delete button */}
          <TouchableOpacity
            onPress={() => removeIngredient(index)}
            style={[styles.deleteButton, { backgroundColor: colors.error + "15" }]}
          >
            <Ionicons name="trash-outline" size={20} color={colors.error} />
          </TouchableOpacity>
        </View>
      </View>

      {/* Decorative dots */}
      <View style={styles.dotsContainer}>
        <View style={[styles.dot, { backgroundColor: colors.primary }]} />
        <View style={[styles.dot, { backgroundColor: colors.primary }]} />
        <View style={[styles.dot, { backgroundColor: colors.primary }]} />
      </View>
    </View>
  )

  return (
    <View>
      {/* Existing ingredients list */}
      {ingredients.length > 0 && (
        <FlatList
          data={ingredients}
          renderItem={renderIngredient}
          keyExtractor={(_, index) => index.toString()}
          scrollEnabled={false}
          ItemSeparatorComponent={() => <View style={{ height: 16 }} />}
        />
      )}

      {/* Add new ingredient form */}
      <View
        style={[
          styles.addCard,
          {
            backgroundColor: colors.card,
            borderColor: colors.primary,
            shadowColor: colors.shadow,
            marginTop: ingredients.length > 0 ? 16 : 0,
          },
        ]}
      >
        {/* Header with icon */}
        <View style={styles.addHeader}>
          <Text style={[styles.addTitle, { color: colors.text }]}>เพิ่มวัตถุดิบใหม่</Text>
        </View>

        {/* Divider */}
        <View style={[styles.divider, { backgroundColor: colors.border }]} />

        {/* Input fields */}
        <View style={styles.addContent}>
          <View style={styles.inputGroup}>
            <Text style={[styles.label, { color: colors.textSecondary }]}>วัตถุดิบ</Text>
            <TextInput
              value={newIngredient.name}
              onChangeText={(text) => setNewIngredient({ ...newIngredient, name: text })}
              placeholder="ชื่อวัตถุดิบ"
              placeholderTextColor={colors.placeholder}
              style={[
                styles.input,
                styles.nameInput,
                {
                  color: colors.text,
                  backgroundColor: colors.inputBackground,
                  borderColor: colors.border,
                },
              ]}
              onSubmitEditing={addIngredient}
            />
          </View>

          <View style={styles.quantityRow}>
            <View style={[styles.inputGroup, { flex: 1 }]}>
              <Text style={[styles.label, { color: colors.textSecondary }]}>จำนวน</Text>
              <TextInput
                value={newIngredient.quantity}
                onChangeText={(text) => setNewIngredient({ ...newIngredient, quantity: text })}
                placeholder="0"
                placeholderTextColor={colors.placeholder}
                style={[
                  styles.input,
                  styles.quantityInput,
                  {
                    color: colors.text,
                    backgroundColor: colors.inputBackground,
                    borderColor: colors.border,
                  },
                ]}
                keyboardType="numeric"
              />
            </View>

            <View style={[styles.inputGroup, { flex: 1 }]}>
              <Text style={[styles.label, { color: colors.textSecondary }]}>หน่วย</Text>
              <TextInput
                value={newIngredient.unit}
                onChangeText={(text) => setNewIngredient({ ...newIngredient, unit: text })}
                placeholder="กรัม"
                placeholderTextColor={colors.placeholder}
                style={[
                  styles.input,
                  styles.unitInput,
                  {
                    color: colors.text,
                    backgroundColor: colors.inputBackground,
                    borderColor: colors.border,
                  },
                ]}
              />
            </View>

            {/* Add button */}
            <TouchableOpacity onPress={addIngredient} style={[styles.addButton, { backgroundColor: colors.primary }]}>
              <Ionicons name="add" size={24} color="#FFFFFF" />
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  ingredientCard: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 16,
    position: "relative",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  cornerTopLeft: {
    position: "absolute",
    top: 8,
    left: 8,
    width: 12,
    height: 12,
    borderTopWidth: 1.5,
    borderLeftWidth: 1.5,
  },
  cornerBottomRight: {
    position: "absolute",
    bottom: 8,
    right: 8,
    width: 12,
    height: 12,
    borderBottomWidth: 1.5,
    borderRightWidth: 1.5,
  },
  numberBadge: {
    position: "absolute",
    top: 4,
    right: 4,
    width: 28,
    height: 28,
    borderRadius: 14,
    justifyContent: "center",
    alignItems: "center",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 3,
    elevation: 3,
  },
  numberText: {
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "600",
    letterSpacing: 0.5,
  },
  ingredientContent: {
    gap: 12,
  },
  inputGroup: {
    gap: 6,
  },
  label: {
    fontSize: 11,
    fontWeight: "500",
    letterSpacing: 1.5,
    textTransform: "uppercase",
  },
  input: {
    fontSize: 15,
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    letterSpacing: 0.3,
  },
  nameInput: {
    // Full width
  },
  quantityRow: {
    flexDirection: "row",
    gap: 10,
    alignItems: "flex-end",
  },
  quantityInput: {
    textAlign: "center",
  },
  unitInput: {
    // Same as quantity
  },
  deleteButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 2,
  },
  dotsContainer: {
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
  addCard: {
    borderRadius: 12,
    borderWidth: 1.5,
    borderStyle: "dashed",
    padding: 16,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
  addHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginBottom: 12,
  },
  addIconCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
  },
  addTitle: {
    fontSize: 16,
    fontWeight: "500",
    letterSpacing: 0.5,
  },
  divider: {
    height: 1,
    marginBottom: 16,
    opacity: 0.3,
  },
  addContent: {
    gap: 12,
  },
  addButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 2,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 3,
    elevation: 3,
  },
})

export default IngredientInput