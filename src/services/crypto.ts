import CryptoJS from 'crypto-js';
import { UserProgress } from '../types';

// Default encryption key for local data security
const ENCRYPTION_KEY = 'SNAKE_3D_SECURE_KEY_2026_X9';

export function encryptData(data: object, customKey?: string): string {
  const jsonString = JSON.stringify(data);
  return CryptoJS.AES.encrypt(jsonString, customKey || ENCRYPTION_KEY).toString();
}

export function decryptData<T>(encryptedString: string, customKey?: string): T | null {
  try {
    const bytes = CryptoJS.AES.decrypt(encryptedString, customKey || ENCRYPTION_KEY);
    const decryptedText = bytes.toString(CryptoJS.enc.Utf8);
    if (!decryptedText) return null;
    return JSON.parse(decryptedText) as T;
  } catch (error) {
    console.error('Failed to decrypt save data:', error);
    return null;
  }
}

// Download encrypted save file as local JSON file
export function downloadEncryptedSaveFile(progress: UserProgress) {
  const encryptedPayload = encryptData(progress);
  const fileData = JSON.stringify({
    version: '1.0',
    app: '3D_SNAKE_GAME',
    timestamp: Date.now(),
    payload: encryptedPayload
  }, null, 2);

  const blob = new Blob([fileData], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `3d_snake_save_${progress.playerName.replace(/\s+/g, '_')}_${Date.now()}.json`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

// Read and decrypt uploaded local JSON save file
export function readAndDecryptSaveFile(file: File): Promise<UserProgress | null> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const text = event.target?.result as string;
        const parsed = JSON.parse(text);
        
        let payloadToDecrypt = '';
        if (parsed && typeof parsed === 'object' && parsed.payload) {
          payloadToDecrypt = parsed.payload;
        } else if (typeof parsed === 'string') {
          payloadToDecrypt = parsed;
        } else {
          payloadToDecrypt = text;
        }

        const decrypted = decryptData<UserProgress>(payloadToDecrypt);
        if (decrypted && decrypted.userId && typeof decrypted.highScore === 'number') {
          resolve(decrypted);
        } else {
          resolve(null);
        }
      } catch (err) {
        console.error('Error parsing uploaded save file:', err);
        resolve(null);
      }
    };
    reader.onerror = (err) => reject(err);
    reader.readAsText(file);
  });
}
