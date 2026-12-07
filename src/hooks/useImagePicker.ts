import * as ImagePicker from "expo-image-picker";
import { useCallback, useState } from "react";
import { Alert, Linking } from "react-native";

export default function useImagePicker() {
  const [imageUri, setImageUri] = useState<string | null>(null);
  const [isPicking, setIsPicking] = useState(false);

  const handlePermissionDenied = useCallback(
    (permissionName: string, canAskAgain: boolean) => {
      Alert.alert(
        `${permissionName} Permission Required`,
        canAskAgain
          ? `AeroStore needs access to your ${permissionName.toLowerCase()} to continue.`
          : `Please enable ${permissionName.toLowerCase()} access in your device settings.`,
        [
          { text: "Cancel", style: "cancel" },
          ...(canAskAgain
            ? []
            : [
                {
                  text: "Open Settings",
                  onPress: () => Linking.openSettings(),
                },
              ]),
        ],
      );
    },
    [],
  );

  const pickFromGallery = useCallback(async () => {
    try {
      setIsPicking(true);

      const permission =
        await ImagePicker.requestMediaLibraryPermissionsAsync();

      if (!permission.granted) {
        handlePermissionDenied("Gallery", permission.canAskAgain);
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["images"],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });

      if (!result.canceled && result.assets.length > 0) {
        setImageUri(result.assets[0].uri);
      }
    } catch (error) {
      console.error("Gallery image selection failed:", error);
      Alert.alert("Unable to Select Image", "Please try again.");
    } finally {
      setIsPicking(false);
    }
  }, [handlePermissionDenied]);

  const takePhoto = useCallback(async () => {
    try {
      setIsPicking(true);

      const permission = await ImagePicker.requestCameraPermissionsAsync();

      if (!permission.granted) {
        handlePermissionDenied("Camera", permission.canAskAgain);
        return;
      }

      const result = await ImagePicker.launchCameraAsync({
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });

      if (!result.canceled && result.assets.length > 0) {
        setImageUri(result.assets[0].uri);
      }
    } catch (error) {
      console.error("Camera capture failed:", error);
      Alert.alert("Unable to Capture Photo", "Please try again.");
    } finally {
      setIsPicking(false);
    }
  }, [handlePermissionDenied]);

  const removeImage = useCallback(() => {
    setImageUri(null);
  }, []);

  return {
    imageUri,
    isPicking,
    pickFromGallery,
    takePhoto,
    removeImage,
  };
}
