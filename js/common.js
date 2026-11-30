// common.js: shared helpers used by every page that shows listings.
//
// Laid out from the big ideas down to the small helpers:
//   1. Saved votes      -> loadRatings / saveRatings (localStorage)
//   2. Vote math        -> getStats (percentages + verdict), verdictText
//   3. Listing card     -> buildListingCard, and the pieces it's made from:
//                          photo, icon tile, verdict bar, verdict chip
//   4. Text helpers     -> link, price and "Burger · $5.75" line
//   5. Small helpers    -> byId, voteLabel, otherVote, randomItem, showInside
//   6. Google sign-in   -> decodeGoogleCredential (reads the user's info from Google's token)
//
// Load order on each page:
//   1. database/listings.js  (the LISTINGS array and STORAGE_KEY)
//   2. js/common.js          (this file)
//   3. js/<page>/<page>.js   (the page's own code, e.g. js/home/home.js)
//
// A listing is a plain object like:
//   { id, name, category, price, blurb, worth, scam, image }
// where `worth` and `scam` are the community vote counts.


// ============================================================
// 1. Saved votes (localStorage)
// ============================================================
// Votes are saved in the browser as one object that maps listing id -> vote, e.g.
//   { "18": "worth", "35": "scam" }
// under the key STORAGE_KEY (defined in listings.js).

function loadRatings() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return JSON.parse(saved) || {};
  } catch (error) {
    // Storage is blocked or the saved data is broken: start with no votes.
    return {};
  }
}

function saveRatings(ratings) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(ratings));
  } catch (error) {
    // Storage is blocked: votes only last until the page is closed.
  }
}


// ============================================================
// 2. Vote math and verdicts
// ============================================================
// The same rule is used on every page:
//   60% or more Worth it  -> "Worth it"
//   40% or less Worth it  -> "Scam"
//   anything in between   -> "Split decision"

// Works out the vote totals and verdict for a listing.
// `myVote` ("worth", "scam" or undefined) is added on top of the community counts.
function getStats(listing, myVote) {
  let worth = listing.worth;
  let scam = listing.scam;
  if (myVote === "worth") worth = worth + 1;
  if (myVote === "scam") scam = scam + 1;

  const total = worth + scam;

  let worthPct = 0;
  let scamPct = 0;
  if (total > 0) {
    worthPct = Math.round((worth / total) * 100);
    scamPct = 100 - worthPct;
  }

  let verdict = "split";
  if (worthPct >= 60) {
    verdict = "worth";
  } else if (worthPct <= 40) {
    verdict = "scam";
  }

  return { worth, scam, total, worthPct, scamPct, verdict };
}

// The words to show for a verdict, e.g. { label: "Worth it", pct: "79%" }.
function verdictText(stats) {
  if (stats.verdict === "worth") {
    return { label: "Worth it", pct: stats.worthPct + "%" };
  }
  if (stats.verdict === "scam") {
    return { label: "Scam", pct: stats.scamPct + "%" };
  }
  return { label: "Split decision", pct: stats.worthPct + "% / " + stats.scamPct + "%" };
}


// ============================================================
// 3. Listing card and its pieces
// ============================================================
// These functions create HTML elements with document.createElement and return them,
// so each page can drop them wherever it needs.

