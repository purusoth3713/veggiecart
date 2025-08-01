// utils/scaleFont.js
import { Dimensions, PixelRatio } from 'react-native';

const { width } = Dimensions.get('window');
const guidelineBaseWidth = 375;

export const scaleFont = (size, min = 12, max = 22) => {
  const scale = width / guidelineBaseWidth;
  const newSize = size * scale;
  return Math.min(Math.max(PixelRatio.roundToNearestPixel(newSize), min), max);
};
