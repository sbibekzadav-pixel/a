import { useEffect, useMemo, useState } from 'react';
import { Image, type ImageResizeMode, type ImageSourcePropType, type ImageStyle, type StyleProp } from 'react-native';

import { imageAssets } from '../data/assets';
import { isUsablePhotoUri, resolveBundledImageKey } from '../utils/images';

type AppImageProps = {
  imageKey?: string;
  photoUri?: string;
  style?: StyleProp<ImageStyle>;
  resizeMode?: ImageResizeMode;
};

export function AppImage({ imageKey = 'logo', photoUri, style, resizeMode = 'cover' }: AppImageProps) {
  const bundledKey = resolveBundledImageKey(imageKey);
  const bundled = imageAssets[bundledKey] ?? imageAssets.logo;
  const [preferBundled, setPreferBundled] = useState(() => !isUsablePhotoUri(photoUri));

  useEffect(() => {
    setPreferBundled(!isUsablePhotoUri(photoUri));
  }, [photoUri, imageKey]);

  const source: ImageSourcePropType = useMemo(() => {
    if (!preferBundled && isUsablePhotoUri(photoUri)) {
      return { uri: photoUri.trim() };
    }
    return bundled;
  }, [bundled, photoUri, preferBundled]);

  return <Image source={source} style={style} resizeMode={resizeMode} onError={() => setPreferBundled(true)} />;
}
