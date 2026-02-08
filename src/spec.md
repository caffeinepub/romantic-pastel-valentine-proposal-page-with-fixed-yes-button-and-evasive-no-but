# Specification

## Summary
**Goal:** Ensure the evasive "No" button is always visible on-screen by fixing its positioning/clamping logic and handling viewport changes correctly.

**Planned changes:**
- Align the coordinate measurement/clamping logic with the same container/viewport used as the CSS positioning context for the "No" button.
- Clamp and correct the "No" button position on initial load so it starts fully within the visible screen area.
- Re-clamp and adjust the "No" button position on resize and orientation changes to prevent it from ending up off-screen.

**User-visible outcome:** The "No" button is visible immediately on page load and remains fully on-screen after evasive movement, window resizing, or phone rotation.
