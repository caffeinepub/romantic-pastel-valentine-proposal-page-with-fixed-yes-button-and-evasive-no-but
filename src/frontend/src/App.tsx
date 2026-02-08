import { useState, useRef, useLayoutEffect, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Heart } from 'lucide-react';
import { clampPosition, getRandomPosition, measureElements, type Position } from '@/lib/evasiveNoButton';
import { useReclampOnResize } from '@/hooks/useReclampOnResize';

export default function App() {
  const [noButtonPosition, setNoButtonPosition] = useState<Position>({ x: 0, y: 0 });
  const [showConfetti, setShowConfetti] = useState(false);
  const noButtonRef = useRef<HTMLButtonElement>(null);
  const buttonsContainerRef = useRef<HTMLDivElement>(null);
  const [isInitialized, setIsInitialized] = useState(false);

  // Initialize the "no" button position with clamping - use useLayoutEffect to run before paint
  useLayoutEffect(() => {
    if (buttonsContainerRef.current && noButtonRef.current && !isInitialized) {
      const measurements = measureElements(noButtonRef, buttonsContainerRef);
      if (measurements) {
        const { buttonWidth, buttonHeight, containerWidth, containerHeight } = measurements;
        
        // Start with an offset position from center
        const initialX = containerWidth / 2 + 120;
        const initialY = containerHeight / 2 + 80;
        
        // Clamp to ensure it's within bounds
        const clampedPosition = clampPosition(
          initialX,
          initialY,
          buttonWidth,
          buttonHeight,
          containerWidth,
          containerHeight,
          10
        );
        
        setNoButtonPosition(clampedPosition);
        setIsInitialized(true);
      }
    }
  }, [isInitialized]);

  // Move the "no" button to a new random position within bounds
  const moveNoButton = useCallback(() => {
    const measurements = measureElements(noButtonRef, buttonsContainerRef);
    if (!measurements) return;

    const { buttonWidth, buttonHeight, containerWidth, containerHeight } = measurements;
    
    const newPosition = getRandomPosition(
      buttonWidth,
      buttonHeight,
      containerWidth,
      containerHeight,
      10
    );

    setNoButtonPosition(newPosition);
  }, []);

  // Re-clamp current position when window resizes
  const reclampPosition = useCallback(() => {
    const measurements = measureElements(noButtonRef, buttonsContainerRef);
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
      10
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
      if (!noButtonRef.current || !buttonsContainerRef.current) return;

      const button = noButtonRef.current.getBoundingClientRect();
      const container = buttonsContainerRef.current.getBoundingClientRect();

      // Calculate mouse position relative to container
      const mouseX = e.clientX - container.left;
      const mouseY = e.clientY - container.top;

      // Calculate distance from mouse to button center
      const buttonCenterX = button.left - container.left + button.width / 2;
      const buttonCenterY = button.top - container.top + button.height / 2;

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

  const handleYesClick = () => {
    setShowConfetti(true);
  };

  const handleNoButtonInteraction = (e: React.MouseEvent | React.TouchEvent) => {
    e.preventDefault();
    e.stopPropagation();
    moveNoButton();
  };

  return (
    <div
      className="relative min-h-screen w-full overflow-hidden bg-gradient-to-br from-rose-100 via-pink-50 to-peach-100"
      onMouseMove={handleMouseMove}
    >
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

          {/* Buttons container - now serves as positioning context for the "no" button */}
          <div 
            ref={buttonsContainerRef}
            className="relative flex items-center justify-center gap-8 min-h-[120px]"
          >
            {/* YES button - fixed position */}
            <Button
              onClick={handleYesClick}
              size="lg"
              className="text-xl px-12 py-6 h-auto bg-rose-500 hover:bg-rose-600 text-white shadow-lg hover:shadow-xl transition-all duration-200 hover:scale-105"
            >
              YES!!!!
            </Button>

            {/* NO button - evasive, absolutely positioned within buttonsContainerRef */}
            {isInitialized && (
              <Button
                ref={noButtonRef}
                onMouseDown={handleNoButtonInteraction}
                onTouchStart={handleNoButtonInteraction}
                onClick={handleNoButtonInteraction}
                onMouseEnter={moveNoButton}
                size="lg"
                variant="outline"
                className="absolute text-lg px-8 py-6 h-auto border-2 border-rose-300 text-rose-400 hover:bg-rose-50 shadow-md transition-none cursor-pointer"
                style={{
                  left: `${noButtonPosition.x}px`,
                  top: `${noButtonPosition.y}px`,
                  transform: 'translate(-50%, -50%)',
                  transition: 'left 0.3s ease-out, top 0.3s ease-out',
                }}
              >
                no
              </Button>
            )}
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
