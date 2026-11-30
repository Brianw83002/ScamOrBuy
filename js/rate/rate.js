// rate.js: the Rate page, a deck of cards you vote through one at a time.
//
// The flow, in the order this file is laid out:
//   1. Page opens       -> pick two listings, put them on the front and back cards
//   2. User votes       -> save the vote, show the community result and a "Next listing" button
//   3. User clicks Next -> shuffle animation: the front card goes behind, the back card
//      (or Skip)           comes forward, then the two cards swap roles
//   4. Drawing helpers  -> fill a card, show the buttons, update the "left to rate" count
//   5. Choosing helpers -> find unrated listings, pick a random one
//
// Two card elements are reused for every listing: the FRONT card is the one you vote on,
// and the BACK card peeks out behind it with the next listing.
//
// Uses LISTINGS (listings.js), helpers like getStats and loadRatings (common.js),
// and animateShuffle / prefersReducedMotion (deck-animation.js).


// ============================================================
// Page elements and state
// ============================================================

const deck = byId("deck");
const doneScreen = byId("rate-done");     // "You've rated everything" message
const voteArea = byId("vote-area");       // Worth it / Scam / Skip buttons
const resultPanel = byId("rate-result");  // shown after voting
const skipButton = byId("skip-btn");
const nextButton = byId("next-btn");

// The two card elements. They trade places after every shuffle.
let frontCard = byId("card-a");
let backCard = byId("card-b");

let ratings = loadRatings();
let current = null;          // listing on the front card
let upcoming = null;         // listing on the back card
let finishShuffle = null;    // while a shuffle is playing: a function that ends it early


// ============================================================
// Start: runs when the page opens
// ============================================================

startDeck();
setCardRoles();
render();

// Worth it / Scam buttons
document.querySelectorAll("[data-vote]").forEach(function (button) {
  button.addEventListener("click", function () {
    vote(button.dataset.vote);
  });
});

// Skip and Next listing both move to the next card
skipButton.addEventListener("click", shuffleNext);
nextButton.addEventListener("click", shuffleNext);

// "Clear my ratings" on the all-done screen
byId("reset-btn").addEventListener("click", clearRatings);


// ============================================================
// Step 1: set up the deck
// ============================================================

// Put a random listing on the front card and another behind it.
function startDeck() {
  current = pickRandomExcept(null);
  upcoming = current ? pickRandomExcept(current) : null;
}

// Draw the page as it is right now, with no animation.
// Used when the page opens, after "Clear my ratings", and when animations are off.
function render() {
  updateCount();

  // Nothing left to rate: show the "all done" screen.
  if (!current) {
    deck.hidden = true;
    voteArea.hidden = true;
    resultPanel.hidden = true;
    doneScreen.hidden = false;
    return;
  }

  doneScreen.hidden = true;
  deck.hidden = false;
  fillCard(frontCard, current);
  fillCard(backCard, upcoming);
  showVoteButtons();
}


// ============================================================
// Step 2: the user votes
// ============================================================

// Save the vote and show the community result.
function vote(choice) {
  ratings[current.id] = choice;
  saveRatings(ratings);

  // Community totals, including the vote that was just cast.
  const stats = getStats(current, choice);
  const text = verdictText(stats);

  byId("result-vote").textContent = "You voted " + voteLabel(choice);
  byId("result-votes").textContent = "Community results · " + stats.total.toLocaleString() + " votes";

  // The result bar is already in rate.html; just set the widths.
  byId("bar-worth").style.width = stats.worthPct + "%";
  byId("bar-scam").style.width = stats.scamPct + "%";
  byId("result-bar").setAttribute("aria-label", stats.worthPct + "% Worth It, " + stats.scamPct + "% Scam");
  byId("result-bar").classList.add("animate");

  byId("result-verdict").className = "verdict verdict-" + stats.verdict;
  byId("result-label").textContent = text.label;
  byId("result-pct").textContent = text.pct;

  // Swap the vote buttons for the result panel.
  voteArea.hidden = true;
  resultPanel.hidden = false;
  if (unratedListings().length > 0) {
    nextButton.textContent = "Next listing";
  } else {
    nextButton.textContent = "Finish";
  }
  updateCount();
  nextButton.focus();
}


