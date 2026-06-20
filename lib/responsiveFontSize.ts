import { Dimensions, Platform } from 'react-native';

const { width: deviceWidth, height: deviceHeight } = Dimensions.get('window');

// Reference dimensions (e.g., iPhone 12/13)
const REF_WIDTH = 390;
const REF_HEIGHT = 844;

/**
 * Calculate responsive font size based on device width
 * Uses proportional scaling relative to a reference device
 *
 * @param baseSize - Font size for reference device
 * @returns Adjusted font size for current device
 */
export const responsiveFontSize = (baseSize: number): number => {
  // Use width-based scaling (more common for phone apps)
  const scale = deviceWidth / REF_WIDTH;
  
  // On tablets, use a different scaling factor
  const isTablet = deviceWidth > 600;
  
  if (isTablet) {
    // Tablets don't need as much scaling
    return Math.round(baseSize * Math.min(scale, 1.3));
  }
  
  return Math.round(baseSize * scale);
};

/**
 * Pre-defined responsive font sizes that replace Tailwind sizes
 */
export const ResponsiveFontSizes = {
  // Heading sizes
  h1: responsiveFontSize(36),     // Tailwind: text-4xl (36px)
  h2: responsiveFontSize(30),     // Tailwind: text-3xl (30px)
  h3: responsiveFontSize(24),     // Tailwind: text-2xl (24px)
  h4: responsiveFontSize(20),     // Tailwind: text-xl (20px)
  
  // Body sizes
  lg: responsiveFontSize(18),     // Tailwind: text-lg (18px)
  base: responsiveFontSize(16),   // Tailwind: text-base (16px)
  sm: responsiveFontSize(14),     // Tailwind: text-sm (14px)
  xs: responsiveFontSize(12),     // Tailwind: text-xs (12px)
  
  // Additional sizes
  lead: responsiveFontSize(20),   // Tailwind: text-xl (20px)
  large: responsiveFontSize(18),  // Tailwind: text-lg (18px)
  small: responsiveFontSize(14),  // Tailwind: text-sm (14px)
  muted: responsiveFontSize(14),  // Tailwind: text-sm (14px)
  code: responsiveFontSize(14),   // Tailwind: text-sm (14px)
};

/**
 * Get responsive line height based on font size
 */
export const getResponsiveLineHeight = (fontSize: number): number => {
  if (fontSize < 14) return 18;
  if (fontSize < 16) return 21;
  if (fontSize < 20) return 24;
  if (fontSize < 24) return 32;
  return 40;
};

/**
 * Common icon/badge sizes
 */
export const ResponsiveIconSizes = {
  xs: responsiveFontSize(8),      // Badge icons
  sm: responsiveFontSize(10),     // Small icons
  md: responsiveFontSize(16),     // Medium icons
  lg: responsiveFontSize(20),     // Large icons
  xl: responsiveFontSize(24),     // Extra large icons
};
