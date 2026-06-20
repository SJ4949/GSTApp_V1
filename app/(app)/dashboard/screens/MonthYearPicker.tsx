import React, { useState } from "react";
import {
    Modal,
    ScrollView,
    Text,
    TouchableOpacity,
    View
} from "react-native";
import { C } from "../tokens";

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
  const [selectedMonth, setSelectedMonth] = useState(initialMonth);
  const [selectedYear, setSelectedYear] = useState(initialYear);

  const currentYear = new Date().getFullYear();
  const years = Array.from({ length: 10 }, (_, i) => currentYear - 5 + i);

  const handleConfirm = () => {
    onConfirm(selectedMonth, selectedYear);
    onClose();
  };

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
          backgroundColor: "rgba(0,0,0,0.5)",
          justifyContent: "flex-end",
        }}
      >
        {/* Backdrop */}
        <TouchableOpacity
          style={{ flex: 1 }}
          activeOpacity={1}
          onPress={onClose}
        />

        {/* Picker Container */}
        <View
          style={{
            backgroundColor: "#fff",
            borderTopLeftRadius: 20,
            borderTopRightRadius: 20,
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
            <Text style={{ fontSize: 18, fontWeight: "700", color: C.text }}>
              Select Month & Year
            </Text>
            <TouchableOpacity onPress={onClose}>
              <Text style={{ fontSize: 20, color: C.muted }}>✕</Text>
            </TouchableOpacity>
          </View>

          {/* Month & Year Selector */}
          <View style={{ flexDirection: "row", gap: 12, marginBottom: 24 }}>
            {/* Month Picker */}
            <View style={{ flex: 1 }}>
              <Text
                style={{
                  fontSize: 11,
                  fontWeight: "600",
                  color: C.muted,
                  marginBottom: 8,
                  textTransform: "uppercase",
                  letterSpacing: 0.5,
                }}
              >
                Month
              </Text>
              <ScrollView
                style={{
                  backgroundColor: C.cream,
                  borderRadius: 12,
                  height: 200,
                }}
                showsVerticalScrollIndicator={true}
              >
                {MONTHS.map((month, idx) => (
                  <TouchableOpacity
                    key={month}
                    onPress={() => setSelectedMonth(idx)}
                    style={{
                      paddingVertical: 12,
                      paddingHorizontal: 10,
                      backgroundColor:
                        selectedMonth === idx ? C.amberLight : "transparent",
                      borderLeftWidth: selectedMonth === idx ? 3 : 0,
                      borderLeftColor:
                        selectedMonth === idx ? C.amber : "transparent",
                    }}
                  >
                    <Text
                      style={{
                        fontSize: 13,
                        color: selectedMonth === idx ? C.amber : C.text,
                        fontWeight: selectedMonth === idx ? "600" : "400",
                      }}
                    >
                      {month}
                    </Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>

            {/* Year Picker */}
            <View style={{ flex: 1 }}>
              <Text
                style={{
                  fontSize: 11,
                  fontWeight: "600",
                  color: C.muted,
                  marginBottom: 8,
                  textTransform: "uppercase",
                  letterSpacing: 0.5,
                }}
              >
                Year
              </Text>
              <ScrollView
                style={{
                  backgroundColor: C.cream,
                  borderRadius: 12,
                  height: 200,
                }}
                showsVerticalScrollIndicator={true}
              >
                {years.map((year) => (
                  <TouchableOpacity
                    key={year}
                    onPress={() => setSelectedYear(year)}
                    style={{
                      paddingVertical: 12,
                      paddingHorizontal: 10,
                      backgroundColor:
                        selectedYear === year ? C.amberLight : "transparent",
                      borderLeftWidth: selectedYear === year ? 3 : 0,
                      borderLeftColor:
                        selectedYear === year ? C.amber : "transparent",
                    }}
                  >
                    <Text
                      style={{
                        fontSize: 13,
                        color: selectedYear === year ? C.amber : C.text,
                        fontWeight: selectedYear === year ? "600" : "400",
                      }}
                    >
                      {year}
                    </Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>
          </View>

          {/* Preview */}
          <View
            style={{
              backgroundColor: C.cream,
              borderRadius: 12,
              padding: 12,
              marginBottom: 16,
              alignItems: "center",
            }}
          >
            <Text style={{ fontSize: 11, color: C.muted, marginBottom: 4 }}>
              Selected
            </Text>
            <Text
              style={{
                fontSize: 20,
                fontWeight: "700",
                color: C.navy,
              }}
            >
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
                borderRadius: 10,
                borderWidth: 1.5,
                borderColor: C.border,
                alignItems: "center",
              }}
            >
              <Text style={{ fontSize: 13, fontWeight: "600", color: C.text }}>
                Cancel
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={handleConfirm}
              style={{
                flex: 1,
                paddingVertical: 12,
                borderRadius: 10,
                backgroundColor: C.navy,
                alignItems: "center",
              }}
            >
              <Text style={{ fontSize: 13, fontWeight: "600", color: "#fff" }}>
                Select
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}
