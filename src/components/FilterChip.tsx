import {
  Pressable,
  Text,
  StyleSheet,
} from 'react-native';

type Props = {
  label: string;
  selected: boolean;
  onPress: () => void;
};

export default function FilterChip({
  label,
  selected,
  onPress,
}: Props) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected }}
      style={({ pressed }) => [
        styles.chip,
        selected && styles.selectedChip,
        pressed && styles.pressed,
      ]}
    >
      <Text
        style={[
          styles.label,
          selected && styles.selectedLabel,
        ]}
      >
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 8,
    marginRight: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },

  selectedChip: {
    backgroundColor: '#1B1464',
    borderColor: '#1B1464',
  },

  label: {
    color: '#64748B',
    fontSize: 12,
    fontWeight: '600',
  },

  selectedLabel: {
    color: '#FFFFFF',
  },

  pressed: {
    opacity: 0.75,
  },
});