/**
 * Utility functions for positioning an evasive button within container bounds.
 * Accounts for center-based positioning with transform: translate(-50%, -50%).
 */

export interface Position {
  x: number;
  y: number;
}

/**
 * Clamps a position to keep the button fully within container bounds.
 * Assumes the button is positioned with transform: translate(-50%, -50%).
 * 
 * @param x - Desired x position (center point)
 * @param y - Desired y position (center point)
 * @param buttonWidth - Actual rendered button width
 * @param buttonHeight - Actual rendered button height
 * @param containerWidth - Container width
 * @param containerHeight - Container height
 * @param padding - Minimum padding from edges (default: 10)
 * @returns Clamped position
 */
export function clampPosition(
  x: number,
  y: number,
  buttonWidth: number,
  buttonHeight: number,
  containerWidth: number,
  containerHeight: number,
  padding: number = 10
): Position {
  // Since button uses translate(-50%, -50%), the center point is at (x, y)
  // The button extends buttonWidth/2 left/right and buttonHeight/2 up/down
  const halfWidth = buttonWidth / 2;
  const halfHeight = buttonHeight / 2;

  // Calculate bounds
  const minX = halfWidth + padding;
  const maxX = containerWidth - halfWidth - padding;
  const minY = halfHeight + padding;
  const maxY = containerHeight - halfHeight - padding;

  // Handle degenerate case: container too small for button + padding
  if (maxX <= minX || maxY <= minY) {
    // Return center of container as safe fallback
    return { 
      x: containerWidth / 2, 
      y: containerHeight / 2 
    };
  }

  // Clamp x to keep button within horizontal bounds
  const clampedX = Math.max(minX, Math.min(maxX, x));

  // Clamp y to keep button within vertical bounds
  const clampedY = Math.max(minY, Math.min(maxY, y));

  return { x: clampedX, y: clampedY };
}

/**
 * Generates a random position within container bounds.
 * 
 * @param buttonWidth - Actual rendered button width
 * @param buttonHeight - Actual rendered button height
 * @param containerWidth - Container width
 * @param containerHeight - Container height
 * @param padding - Minimum padding from edges (default: 10)
 * @returns Random clamped position
 */
export function getRandomPosition(
  buttonWidth: number,
  buttonHeight: number,
  containerWidth: number,
  containerHeight: number,
  padding: number = 10
): Position {
  const halfWidth = buttonWidth / 2;
  const halfHeight = buttonHeight / 2;

  const minX = halfWidth + padding;
  const maxX = containerWidth - halfWidth - padding;
  const minY = halfHeight + padding;
  const maxY = containerHeight - halfHeight - padding;

  // Ensure we have valid bounds
  if (maxX <= minX || maxY <= minY) {
    // Container too small, return center
    return { x: containerWidth / 2, y: containerHeight / 2 };
  }

  const x = Math.random() * (maxX - minX) + minX;
  const y = Math.random() * (maxY - minY) + minY;

  return { x, y };
}

/**
 * Measures the actual rendered dimensions of button and container.
 * 
 * @param buttonRef - Ref to the button element
 * @param containerRef - Ref to the container element
 * @returns Object with button and container dimensions, or null if refs not ready
 */
export function measureElements(
  buttonRef: React.RefObject<HTMLElement | null>,
  containerRef: React.RefObject<HTMLElement | null>
): {
  buttonWidth: number;
  buttonHeight: number;
  containerWidth: number;
  containerHeight: number;
} | null {
  if (!buttonRef.current || !containerRef.current) {
    return null;
  }

  const buttonRect = buttonRef.current.getBoundingClientRect();
  const containerRect = containerRef.current.getBoundingClientRect();

  return {
    buttonWidth: buttonRect.width,
    buttonHeight: buttonRect.height,
    containerWidth: containerRect.width,
    containerHeight: containerRect.height,
  };
}
