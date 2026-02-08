# Specification

## Summary
**Goal:** Make the evasive “NO” button reliably visible on first load, keep its movement confined to a centered on-screen zone, and prevent it from being successfully clicked.

**Planned changes:**
- Render the “NO” button in the DOM on the initial render and initialize a valid, visible starting position without requiring any user interaction.
- Define a fixed movement zone centered in the viewport and compute all random positions/clamping against that zone (not the buttons row/container), updating as needed on resize/orientation changes.
- Make the “NO” button unclickable (no mouse/touch/keyboard activation), while preserving the evasive movement behavior on desktop and touch devices.
- Ensure the button label text is consistently English and displayed as uppercase “NO”.

**User-visible outcome:** On page load, users immediately see a “NO” button that evasively moves only within a centered area of the screen, and attempts to click/tap/activate it do nothing.
