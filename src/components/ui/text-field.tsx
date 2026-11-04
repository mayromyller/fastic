import { useState } from "react";
import { TextInput, type TextInputProps } from "react-native";
import { fonts, palette } from "@/theme/theme";

export function TextField(props: TextInputProps) {
  const [focused, setFocused] = useState(false);

  return (
    <TextInput
      {...props}
      onFocus={(event) => {
        setFocused(true);
        props.onFocus?.(event);
      }}
      onBlur={(event) => {
        setFocused(false);
        props.onBlur?.(event);
      }}
      placeholderTextColor={palette.inkFaint}
      style={{
        height: 56,
        paddingHorizontal: 16,
        borderRadius: 12,
        borderWidth: focused ? 2 : 1.5,
        borderColor: focused ? palette.orange : palette.lineStrong,
        backgroundColor: palette.surface,
        color: palette.ink,
        fontFamily: fonts.semiBold,
        fontSize: 19,
      }}
    />
  );
}
