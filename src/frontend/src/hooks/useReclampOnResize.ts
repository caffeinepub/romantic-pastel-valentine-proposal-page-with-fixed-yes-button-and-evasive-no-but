import { useEffect } from 'react';

/**
 * Hook that listens for window resize and orientation changes,
 * then invokes a callback to re-clamp positions.
 * 
 * @param callback - Function to call when resize/orientation changes occur
 * @param enabled - Whether the hook is active (default: true)
 */
export function useReclampOnResize(
  callback: () => void,
  enabled: boolean = true
) {
  useEffect(() => {
    if (!enabled) return;

    let timeoutId: NodeJS.Timeout;

    const handleResize = () => {
      // Debounce to avoid excessive calls during resize
      clearTimeout(timeoutId);
      timeoutId = setTimeout(() => {
        callback();
      }, 100);
    };

    window.addEventListener('resize', handleResize);
    window.addEventListener('orientationchange', handleResize);

    return () => {
      clearTimeout(timeoutId);
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('orientationchange', handleResize);
    };
  }, [callback, enabled]);
}
