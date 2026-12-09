import AsyncStorage from "@react-native-async-storage/async-storage";
import * as FileSystem from "expo-file-system/legacy";
import * as ImagePicker from "expo-image-picker";
import { useCallback, useEffect, useRef, useState } from "react";
import { Alert, Linking } from "react-native";

const PROFILE_IMAGE_KEY = "@aerostore/profile-image";

export default function useImagePicker() {
  const [imageUri, setImageUri] = useState<string | null>(null);
  const [isPicking, setIsPicking] = useState(false);

  const imageUriRef = useRef<string | null>(null);
  const hasUserSelectedImage = useRef(false);

  // Restore the saved profile image when the hook initializes.
  useEffect(() => {
    let isMounted = true;

    async function loadProfileImage() {
      try {
        const savedUri = await AsyncStorage.getItem(PROFILE_IMAGE_KEY);

        if (isMounted && !hasUserSelectedImage.current) {
          imageUriRef.current = savedUri;
          setImageUri(savedUri);
        }
      } catch (error) {
        console.error("Failed to load profile image:", error);
      }
    }

    void loadProfileImage();

    return () => {
      isMounted = false;
    };
  }, []);

  // Copy the selected image into permanent app storage.
  const persistImage = useCallback(async (sourceUri: string) => {
    const directory = FileSystem.documentDirectory;

    if (!directory) {
      throw new Error("App document directory is unavailable.");
    }

    const extension = sourceUri.split("?")[0].match(/\.(\w+)$/)?.[1] ?? "jpg";
    const destinationUri = `${directory}profile-image-${Date.now()}.${extension}`;

    try {
      await FileSystem.copyAsync({
        from: sourceUri,
        to: destinationUri,
      });

      await AsyncStorage.setItem(PROFILE_IMAGE_KEY, destinationUri);

      const previousUri = imageUriRef.current;

      imageUriRef.current = destinationUri;
      hasUserSelectedImage.current = true;
      setImageUri(destinationUri);

      // Remove the previous saved image after the new one is stored.
      if (previousUri?.startsWith(directory)) {
        await FileSystem.deleteAsync(previousUri, {
          idempotent: true,
        }).catch((error) => {
          console.error("Failed to remove previous profile image:", error);
        });
      }
    } catch (error) {
      await FileSystem.deleteAsync(destinationUri, {
        idempotent: true,
      }).catch(() => undefined);

      throw error;
    }
  }, []);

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
        await persistImage(result.assets[0].uri);
      }
    } catch (error) {
      console.error("Gallery image selection failed:", error);
      Alert.alert("Unable to Select Image", "Please try again.");
    } finally {
      setIsPicking(false);
    }
  }, [handlePermissionDenied, persistImage]);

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
        await persistImage(result.assets[0].uri);
      }
    } catch (error) {
      console.error("Camera capture failed:", error);
      Alert.alert("Unable to Capture Photo", "Please try again.");
    } finally {
      setIsPicking(false);
    }
  }, [handlePermissionDenied, persistImage]);

  const removeImage = useCallback(async () => {
    try {
      const previousUri = imageUriRef.current;
      const directory = FileSystem.documentDirectory;

      await AsyncStorage.removeItem(PROFILE_IMAGE_KEY);

      hasUserSelectedImage.current = true;
      imageUriRef.current = null;
      setImageUri(null);

      if (previousUri && directory && previousUri.startsWith(directory)) {
        await FileSystem.deleteAsync(previousUri, {
          idempotent: true,
        });
      }
    } catch (error) {
      console.error("Failed to remove profile image:", error);
      Alert.alert("Unable to Remove Photo", "Please try again.");
    }
  }, []);

  return {
    imageUri,
    isPicking,
    pickFromGallery,
    takePhoto,
    removeImage,
  };
}
