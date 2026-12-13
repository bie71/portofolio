import { useToastStore } from '../../stores/toast';

export function useToolCopy() {
  const toastStore = useToastStore();

  const copyText = async (text, msg = 'Berhasil disalin ke clipboard!') => {
    if (!text) return;
    try {
      await navigator.clipboard.writeText(String(text));
      toastStore.showToast(msg);
    } catch {
      toastStore.showToast('Gagal menyalin ke clipboard.');
    }
  };

  const downloadBlob = (blob, filename) => {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    toastStore.showToast(`File diunduh: ${filename}`);
  };

  const downloadText = (text, filename, mime = 'text/plain;charset=utf-8') => {
    downloadBlob(new Blob([text], { type: mime }), filename);
  };

  return { copyText, downloadBlob, downloadText, toastStore };
}
