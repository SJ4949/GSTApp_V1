// Lightweight equivalent of the business wizards' Formik/Yup step validation,
// for the personal screens (which are plain useState forms).
//
// It does the three things the business flow does on "Next": collect the
// failing fields, show an inline message under each one, and take the user to
// the first field that needs attention instead of a bare alert.
//
// Usage:
//   const v = useFormValidation();
//   <ScrollView ref={v.scrollRef}>
//     <View {...v.anchor("destination")}>
//       <TextInput … />
//       <FieldError message={v.errors.destination} />
//     </View>
//   </ScrollView>
//   const ok = v.run([{ key: "destination", ok: dest.trim().length > 0,
//                       message: "Where are you going?" }]);
import React, { useCallback, useRef, useState } from "react";
import { LayoutChangeEvent, ScrollView, Text, View } from "react-native";
import { useFieldColors } from "../tokens";

export type Check = { key: string; ok: boolean; message: string };

export function useFormValidation() {
  const scrollRef = useRef<ScrollView>(null);
  // y offset of each anchored field within the scroll content
  const positions = useRef<Record<string, number>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});

  /** Spread onto the wrapper of a field so it can be scrolled to. */
  const anchor = useCallback(
    (key: string) => ({
      onLayout: (e: LayoutChangeEvent) => {
        positions.current[key] = e.nativeEvent.layout.y;
      },
    }),
    [],
  );

  /** Clear one field's error — call from onChangeText so it disappears as they fix it. */
  const clear = useCallback((key: string) => {
    setErrors((prev) => {
      if (!prev[key]) return prev;
      const next = { ...prev };
      delete next[key];
      return next;
    });
  }, []);

  const reset = useCallback(() => setErrors({}), []);

  /**
   * Returns true when every check passes. Otherwise records the messages and
   * scrolls to the first failing field.
   */
  const run = useCallback((checks: Check[]) => {
    const failing = checks.filter((c) => !c.ok);
    if (failing.length === 0) {
      setErrors({});
      return true;
    }
    setErrors(Object.fromEntries(failing.map((c) => [c.key, c.message])));
    const y = positions.current[failing[0].key];
    if (y != null) {
      // A little headroom so the label isn't flush against the top edge.
      scrollRef.current?.scrollTo({ y: Math.max(0, y - 24), animated: true });
    }
    return false;
  }, []);

  return { errors, scrollRef, anchor, run, clear, reset };
}

/** Inline message under a field. Renders nothing when the field is valid. */
export function FieldError({ message }: { message?: string }) {
  const C = useFieldColors();
  if (!message) return null;
  return (
    <Text style={{ fontSize: 10, color: C.red, marginTop: 4, marginLeft: 2 }}>
      {message}
    </Text>
  );
}

/** Wraps a field so it can be anchored and show its error in one place. */
export function Field({
  anchorProps,
  error,
  children,
  style,
}: {
  anchorProps: { onLayout: (e: LayoutChangeEvent) => void };
  error?: string;
  children: React.ReactNode;
  style?: any;
}) {
  return (
    <View {...anchorProps} style={style}>
      {children}
      <FieldError message={error} />
    </View>
  );
}

// ── date helpers shared by the personal date pickers ────────────────────────
export const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
export const addDays = (d: Date, n: number) => {
  const x = new Date(d);
  x.setDate(x.getDate() + n);
  return x;
};
/** Today, with the time stripped — the earliest date any trip may start. */
export const today = () => startOfDay(new Date());
export const tomorrow = () => addDays(today(), 1);
export const isPast = (d: Date) => startOfDay(d).getTime() < today().getTime();
