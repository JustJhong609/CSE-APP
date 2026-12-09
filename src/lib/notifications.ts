import { Capacitor } from '@capacitor/core';
import { LocalNotifications } from '@capacitor/local-notifications';

const REMINDER_ID = 6713;

export async function scheduleDailyReminder(
  enabled: boolean,
  timeHHMM: string
): Promise<{ ok: boolean; message: string }> {
  if (!Capacitor.isNativePlatform()) {
    return {
      ok: true,
      message: enabled
        ? `Reminder saved for ${timeHHMM} (active on Android app).`
        : 'Daily reminder turned off.',
    };
  }

  try {
    await LocalNotifications.cancel({ notifications: [{ id: REMINDER_ID }] });
    if (!enabled) {
      return { ok: true, message: 'Daily reminder turned off.' };
    }

    let perm = await LocalNotifications.checkPermissions();
    if (perm.display !== 'granted') {
      perm = await LocalNotifications.requestPermissions();
    }
    if (perm.display !== 'granted') {
      return { ok: false, message: 'Notification permission was denied.' };
    }

    await LocalNotifications.createChannel({
      id: 'cse-daily-reminder',
      name: 'Daily Study Reminder',
      description: 'Daily reminder to keep your CSE Tutor streak alive',
      importance: 4,
    });

    const [hourStr, minStr] = timeHHMM.split(':');
    const hour = Math.max(0, Math.min(23, Number(hourStr) || 19));
    const minute = Math.max(0, Math.min(59, Number(minStr) || 0));

    await LocalNotifications.schedule({
      notifications: [
        {
          id: REMINDER_ID,
          channelId: 'cse-daily-reminder',
          title: 'CSE Tutor — Keep Your Streak Alive!',
          body: 'Answer 10 quick questions today to protect your Civil Service Exam streak.',
          schedule: {
            on: { hour, minute },
            repeats: true,
            allowWhileIdle: true,
          },
        },
      ],
    });
    return { ok: true, message: `Daily Android reminder set for ${timeHHMM}.` };
  } catch {
    return { ok: false, message: 'Could not schedule reminder on this device.' };
  }
}
