import React, { useCallback, useMemo, useRef, forwardRef, useImperativeHandle } from 'react';
import { StyleSheet, View } from 'react-native';
import BottomSheet, { BottomSheetScrollView, BottomSheetView } from '@gorhom/bottom-sheet';
import { BlurView } from 'expo-blur';
import { Colors } from '../theme/colors';

interface GlassBottomSheetProps {
  snapPoints?: (string | number)[];
  initialIndex?: number;
  children: React.ReactNode;
  scrollable?: boolean;
  onChange?: (index: number) => void;
  enablePanDownToClose?: boolean;
  onClose?: () => void;
}

export interface GlassBottomSheetRef {
  expand: () => void;
  collapse: () => void;
  close: () => void;
  snapToIndex: (index: number) => void;
}

const GlassBottomSheet = forwardRef<GlassBottomSheetRef, GlassBottomSheetProps>(
  (
    {
      snapPoints: snapPointsProp,
      initialIndex = 0,
      children,
      scrollable = true,
      onChange,
      enablePanDownToClose = false,
      onClose,
    },
    ref
  ) => {
    const bottomSheetRef = useRef<BottomSheet>(null);
    const snapPoints = useMemo(() => snapPointsProp || ['25%', '55%', '90%'], [snapPointsProp]);

    useImperativeHandle(ref, () => ({
      expand: () => bottomSheetRef.current?.expand(),
      collapse: () => bottomSheetRef.current?.collapse(),
      close: () => bottomSheetRef.current?.close(),
      snapToIndex: (index: number) => bottomSheetRef.current?.snapToIndex(index),
    }));

    const handleSheetChanges = useCallback(
      (index: number) => {
        onChange?.(index);
        if (index === -1) onClose?.();
      },
      [onChange, onClose]
    );

    const renderBackground = useCallback(
      () => (
        <View style={styles.backgroundContainer}>
          <BlurView intensity={80} tint="dark" style={StyleSheet.absoluteFillObject} />
          <View style={styles.glassOverlay} />
        </View>
      ),
      []
    );

    return (
      <BottomSheet
        ref={bottomSheetRef}
        index={initialIndex}
        snapPoints={snapPoints}
        onChange={handleSheetChanges}
        enablePanDownToClose={enablePanDownToClose}
        handleIndicatorStyle={styles.indicator}
        handleStyle={styles.handle}
        backgroundComponent={renderBackground}
        style={styles.sheet}
      >
        {scrollable ? (
          <BottomSheetScrollView
            contentContainerStyle={styles.content}
            showsVerticalScrollIndicator={false}
          >
            {children}
          </BottomSheetScrollView>
        ) : (
          <BottomSheetView style={styles.content}>{children}</BottomSheetView>
        )}
      </BottomSheet>
    );
  }
);

GlassBottomSheet.displayName = 'GlassBottomSheet';
export default GlassBottomSheet;

const styles = StyleSheet.create({
  sheet: {
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    overflow: 'hidden',
  },
  handle: {
    paddingTop: 12,
    paddingBottom: 8,
  },
  indicator: {
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    width: 40,
    height: 4,
    borderRadius: 2,
  },
  backgroundContainer: {
    ...StyleSheet.absoluteFillObject,
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    overflow: 'hidden',
  },
  glassOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: Colors.glassDark,
    borderTopWidth: 1,
    borderTopColor: Colors.glassEdge,
  },
  content: {
    paddingHorizontal: 24,
    paddingBottom: 32,
  },
});