// One listing card, used on the home page (Popular) and the search page.
// `myVote` is "worth", "scam" or undefined. It only changes the line at the bottom.
//
// Card layout, top to bottom:
//   photo                                       <- buildCardPhoto
//   icon + name + "Burger · $5.75 · 1,234 votes" <- buildIconTile
//   short description
//   verdict bar                                 <- buildVerdictBar
//   verdict chip                                <- buildVerdictChip
//   "You voted ..." or a "Rate it" button
function buildListingCard(listing, myVote) {
  const stats = getStats(listing);

  const card = document.createElement("article");
  card.className = "listing-card";

  // Photo
  const photo = buildCardPhoto(listing);
  if (photo) {
    card.append(photo);
  }

  // Icon, name and category line
  const top = document.createElement("div");
  top.className = "card-top";

  const heading = document.createElement("div");

  const title = document.createElement("h3");
  const link = document.createElement("a");
  link.href = listingHref(listing);
  link.textContent = listing.name;
  title.append(link);

  const meta = document.createElement("p");
  meta.className = "listing-meta";
  meta.textContent = categoryLine(listing) + " · " + stats.total.toLocaleString() + " votes";

  heading.append(title, meta);

  // The big photo is already on top, so the small tile just shows the category icon.
  top.append(buildIconTile(listing.category), heading);

  // Description
  const blurb = document.createElement("p");
  blurb.className = "card-blurb";
  blurb.textContent = listing.blurb;

  // Bottom line: your vote, or a "Rate it" button
  const foot = document.createElement("div");
  foot.className = "card-foot";

  if (myVote) {
    const voted = document.createElement("p");
    voted.className = "card-voted";
    voted.textContent = "You voted " + voteLabel(myVote);
    foot.append(voted);
  } else {
    // Looks like a button, but the whole card is already a link,
    // so it's hidden from screen readers and keyboard tabbing.
    const rateButton = document.createElement("span");
    rateButton.className = "btn btn-small card-rate";
    rateButton.setAttribute("aria-hidden", "true");
    rateButton.textContent = "Rate it";
    foot.append(rateButton);
  }

  card.append(top, blurb, buildVerdictBar(stats), buildVerdictChip(stats), foot);
  return card;
}

// Big photo shown across the top of a card.
// Returns null if the listing has no photo. Removes itself if the photo fails to load.
function buildCardPhoto(listing) {
  if (!listing.image) {
    return null;
  }

  const frame = document.createElement("div");
  frame.className = "card-photo";

  const img = document.createElement("img");
  img.alt = "";                    // decorative: the listing name is right below it
  img.loading = "lazy";            // don't download it until it's about to scroll into view
  img.src = listing.image;
  img.addEventListener("error", function () {
    frame.remove();
  }, { once: true });

  frame.append(img);
  return frame;
}

// Small square tile shown next to a listing's name.
// Shows the listing's photo if `image` is given, otherwise the category icon.
// It's decorative (the name is always next to it), so screen readers skip it.
function buildIconTile(category, image) {
  const tile = document.createElement("span");
  tile.className = "icon-tile";
  tile.setAttribute("aria-hidden", "true");

  const icon = document.createElement("i");
  icon.className = "ph-bold " + (CATEGORY_ICONS[category] || "ph-tag");

  if (!image) {
    tile.append(icon);
    return tile;
  }

  const img = document.createElement("img");
  img.alt = "";
  img.loading = "lazy";
  img.src = image;
  tile.classList.add("has-photo");
  tile.append(img);

  // If the photo is missing or broken, swap in the icon instead.
  img.addEventListener("error", function () {
    tile.classList.remove("has-photo");
    img.replaceWith(icon);
  }, { once: true });

  return tile;
}

// Phosphor icon class for each category (used by buildIconTile).
// Unknown categories get a generic tag icon.
const CATEGORY_ICONS = {
  "Burger": "ph-hamburger",
  "Sandwich": "ph-fish",
  "Side": "ph-bowl-food",
  "Chicken": "ph-bowl-food",
  "Dessert": "ph-ice-cream",
  "Breakfast": "ph-egg",
  "Mexican": "ph-pepper",
  "Drink": "ph-pint-glass",
  "Hot dog": "ph-fork-knife",     // the icon font has no hot dog icon
  "Appetizer": "ph-fork-knife",
  "Product": "ph-package",
  "Restaurant": "ph-fork-knife"
};

