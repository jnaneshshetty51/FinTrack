import React from 'react';
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  useColorScheme,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import * as FileSystem from 'expo-file-system/legacy';

interface ReceiptPickerProps {
  uri?: string;
  onPick: (uri: string) => void;
  onRemove: () => void;
}

async function saveReceiptToDocuments(sourceUri: string): Promise<string> {
  const dir = `${FileSystem.documentDirectory}receipts/`;
  await FileSystem.makeDirectoryAsync(dir, { intermediates: true });
  const dest = `${dir}receipt_${Date.now()}.jpg`;
  await FileSystem.copyAsync({ from: sourceUri, to: dest });
  return dest;
}

export default function ReceiptPicker({ uri, onPick, onRemove }: ReceiptPickerProps) {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const subColor = isDark ? '#9CA3AF' : '#6B7280';
  const btnBg = isDark ? '#1E1E1E' : '#F3F4F6';
  const borderColor = isDark ? '#2D2D2D' : '#E5E7EB';

  const handleCamera = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission required', 'Camera access is needed to take receipt photos.');
      return;
    }
    const result = await ImagePicker.launchCameraAsync({
      quality: 0.7,
      allowsEditing: true,
      aspect: [4, 3],
    });
    if (!result.canceled && result.assets[0]) {
      const dest = await saveReceiptToDocuments(result.assets[0].uri);
      onPick(dest);
    }
  };

  const handleGallery = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission required', 'Photo library access is needed to attach receipts.');
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      quality: 0.7,
      allowsEditing: true,
      aspect: [4, 3],
      mediaTypes: ImagePicker.MediaType.images,
    });
    if (!result.canceled && result.assets[0]) {
      const dest = await saveReceiptToDocuments(result.assets[0].uri);
      onPick(dest);
    }
  };

  if (uri) {
    return (
      <View style={{ marginTop: 12 }}>
        <Text style={{ color: subColor, fontSize: 13, fontWeight: '500', marginBottom: 8 }}>
          Receipt
        </Text>
        <View style={{ position: 'relative', alignSelf: 'flex-start' }}>
          <Image
            source={{ uri }}
            style={{ width: 80, height: 60, borderRadius: 8, backgroundColor: btnBg }}
            resizeMode="cover"
          />
          <TouchableOpacity
            onPress={onRemove}
            hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
            style={{
              position: 'absolute',
              top: -8,
              right: -8,
              width: 20,
              height: 20,
              borderRadius: 10,
              backgroundColor: '#EF4444',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Ionicons name="close" size={12} color="#fff" />
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <View style={{ marginTop: 12 }}>
      <Text style={{ color: subColor, fontSize: 13, fontWeight: '500', marginBottom: 8 }}>
        Receipt (optional)
      </Text>
      <View style={{ flexDirection: 'row', gap: 10 }}>
        <TouchableOpacity
          onPress={handleCamera}
          style={{
            flex: 1,
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'center',
            paddingVertical: 10,
            backgroundColor: btnBg,
            borderRadius: 10,
            borderWidth: 1,
            borderColor,
            gap: 6,
          }}
        >
          <Ionicons name="camera-outline" size={16} color={subColor} />
          <Text style={{ color: subColor, fontSize: 13, fontWeight: '500' }}>Camera</Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={handleGallery}
          style={{
            flex: 1,
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'center',
            paddingVertical: 10,
            backgroundColor: btnBg,
            borderRadius: 10,
            borderWidth: 1,
            borderColor,
            gap: 6,
          }}
        >
          <Ionicons name="image-outline" size={16} color={subColor} />
          <Text style={{ color: subColor, fontSize: 13, fontWeight: '500' }}>Gallery</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}