// ============================================================
// Step 3: move to the next card (Next listing or Skip)
// ============================================================
// This part decides which listing goes on which card.
// The animation itself is animateShuffle() in js/rate/deck-animation.js.

function shuffleNext() {
  // If the user clicks again before the last shuffle finished, end that one now.
  if (finishShuffle) {
    finishShuffle();
  }

  const next = pickNext();

  // No animation if there's nothing next, the user turned animations off,
  // or the deck isn't visible. Just redraw.
  if (!next || prefersReducedMotion() || deck.hidden) {
    current = next;
    upcoming = next ? pickRandomExcept(next) : null;
    render();
    return;
  }

  const outgoing = frontCard;   // card leaving
  const incoming = backCard;    // card coming forward

  // Move to the next listing and put it on the incoming card.
  current = next;
  upcoming = pickRandomExcept(next);
  fillCard(incoming, next);
  updateCount();
  showVoteButtons();   // the buttons are ready as soon as the next card starts moving

  // Play the shuffle. If nothing is left to put behind, the outgoing card fades away.
  const nothingBehind = !upcoming;
  finishShuffle = animateShuffle(outgoing, incoming, nothingBehind, function () {
    // Shuffle done: the cards have traded places on screen, so swap which element
    // is front and back, and put the following listing on the new back card.
    finishShuffle = null;
    frontCard = incoming;
    backCard = outgoing;
    setCardRoles();
    fillCard(backCard, upcoming);
  });
}

// "Clear my ratings": forget every vote and start the deck over.
function clearRatings() {
  if (finishShuffle) {
    finishShuffle();
  }
  ratings = {};
  saveRatings(ratings);
  startDeck();
  render();
}


// ============================================================
// Step 4: drawing helpers
// ============================================================

// Put a listing's photo, icon, name and description on a card element.
// Hides the card if there's no listing for it.
function fillCard(card, listing) {
  card.hidden = !listing;
  if (!listing) {
    return;
  }
  showInside(card.querySelector(".deck-photo"), buildCardPhoto(listing));
  showInside(card.querySelector(".deck-icon"), buildIconTile(listing.category));
  card.querySelector(".deck-category").textContent = categoryLine(listing);
  card.querySelector(".deck-name").textContent = listing.name;
  card.querySelector(".deck-blurb").textContent = listing.blurb;
}

// Give each card the CSS class for its position, and make the back card
// unclickable and invisible to screen readers (`inert`).
function setCardRoles() {
  frontCard.className = "deck-card deck-front";
  backCard.className = "deck-card deck-back";

  frontCard.removeAttribute("aria-hidden");
  frontCard.inert = false;

  backCard.setAttribute("aria-hidden", "true");
  backCard.inert = true;
}

// Show the vote buttons and hide the result panel.
// Skip is hidden when there's nothing else to skip to.
function showVoteButtons() {
  resultPanel.hidden = true;
  voteArea.hidden = false;
  skipButton.hidden = unratedListings().length < 2;
}

// "12 of 34 listings left to rate"
function updateCount() {
  const left = unratedListings().length;
  if (left > 0) {
    byId("rate-count").textContent = left + " of " + LISTINGS.length + " listings left to rate";
  } else {
    byId("rate-count").textContent = "All " + LISTINGS.length + " listings rated";
  }
}


// ============================================================
// Step 5: choosing helpers
// ============================================================

// The next listing to show: the one already waiting on the back card if it's still
// unrated, otherwise a random one.
function pickNext() {
  if (upcoming && !ratings[upcoming.id]) {
    return upcoming;
  }
  return pickRandomExcept(current);
}

// A random unrated listing that isn't `skip`.
function pickRandomExcept(skip) {
  const choices = unratedListings().filter(function (listing) {
    return !skip || listing.id !== skip.id;
  });
  return randomItem(choices);
}

// Listings the user hasn't voted on yet.
function unratedListings() {
  return LISTINGS.filter(function (listing) {
    return !ratings[listing.id];
  });
}
