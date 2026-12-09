import { Capacitor } from '@capacitor/core';
import { Filesystem, Directory, Encoding } from '@capacitor/filesystem';
import { Share } from '@capacitor/share';

export async function exportProgressFile(jsonContent: string): Promise<string> {
  const filename = `cse-tutor-backup-${new Date().toISOString().slice(0, 10)}.json`;

  if (Capacitor.isNativePlatform()) {
    try {
      const written = await Filesystem.writeFile({
        path: filename,
        data: jsonContent,
        directory: Directory.Cache,
        encoding: Encoding.UTF8,
      });
      await Share.share({
        title: 'CSE Tutor Progress Backup',
        text: 'My CSE Tutor offline progress backup',
        url: written.uri,
        dialogTitle: 'Save or Share CSE Tutor Backup',
      });
      return 'Opened Android Share sheet for backup.';
    } catch {
      // Fallback to browser download if share cancelled or unavailable
    }
  }

  const blob = new Blob([jsonContent], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
  return 'Backup JSON downloaded.';
}
