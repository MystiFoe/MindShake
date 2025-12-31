
import toast from 'react-hot-toast';

const toastConfig = {
  duration: 4000,
  position: 'bottom-center' as const,
  style: {
    background: '#0f172a', // Dark vault color
    color: '#f1f5f9',
    border: '1px solid rgba(255, 255, 255, 0.08)',
    borderRadius: '16px',
    fontSize: '13px',
    fontWeight: '600',
    backdropFilter: 'blur(10px)',
  },
};

export const showSuccess = (message: string) => {
  toast.success(message, {
    ...toastConfig,
    iconTheme: {
      primary: '#10b981',
      secondary: '#fff',
    },
  });
};

export const showError = (message: string) => {
  toast.error(message, {
    ...toastConfig,
    iconTheme: {
      primary: '#f43f5e',
      secondary: '#fff',
    },
  });
};

export const showInfo = (message: string) => {
  toast(message, {
    ...toastConfig,
    style: {
      ...toastConfig.style,
      background: '#4f46e5',
    }
  });
};
