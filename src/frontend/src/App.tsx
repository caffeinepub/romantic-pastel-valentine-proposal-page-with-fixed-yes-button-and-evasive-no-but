import { useState, useRef, useLayoutEffect, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Heart } from 'lucide-react';
import { clampPosition, getRandomPosition, measureElements, type Position } from '@/lib/evasiveNoButton';
import { useReclampOnResize } from '@/hooks/useReclampOnResize';

export default function App() {
  const [noButtonPosition, setNoButtonPosition] = useState<Position>({ x: 0, y: 0 });
  const [showConfetti, setShowConfetti] = useState(false);
  const noButtonRef = useRef<HTMLButtonElement>(null);
  const movementZoneRef = useRef<HTMLDivElement>(null);
  const [isInitialized, setIsInitialized] = useState(false);

  // Initialize the "no" button position with clamping - use useLayoutEffect to run before paint
  useLayoutEffect(() => {
    if (movementZoneRef.current && noButtonRef.current && !isInitialized) {
      const measurements = measureElements(noButtonRef, movementZoneRef);
      if (measurements) {
        const { buttonWidth, buttonHeight, containerWidth, containerHeight } = measurements;
        
        // Start with an offset position from center of the movement zone
        const initialX = containerWidth / 2 + 80;
        const initialY = containerHeight / 2 + 40;
        
        // Clamp to ensure it's within bounds
        const clampedPosition = clampPosition(
          initialX,
          initialY,
          buttonWidth,
          buttonHeight,
          containerWidth,
          containerHeight,
          20
        );
        
        setNoButtonPosition(clampedPosition);
        setIsInitialized(true);
      }
    }
  }, [isInitialized]);

  // Move the "no" button to a new random position within bounds
  const moveNoButton = useCallback(() => {
    const measurements = measureElements(noButtonRef, movementZoneRef);
    if (!measurements) return;

    const { buttonWidth, buttonHeight, containerWidth, containerHeight } = measurements;
    
    const newPosition = getRandomPosition(
      buttonWidth,
      buttonHeight,
      containerWidth,
      containerHeight,
      20
    );

    setNoButtonPosition(newPosition);
  }, []);

  // Re-clamp current position when window resizes
  const reclampPosition = useCallback(() => {
    const measurements = measureElements(noButtonRef, movementZoneRef);
    if (!measurements) return;

    const { buttonWidth, buttonHeight, containerWidth, containerHeight } = measurements;
    
    // Clamp current position to new bounds
    const clampedPosition = clampPosition(
      noButtonPosition.x,
      noButtonPosition.y,
      buttonWidth,
      buttonHeight,
      containerWidth,
      containerHeight,
      20
    );

    // Only update if position changed
    if (clampedPosition.x !== noButtonPosition.x || clampedPosition.y !== noButtonPosition.y) {
      setNoButtonPosition(clampedPosition);
    }
  }, [noButtonPosition]);

  // Listen for resize events and re-clamp
  useReclampOnResize(reclampPosition, isInitialized);

  // Handle mouse movement to detect proximity to button
  const handleMouseMove = useCallback(
    (e: React.MouseEvent) => {
      if (!noButtonRef.current || !movementZoneRef.current) return;

      const button = noButtonRef.current.getBoundingClientRect();
      const zone = movementZoneRef.current.getBoundingClientRect();

      // Calculate mouse position relative to zone
      const mouseX = e.clientX - zone.left;
      const mouseY = e.clientY - zone.top;

      // Calculate distance from mouse to button center
      const buttonCenterX = button.left - zone.left + button.width / 2;
      const buttonCenterY = button.top - zone.top + button.height / 2;

      const distance = Math.sqrt(
        Math.pow(mouseX - buttonCenterX, 2) + Math.pow(mouseY - buttonCenterY, 2)
      );

      // If mouse is within 100px of the button, move it
      if (distance < 100) {
        moveNoButton();
      }
    },
    [moveNoButton]
  );

  // Handle touch movement to detect proximity to button
  const handleTouchMove = useCallback(
    (e: React.TouchEvent) => {
      if (!noButtonRef.current || !movementZoneRef.current || e.touches.length === 0) return;

      const touch = e.touches[0];
      const button = noButtonRef.current.getBoundingClientRect();
      const zone = movementZoneRef.current.getBoundingClientRect();

      // Calculate touch position relative to zone
      const touchX = touch.clientX - zone.left;
      const touchY = touch.clientY - zone.top;

      // Calculate distance from touch to button center
      const buttonCenterX = button.left - zone.left + button.width / 2;
      const buttonCenterY = button.top - zone.top + button.height / 2;

      const distance = Math.sqrt(
        Math.pow(touchX - buttonCenterX, 2) + Math.pow(touchY - buttonCenterY, 2)
      );

      // If touch is within 100px of the button, move it
      if (distance < 100) {
        moveNoButton();
      }
    },
    [moveNoButton]
  );

  const handleYesClick = () => {
    setShowConfetti(true);
  };

  return (
    <div className="relative min-h-screen w-full overflow-hidden bg-gradient-to-br from-rose-100 via-pink-50 to-peach-100">
      {/* Decorative hearts background */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <Heart className="absolute top-10 left-10 w-8 h-8 text-rose-300/30 animate-pulse" />
        <Heart className="absolute top-20 right-20 w-6 h-6 text-pink-300/30 animate-pulse" style={{ animationDelay: '0.5s' }} />
        <Heart className="absolute bottom-20 left-20 w-10 h-10 text-rose-300/20 animate-pulse" style={{ animationDelay: '1s' }} />
        <Heart className="absolute bottom-32 right-32 w-7 h-7 text-pink-300/25 animate-pulse" style={{ animationDelay: '1.5s' }} />
        <Heart className="absolute top-1/3 left-1/4 w-5 h-5 text-rose-300/20 animate-pulse" style={{ animationDelay: '2s' }} />
        <Heart className="absolute top-2/3 right-1/4 w-9 h-9 text-pink-300/15 animate-pulse" style={{ animationDelay: '2.5s' }} />
      </div>

      {/* Main content */}
      <main className="relative z-10 flex flex-col items-center justify-center min-h-screen px-4">
        <div className="text-center space-y-12">
          {/* Main question */}
          <h1 className="text-5xl md:text-7xl font-bold text-rose-600 drop-shadow-sm leading-tight">
            Will you be my valentine pumpkin?
          </h1>

          {/* Buttons area with centered movement zone */}
          <div className="relative flex items-center justify-center min-h-[400px]">
            {/* YES button - fixed position */}
            <Button
              onClick={handleYesClick}
              size="lg"
              className="text-xl px-12 py-6 h-auto bg-rose-500 hover:bg-rose-600 text-white shadow-lg hover:shadow-xl transition-all duration-200 hover:scale-105 z-20"
            >
              YES!!!!
            </Button>

            {/* Movement zone - centered container for the NO button */}
            <div
              ref={movementZoneRef}
              onMouseMove={handleMouseMove}
              onTouchMove={handleTouchMove}
              className="absolute inset-0 max-w-[600px] max-h-[400px] mx-auto my-auto"
              style={{
                top: '50%',
                left: '50%',
                transform: 'translate(-50%, -50%)',
              }}
            >
              {/* NO button - evasive, absolutely positioned within movement zone, unclickable */}
              <Button
                ref={noButtonRef}
                size="lg"
                variant="outline"
                tabIndex={-1}
                onFocus={(e) => e.currentTarget.blur()}
                className="absolute text-lg px-8 py-6 h-auto border-2 border-rose-300 text-rose-400 hover:bg-rose-50 shadow-md transition-none pointer-events-none select-none"
                style={{
                  left: isInitialized ? `${noButtonPosition.x}px` : '50%',
                  top: isInitialized ? `${noButtonPosition.y}px` : '50%',
                  transform: 'translate(-50%, -50%)',
                  transition: 'left 0.3s ease-out, top 0.3s ease-out',
                }}
              >
                NO
              </Button>
            </div>
          </div>
        </div>
      </main>

      {/* Confetti overlay when YES is clicked */}
      {showConfetti && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-rose-500/20 backdrop-blur-sm">
          <div className="text-center space-y-6 animate-in fade-in zoom-in duration-500">
            <div className="text-8xl animate-bounce">💕</div>
            <h2 className="text-6xl font-bold text-rose-600 drop-shadow-lg">
              Yay! 🎉
            </h2>
            <p className="text-3xl text-rose-500 font-semibold">
              I knew you'd say yes!
            </p>
          </div>
        </div>
      )}

      {/* Footer */}
      <footer className="absolute bottom-4 left-0 right-0 text-center text-rose-400 text-sm">
        © 2026. Built with <Heart className="inline w-4 h-4 text-rose-500 fill-rose-500" /> using{' '}
        <a
          href="https://caffeine.ai"
          target="_blank"
          rel="noopener noreferrer"
          className="underline hover:text-rose-600 transition-colors"
        >
          caffeine.ai
        </a>
      </footer>
    </div>
  );
}
