// home.js: the home page.
//
// The flow, in the order this file is laid out:
//   1. "Try one now" card -> show a random unrated listing, vote on it, try another
//   2. Popular listings   -> the 6 listings with the most votes
//   3. Recently added     -> the 4 newest listings
//
// Uses LISTINGS (listings.js) and helpers like getStats and buildListingCard (common.js).


// ============================================================
// Page state
// ============================================================

const ratings = loadRatings();
let featured = null;   // the listing on the "Try one now" card


// ============================================================
// Start: runs when the page opens
// ============================================================

featured = pickFeatured(null);
showFeatured();
showPopular();
showRecent();

// Worth it / Scam buttons on the "Try one now" card
document.querySelectorAll("#hero-stamps [data-vote]").forEach(function (button) {
  button.addEventListener("click", function () {
    voteFeatured(button.dataset.vote);
  });
});

// "Try another" button
byId("hero-another").addEventListener("click", function () {
  featured = pickFeatured(featured);
  showFeatured();
});


// ============================================================
// 1. "Try one now" card
// ============================================================

// Fill the card with the featured listing, or show "You've rated every listing".
function showFeatured() {
  byId("hero-card").hidden = !featured;
  byId("hero-done").hidden = !!featured;

  if (!featured) {
    return;
  }

  showInside(byId("hero-photo"), buildCardPhoto(featured));
  showInside(byId("hero-icon"), buildIconTile(featured.category));
  byId("hero-name").textContent = featured.name;
  byId("hero-meta").textContent = categoryLine(featured);
  byId("hero-blurb").textContent = featured.blurb;

  // Show the vote buttons, hide the result from the last vote.
  byId("hero-stamps").hidden = false;
  byId("hero-result").hidden = true;
}

// Save the vote, then swap the buttons for the community result.
function voteFeatured(choice) {
  ratings[featured.id] = choice;
  saveRatings(ratings);

  const stats = getStats(featured, choice);

  byId("hero-result-vote").textContent = "You voted " + voteLabel(choice);

  const bar = buildVerdictBar(stats);
  bar.classList.add("animate");    // the bar grows in (CSS animation)
  byId("hero-result-stats").replaceChildren(bar, buildVerdictChip(stats));

  byId("hero-stamps").hidden = true;
  byId("hero-result").hidden = false;

  // Only offer "Try another" if there's another unrated listing.
  byId("hero-another").hidden = !pickFeatured(featured);
  byId("hero-another").focus();
}

// Pick a random listing the user hasn't voted on yet.
// `skip` is a listing to leave out (so "Try another" never shows the same one again).
function pickFeatured(skip) {
  const choices = LISTINGS.filter(function (listing) {
    const alreadyRated = ratings[listing.id];
    const isSkipped = skip && listing.id === skip.id;
    return !alreadyRated && !isSkipped;
  });
  return randomItem(choices);
}


// ============================================================
// 2. Popular listings: most votes first, top 6
// ============================================================

function showPopular() {
  // .slice() makes a copy, so sorting doesn't change the order of LISTINGS itself.
  const popular = LISTINGS.slice()
    .sort(function (a, b) {
      const aVotes = a.worth + a.scam;
      const bVotes = b.worth + b.scam;
      return bVotes - aVotes;
    })
    .slice(0, 6);

  const grid = byId("popular-grid");
  grid.replaceChildren();

  popular.forEach(function (listing, index) {
    const card = buildListingCard(listing, ratings[listing.id]);
    card.classList.add("fade-up");             // cards fade in one after another,
    card.style.setProperty("--i", index);      // --i sets each card's delay in the CSS
    grid.append(card);
  });
}


// ============================================================
// 3. Recently added: highest ids are the newest, top 4
// ============================================================

function showRecent() {
  const recent = LISTINGS.slice()
    .sort(function (a, b) {
      return b.id - a.id;
    })
    .slice(0, 4);

  const list = byId("recent-list");
  list.replaceChildren();

  recent.forEach(function (listing) {
    list.append(buildRecentRow(listing));
  });
}

// One row: icon, name, category line, verdict, and a "Rate it" or "View" button.
function buildRecentRow(listing) {
  const alreadyRated = ratings[listing.id];

  // Name and category line
  const info = document.createElement("div");
  info.className = "recent-info";

  const link = document.createElement("a");
  link.href = listingHref(listing);
  link.textContent = listing.name;

  const meta = document.createElement("p");
  meta.className = "listing-meta";
  meta.textContent = categoryLine(listing);

  info.append(link, meta);

  // "View" if you've rated it, otherwise "Rate it"
  const action = document.createElement("a");
  action.className = "btn btn-small";
  action.href = listingHref(listing);
  if (alreadyRated) {
    action.textContent = "View";
    action.setAttribute("aria-label", "View " + listing.name);
  } else {
    action.textContent = "Rate it";
    action.setAttribute("aria-label", "Rate " + listing.name);
  }

  const row = document.createElement("li");
  row.append(
    buildIconTile(listing.category, listing.image),
    info,
    buildVerdictChip(getStats(listing)),
    action
  );
  return row;
}
