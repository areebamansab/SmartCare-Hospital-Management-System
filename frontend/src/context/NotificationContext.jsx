
import {
  createContext,
  useState,
  useCallback,
} from "react";

export const NotificationContext = createContext();

export function NotificationProvider({ children }) {
  const [notification, setNotification] = useState(null);

  // Show notification
  const showNotification = useCallback(
    (message, type = "success") => {
      setNotification({
        id: Date.now(),
        message,
        type,
      });
    },
    []
  );

  // Clear notification
  const clearNotification = useCallback(() => {
    setNotification(null);
  }, []);

  return (
    <NotificationContext.Provider
      value={{
        notification,
        showNotification,
        clearNotification,
      }}
    >
      {children}
    </NotificationContext.Provider>
  );
}
