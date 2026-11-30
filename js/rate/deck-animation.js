// deck-animation.js: the card shuffle animation on the Rate page.
//
// The front card lifts up and over the card behind it until it's completely clear,
// then drops down behind it, while the back card slides forward to take its place.
//
// This file only moves the cards. rate.js decides which listing goes on which card
// and calls animateShuffle() when the user clicks "Next listing" or "Skip".
//
// Uses the Web Animations API: element.animate([keyframes], { options }).
// Only `transform` (position, rotation, size) is animated, so the browser can do it smoothly.


// Card positions. BACK_POSE must match .deck-back in css/rate.css.
const BACK_POSE = "translateY(14px) rotate(0deg) scale(0.95)";
const FRONT_POSE = "translateY(0px) rotate(0deg) scale(1)";

// How long the shuffle takes, in milliseconds.
const SHUFFLE_MS = 800;


// True if the user has asked their device for less motion.
// In that case rate.js skips the animation and just swaps the cards.
function prefersReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}


// Plays the shuffle.
//   outgoing  - the front card element, which flies up and goes behind
//   incoming  - the back card element, which slides forward
//   fadeOut   - true if there's no card left to put behind the deck,
//               so the outgoing card fades away instead
//   onFinish  - function to run when the shuffle is done
//
// Returns a function that ends the shuffle right away (used if the user clicks
// again before it's finished). onFinish only ever runs once.
function animateShuffle(outgoing, incoming, fadeOut, onFinish) {
  // How high the outgoing card goes: its own height plus a gap, so it fully clears the deck.
  const liftPx = outgoing.offsetHeight + 28;
  const raisedPose = "translateY(" + -liftPx + "px) rotate(-4deg) scale(1)";

  let endOpacity = 1;
  if (fadeOut) {
    endOpacity = 0;
  }

  // Outgoing card: up and over (in front, zIndex 2), then down behind (zIndex 0).
  // `offset` is how far through the animation each step is (0 = start, 1 = end).
  const flyOut = outgoing.animate([
    { transform: FRONT_POSE, zIndex: 2, opacity: 1, offset: 0, easing: "cubic-bezier(0.25, 0.8, 0.35, 1)" },
    { transform: raisedPose, zIndex: 2, opacity: 1, offset: 0.42 },
    { transform: raisedPose, zIndex: 0, opacity: 1, offset: 0.5, easing: "cubic-bezier(0.55, 0, 0.3, 1)" },
    { transform: BACK_POSE, zIndex: 0, opacity: endOpacity, offset: 1 }
  ], { duration: SHUFFLE_MS, fill: "forwards" });

  // Incoming card: waits a moment, then slides forward into the front position.
  const comeForward = incoming.animate([
    { transform: BACK_POSE, offset: 0 },
    { transform: BACK_POSE, offset: 0.4, easing: "cubic-bezier(0.2, 0.8, 0.3, 1)" },
    { transform: FRONT_POSE, offset: 1 }
  ], { duration: SHUFFLE_MS, fill: "forwards" });

  // Stop both animations and hand control back to rate.js.
  let finished = false;
  function finish() {
    if (finished) {
      return;
    }
    finished = true;
    flyOut.cancel();        // remove the animation styles; the CSS classes take over again
    comeForward.cancel();
    onFinish();
  }

  flyOut.onfinish = finish;  // normal case: runs when the animation reaches the end
  return finish;             // early case: rate.js can call this to end it now
}
