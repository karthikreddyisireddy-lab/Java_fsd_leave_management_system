import { createContext, useCallback, useContext, useRef, useState } from 'react';

const ToastContext = createContext();
export const useToast = () => useContext(ToastContext);

export function ToastProvider({ children }) {
  const [toast, setToast] = useState(null);
  const timer = useRef();
  const show = useCallback((message, ok = true) => {
    clearTimeout(timer.current);
    setToast({ message, ok });
    timer.current = setTimeout(() => setToast(null), 4000);
  }, []);
  return (
    <ToastContext.Provider value={show}>
      {children}
      {toast && <div role="alert" className={`fixed right-4 top-4 z-50 rounded-lg px-4 py-3 text-white shadow-lg ${toast.ok ? 'bg-green-600' : 'bg-red-600'}`}>{toast.message}</div>}
    </ToastContext.Provider>
  );
}
