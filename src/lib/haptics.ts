import { Capacitor } from '@capacitor/core';
import { Haptics, ImpactStyle, NotificationType } from '@capacitor/haptics';

export async function triggerHaptic(
  type: 'correct' | 'wrong' | 'levelup' | 'tap',
  reducedMotion: boolean
): Promise<void> {
  if (reducedMotion || !Capacitor.isNativePlatform()) return;
  try {
    if (type === 'tap') {
      await Haptics.impact({ style: ImpactStyle.Light });
    } else if (type === 'correct') {
      await Haptics.notification({ type: NotificationType.Success });
    } else if (type === 'wrong') {
      await Haptics.notification({ type: NotificationType.Error });
    } else if (type === 'levelup') {
      await Haptics.impact({ style: ImpactStyle.Heavy });
      await Haptics.notification({ type: NotificationType.Success });
    }
  } catch {
    // Ignore on devices without haptic motor
  }
}
