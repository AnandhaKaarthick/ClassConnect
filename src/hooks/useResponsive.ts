import { useWindowDimensions } from 'react-native';

export interface ResponsiveMetrics {
  width: number;
  height: number;
  isCompact: boolean;
  isShort: boolean;
  isTablet: boolean;
  isDesktop: boolean;
  isWide: boolean;
  sidebarWidth: number;
  paneWidth: number;
  horizontalPadding: number;
  contentMaxWidth: number;
  sheetMaxWidth: number;
  subjectColumns: 1 | 2 | 3;
  assignmentColumns: 1 | 2;
  summaryColumns: 2 | 4;
}

export function useResponsive(): ResponsiveMetrics {
  const { width, height } = useWindowDimensions();
  const isCompact = width < 360;
  const isShort = height < 700;
  const isTablet = width >= 600;
  const isDesktop = width >= 960;
  const isWide = width >= 1280;
  const sidebarWidth = isDesktop ? 236 : 0;
  const paneWidth = Math.max(0, width - sidebarWidth);

  return {
    width,
    height,
    isCompact,
    isShort,
    isTablet,
    isDesktop,
    isWide,
    sidebarWidth,
    paneWidth,
    horizontalPadding: isDesktop ? 32 : isTablet ? 24 : isCompact ? 12 : 16,
    contentMaxWidth: isWide ? 1240 : isDesktop ? 1040 : isTablet ? 860 : 600,
    sheetMaxWidth: isDesktop ? 560 : 520,
    subjectColumns: paneWidth >= 1020 ? 3 : paneWidth >= 560 ? 2 : 1,
    assignmentColumns: paneWidth >= 780 ? 2 : 1,
    summaryColumns: paneWidth >= 560 ? 4 : 2,
  };
}
