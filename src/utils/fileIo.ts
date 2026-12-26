import { Platform } from 'react-native';
import * as DocumentPicker from 'expo-document-picker';
import * as Sharing from 'expo-sharing';
import { File, Paths } from 'expo-file-system';

export async function exportCsvFile(
  filename: string,
  csvContent: string
): Promise<{ status: 'downloaded' | 'shared' | 'preview'; message: string }> {
  if (Platform.OS === 'web' && typeof document !== 'undefined') {
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', filename);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    return { status: 'downloaded', message: `Downloaded ${filename}` };
  }

  try {
    const file = new File(Paths.cache, filename);
    file.write(csvContent);
    const canShare = await Sharing.isAvailableAsync();
    if (canShare) {
      await Sharing.shareAsync(file.uri, {
        mimeType: 'text/csv',
        dialogTitle: 'Export ClearSpend CSV',
        UTI: 'public.comma-separated-values-text',
      });
      return { status: 'shared', message: `Exported ${filename}` };
    }
    return { status: 'preview', message: 'CSV ready to copy below.' };
  } catch {
    return { status: 'preview', message: 'CSV ready to copy below.' };
  }
}

export async function pickAndReadCsvFile(): Promise<{
  canceled: boolean;
  content?: string;
  filename?: string;
  error?: string;
}> {
  try {
    const result = await DocumentPicker.getDocumentAsync({
      type: ['text/csv', 'text/comma-separated-values', 'text/plain', 'application/csv'],
      copyToCacheDirectory: true,
      multiple: false,
    });

    if (result.canceled || !result.assets || result.assets.length === 0) {
      return { canceled: true };
    }

    const asset = result.assets[0];

    if (Platform.OS === 'web') {
      if (asset.file) {
        const text = await asset.file.text();
        return { canceled: false, content: text, filename: asset.name };
      }
      const response = await fetch(asset.uri);
      const text = await response.text();
      return { canceled: false, content: text, filename: asset.name };
    }

    const file = new File(asset.uri);
    const text = await file.text();
    return { canceled: false, content: text, filename: asset.name };
  } catch (err) {
    return {
      canceled: false,
      error: err instanceof Error ? err.message : 'Unable to read the selected CSV file.',
    };
  }
}

export async function copyTextCrossPlatform(text: string): Promise<boolean> {
  try {
    if (Platform.OS === 'web' && typeof navigator !== 'undefined' && navigator.clipboard) {
      await navigator.clipboard.writeText(text);
      return true;
    }
    if (Platform.OS === 'web' && typeof document !== 'undefined') {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.focus();
      textarea.select();
      const ok = document.execCommand('copy');
      document.body.removeChild(textarea);
      return ok;
    }
  } catch {
    return false;
  }
  return false;
}