// Green/red bar showing the Worth it % and Scam %.
function buildVerdictBar(stats) {
  const bar = document.createElement("div");
  bar.className = "verdict-bar";
  bar.setAttribute("role", "img");
  bar.setAttribute("aria-label", stats.worthPct + "% Worth It, " + stats.scamPct + "% Scam");

  const worthPart = document.createElement("span");
  worthPart.className = "bar-worth";
  worthPart.style.width = stats.worthPct + "%";

  const scamPart = document.createElement("span");
  scamPart.className = "bar-scam";
  scamPart.style.width = stats.scamPct + "%";

  bar.append(worthPart, scamPart);
  return bar;
}

// Colored verdict label, e.g. "Worth it   79%".
function buildVerdictChip(stats) {
  const text = verdictText(stats);

  const chip = document.createElement("p");
  chip.className = "verdict verdict-" + stats.verdict;   // CSS colors it green, red or gray

  const label = document.createElement("span");
  label.textContent = text.label;

  const pct = document.createElement("span");
  pct.textContent = text.pct;

  chip.append(label, pct);
  return chip;
}


// ============================================================
// 4. Text helpers
// ============================================================

// Link to a listing's page, e.g. "listing.html?id=18"
function listingHref(listing) {
  return "listing.html?id=" + encodeURIComponent(listing.id);
}

// The line under a listing's name, e.g. "Burger · $5.75" (or just "Burger" with no price).
function categoryLine(listing) {
  const price = formatPrice(listing);
  if (price === "") {
    return listing.category;
  }
  return listing.category + " · " + price;
}

// "$5.75", or "" when the listing has no price.
function formatPrice(listing) {
  if (typeof listing.price !== "number") {
    return "";
  }
  return "$" + listing.price.toFixed(2);
}


// ============================================================
// 5. Small helpers
// ============================================================

// Shortcut for document.getElementById.
function byId(id) {
  return document.getElementById(id);
}

// "worth" -> "Worth it", "scam" -> "Scam"
function voteLabel(choice) {
  if (choice === "worth") {
    return "Worth it";
  }
  return "Scam";
}

// The opposite vote: "worth" -> "scam", "scam" -> "worth"
function otherVote(choice) {
  if (choice === "worth") {
    return "scam";
  }
  return "worth";
}

// Pick a random item from an array, or null if the array is empty.
function randomItem(items) {
  if (items.length === 0) {
    return null;
  }
  const index = Math.floor(Math.random() * items.length);
  return items[index];
}

// Put `element` inside `container`, replacing whatever was there.
// If `element` is null, the container is just emptied.
function showInside(container, element) {
  container.replaceChildren();
  if (element) {
    container.append(element);
  }
}


// ============================================================
// 6. Google sign-in token
// ============================================================

// Reads the user's info out of the token Google sends back after sign-in.
// Used by the Profile page and the Sign in page.
//
// The token is a JWT: three Base64 parts separated by dots
//   header.payload.signature
// The middle part (payload) is JSON with the user's name, email, picture and id.
//
// Note: this only READS the token. It doesn't check Google's signature, which is
// fine for showing a name on the page, but a real app would verify the token on a
// server before trusting it.
function decodeGoogleCredential(credential) {
  // 1. Take the middle part of "header.payload.signature".
  const payload = credential.split(".")[1];

  // 2. JWTs use "URL-safe" Base64 (- and _ instead of + and /). Convert it to
  //    normal Base64 so the browser's atob() function can decode it.
  const base64 = payload.replace(/-/g, "+").replace(/_/g, "/");

  // 3. Decode the Base64 into bytes.
  const bytes = atob(base64);

  // 4. Turn those bytes back into text. Going through percent-encoding
  //    ("%e2%82%ac") and decodeURIComponent makes accented letters and other
  //    non-English characters in names come out correctly.
  let percentEncoded = "";
  for (let i = 0; i < bytes.length; i++) {
    const hex = bytes.charCodeAt(i).toString(16).padStart(2, "0");
    percentEncoded = percentEncoded + "%" + hex;
  }
  const json = decodeURIComponent(percentEncoded);

  // 5. Parse the JSON text into an object, e.g. { name: "...", email: "...", ... }
  return JSON.parse(json);
}
