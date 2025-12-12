import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import {
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  useColorScheme,
  View,
} from 'react-native';
import { MineLocation } from '../../types/weather';

interface MineSelectorProps {
  mines: MineLocation[];
  selectedMine: MineLocation;
  onSelectMine: (mine: MineLocation) => void;
  isDarkMode?: boolean;
}

export function MineSelector({
  mines,
  selectedMine,
  onSelectMine,
  isDarkMode: propIsDarkMode,
}: MineSelectorProps) {
  const systemColorScheme = useColorScheme();
  const isDarkMode = propIsDarkMode ?? systemColorScheme === 'dark';
  const [isOpen, setIsOpen] = useState(false);

  const buttonStyle = isDarkMode
    ? { backgroundColor: '#162c46', borderColor: 'rgba(6, 182, 212, 0.2)' }
    : { backgroundColor: '#ffffff', borderColor: '#e2e8f0' };

  const modalStyle = isDarkMode
    ? { backgroundColor: '#0a1929' }
    : { backgroundColor: '#ffffff' };

  const handleSelect = (mine: MineLocation) => {
    onSelectMine(mine);
    setIsOpen(false);
  };

  return (
    <>
      <TouchableOpacity
        onPress={() => setIsOpen(true)}
        style={[styles.selector, buttonStyle]}
      >
        <View style={styles.selectorContent}>
          <Ionicons
            name="location-outline"
            size={20}
            color={isDarkMode ? '#22d3ee' : '#0ea5e9'}
          />
          <View style={styles.selectorText}>
            <Text style={[styles.selectorLabel, { color: isDarkMode ? '#94a3b8' : '#64748b' }]}>
              Mine Location
            </Text>
            <Text style={[styles.selectorValue, { color: isDarkMode ? '#fff' : '#0f172a' }]}>
              {selectedMine.name}
            </Text>
          </View>
        </View>
        <Ionicons
          name="chevron-down"
          size={20}
          color={isDarkMode ? '#64748b' : '#94a3b8'}
        />
      </TouchableOpacity>

      <Modal
        visible={isOpen}
        transparent
        animationType="slide"
        onRequestClose={() => setIsOpen(false)}
      >
        <View style={styles.modalOverlay}>
          <TouchableOpacity
            style={styles.modalBackdrop}
            activeOpacity={1}
            onPress={() => setIsOpen(false)}
          />
          <View style={[styles.modalContent, modalStyle]}>
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, { color: isDarkMode ? '#fff' : '#0f172a' }]}>
                Select Mine Location
              </Text>
              <TouchableOpacity onPress={() => setIsOpen(false)}>
                <Ionicons name="close" size={24} color={isDarkMode ? '#94a3b8' : '#64748b'} />
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.mineList}>
              {mines.map((mine) => {
                const isSelected = mine.id === selectedMine.id;

                return (
                  <TouchableOpacity
                    key={mine.id}
                    onPress={() => handleSelect(mine)}
                    style={[
                      styles.mineItem,
                      { backgroundColor: isDarkMode ? '#162c46' : '#f8fafc' },
                      isSelected && styles.mineItemSelected,
                    ]}
                  >
                    <View style={styles.mineInfo}>
                      <Text
                        style={[
                          styles.mineName,
                          { color: isDarkMode ? '#fff' : '#0f172a' },
                          isSelected && styles.mineNameSelected,
                        ]}
                      >
                        {mine.name}
                      </Text>
                      <Text style={[styles.mineDistrict, { color: isDarkMode ? '#94a3b8' : '#64748b' }]}>
                        {mine.district}
                      </Text>
                    </View>
                    {isSelected && (
                      <Ionicons name="checkmark-circle" size={24} color="#22d3ee" />
                    )}
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          </View>
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  selector: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 16,
  },
  selectorContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  selectorText: {
    gap: 2,
  },
  selectorLabel: {
    fontSize: 11,
  },
  selectorValue: {
    fontSize: 15,
    fontWeight: '600',
  },
  modalOverlay: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  modalBackdrop: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  modalContent: {
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingTop: 8,
    paddingBottom: 24,
    maxHeight: '70%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(100, 116, 139, 0.2)',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '600',
  },
  mineList: {
    paddingHorizontal: 16,
    paddingTop: 8,
  },
  mineItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    borderRadius: 12,
    marginVertical: 4,
  },
  mineItemSelected: {
    borderWidth: 1,
    borderColor: '#22d3ee',
  },
  mineInfo: {
    flex: 1,
    gap: 4,
  },
  mineName: {
    fontSize: 15,
    fontWeight: '500',
  },
  mineNameSelected: {
    color: '#22d3ee',
  },
  mineDistrict: {
    fontSize: 12,
  },
});

export default MineSelector;
