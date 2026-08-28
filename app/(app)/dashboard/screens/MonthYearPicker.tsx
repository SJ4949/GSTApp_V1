import { Icon } from "@/components/ui/Icon";
import { NeonButton } from "@/components/ui/NeonButton";
import { font, radius, useTheme } from "@/theme";
import React, { useState } from "react";
import { Modal, ScrollView, Text, TouchableOpacity, View } from "react-native";

const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

interface MonthYearPickerProps {
  visible: boolean;
  onClose: () => void;
  onConfirm: (month: number, year: number) => void;
  initialMonth?: number;
  initialYear?: number;
}

export default function MonthYearPicker({
  visible,
  onClose,
  onConfirm,
  initialMonth = new Date().getMonth(),
  initialYear = new Date().getFullYear(),
}: MonthYearPickerProps) {
  const { t } = useTheme();
  const [selectedMonth, setSelectedMonth] = useState(initialMonth);
  const [selectedYear, setSelectedYear] = useState(initialYear);

  const currentYear = new Date().getFullYear();
  const years = Array.from({ length: 10 }, (_, i) => currentYear - 5 + i);

  const handleConfirm = () => {
    onConfirm(selectedMonth, selectedYear);
    onClose();
  };

  const columnLabel = {
    fontSize: 11,
    fontFamily: font.bodyBold,
    color: t.heading,
    marginBottom: 8,
    textTransform: "uppercase" as const,
    letterSpacing: 1.2,
  };

  function OptionRow({
    label,
    selected,
    onPress,
  }: {
    label: string;
    selected: boolean;
    onPress: () => void;
  }) {
    return (
      <TouchableOpacity
        onPress={onPress}
        style={{
          paddingVertical: 12,
          paddingHorizontal: 10,
          backgroundColor: selected ? t.accentDim : "transparent",
          borderLeftWidth: selected ? 3 : 0,
          borderLeftColor: selected ? t.accent : "transparent",
        }}
      >
        <Text
          style={{
            fontSize: 13,
            color: selected ? t.accent : t.text,
            fontFamily: selected ? font.bodyBold : font.bodyMedium,
            fontVariant: ["tabular-nums"],
          }}
        >
          {label}
        </Text>
      </TouchableOpacity>
    );
  }

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <View
        style={{
          flex: 1,
          backgroundColor: "rgba(10,15,29,0.55)",
          justifyContent: "flex-end",
        }}
      >
        {/* Backdrop */}
        <TouchableOpacity style={{ flex: 1 }} activeOpacity={1} onPress={onClose} />

        {/* Picker Container */}
        <View
          style={{
            backgroundColor: t.surface,
            borderTopLeftRadius: 20,
            borderTopRightRadius: 20,
            borderWidth: 1,
            borderColor: t.lineSoft,
            paddingHorizontal: 16,
            paddingTop: 20,
            paddingBottom: 32,
          }}
        >
          {/* Header */}
          <View
            style={{
              flexDirection: "row",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: 20,
            }}
          >
            <Text style={{ fontSize: 17, fontFamily: font.displaySemi, color: t.text }}>
              Select Month & Year
            </Text>
            <TouchableOpacity onPress={onClose}>
              <Icon name="close" size={18} color={t.muted} />
            </TouchableOpacity>
          </View>

          {/* Month & Year Selector */}
          <View style={{ flexDirection: "row", gap: 12, marginBottom: 24 }}>
            {/* Month Picker */}
            <View style={{ flex: 1 }}>
              <Text style={columnLabel}>Month</Text>
              <ScrollView
                style={{
                  backgroundColor: t.glass,
                  borderWidth: 1,
                  borderColor: t.lineSoft,
                  borderRadius: radius.md,
                  height: 200,
                }}
                showsVerticalScrollIndicator={true}
              >
                {MONTHS.map((month, idx) => (
                  <OptionRow
                    key={month}
                    label={month}
                    selected={selectedMonth === idx}
                    onPress={() => setSelectedMonth(idx)}
                  />
                ))}
              </ScrollView>
            </View>

            {/* Year Picker */}
            <View style={{ flex: 1 }}>
              <Text style={columnLabel}>Year</Text>
              <ScrollView
                style={{
                  backgroundColor: t.glass,
                  borderWidth: 1,
                  borderColor: t.lineSoft,
                  borderRadius: radius.md,
                  height: 200,
                }}
                showsVerticalScrollIndicator={true}
              >
                {years.map((year) => (
                  <OptionRow
                    key={year}
                    label={String(year)}
                    selected={selectedYear === year}
                    onPress={() => setSelectedYear(year)}
                  />
                ))}
              </ScrollView>
            </View>
          </View>

          {/* Preview */}
          <View
            style={{
              backgroundColor: t.accentDim,
              borderRadius: radius.md,
              padding: 12,
              marginBottom: 16,
              alignItems: "center",
            }}
          >
            <Text style={{ fontSize: 11, fontFamily: font.bodyMedium, color: t.muted, marginBottom: 4 }}>
              Selected
            </Text>
            <Text style={{ fontSize: 20, fontFamily: font.display, color: t.text }}>
              {MONTHS[selectedMonth]} {selectedYear}
            </Text>
          </View>

          {/* Action Buttons */}
          <View style={{ flexDirection: "row", gap: 8 }}>
            <TouchableOpacity
              onPress={onClose}
              style={{
                flex: 1,
                paddingVertical: 12,
                borderRadius: radius.md,
                borderWidth: 1.5,
                borderColor: t.line,
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Text style={{ fontSize: 13, fontFamily: font.bodySemi, color: t.text }}>
                Cancel
              </Text>
            </TouchableOpacity>
            <NeonButton title="Select" tone="blue" onPress={handleConfirm} style={{ flex: 1 }} />
          </View>
        </View>
      </View>
    </Modal>
  );
}
