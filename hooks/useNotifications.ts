
import { useEffect } from 'react';

export function useNotifications(enabled: boolean) {
  useEffect(() => {
    if (!enabled) return;

    const requestPermission = async () => {
      if (Notification.permission === 'default') {
        await Notification.requestPermission();
      }
    };

    requestPermission();

    // Setup reminder at 9 PM
    const setupReminder = () => {
      const now = new Date();
      const reminderTime = new Date();
      reminderTime.setHours(21, 0, 0, 0);

      if (now > reminderTime) {
        reminderTime.setDate(reminderTime.getDate() + 1);
      }

      const diff = reminderTime.getTime() - now.getTime();
      
      const timer = setTimeout(() => {
        if (Notification.permission === 'granted') {
          new Notification('🧠 MindShake Sync', {
            body: "Don't let your streak break. Capture your thoughts from today in the vault.",
            icon: '/favicon.ico'
          });
        }
        setupReminder(); // Schedule for next day
      }, diff);

      return () => clearTimeout(timer);
    };

    return setupReminder();
  }, [enabled]);
}
