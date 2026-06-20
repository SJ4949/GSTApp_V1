/**
 * DropdownButton — A TouchableOpacity that automatically dismisses the
 * software keyboard before opening an inline dropdown list.
 *
 * Use this instead of a bare <TouchableOpacity> for any custom dropdown
 * trigger so that the keyboard never obscures the dropdown list items.
 */
import React from "react";
import {
  Keyboard,
  StyleProp,
  TouchableOpacity,
  TouchableOpacityProps,
  ViewStyle,
} from "react-native";

interface DropdownButtonProps extends TouchableOpacityProps {
  style?: StyleProp<ViewStyle>;
  children: React.ReactNode;
}

export default function DropdownButton({
  onPress,
  children,
  ...rest
}: DropdownButtonProps) {
  const handlePress = (e: any) => {
    Keyboard.dismiss();
    onPress?.(e);
  };

  return (
    <TouchableOpacity onPress={handlePress} {...rest}>
      {children}
    </TouchableOpacity>
  );
}
