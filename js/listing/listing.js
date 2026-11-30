// listing.js: the page for one listing, opened as listing.html?id=18
//
// The flow, in the order this file is laid out:
//   1. Page opens   -> find the listing from the ?id= in the address bar and show it
//   2. Show listing -> name, category, photo (with credit) and description
//   3. Verdict      -> the big percentage, the green/red bar, the vote counts
//   4. Voting       -> vote, change your vote, or remove it (each one redraws step 3)
//
// Uses LISTINGS (listings.js) and helpers like getStats and loadRatings (common.js).


// ============================================================
// Page state
// ============================================================

const ratings = loadRatings();

// Find the listing whose id is in the address bar (?id=18).
const wantedId = new URLSearchParams(location.search).get("id");
const listing = LISTINGS.find(function (item) {
  return String(item.id) === wantedId;
});


// ============================================================
// Start: runs when the page opens
// ============================================================

if (!listing) {
  showNotFound();
} else {
  showListing();
  render(true);

  // Worth it / Scam buttons
  document.querySelectorAll("#vote-stamps [data-vote]").forEach(function (button) {
    button.addEventListener("click", function () {
      castVote(button.dataset.vote);
      byId("mine-change").focus();    // keep keyboard focus in the vote area
    });
  });

  // "Change to ..." button
  byId("mine-change").addEventListener("click", function () {
    castVote(byId("mine-change").dataset.vote);
  });

  // "Remove my vote" button
  byId("mine-remove").addEventListener("click", function () {
    removeVote();
    document.querySelector("#vote-stamps [data-vote]").focus();
  });
}


// ============================================================
// 1. Listing not found (bad or missing ?id=)
// ============================================================

function showNotFound() {
  document.title = "Listing not found | Worth It or Scam?";
  byId("not-found").hidden = false;
}


// ============================================================
// 2. Show the listing
// ============================================================

function showListing() {
  document.title = listing.name + " | Worth It or Scam?";

  // Header: category icon, name and category line.
  // (The big photo is shown separately below, so the icon tile just shows the category.)
  showInside(byId("listing-icon"), buildIconTile(listing.category));
  byId("listing-icon").firstChild.classList.add("icon-tile-lg");
  byId("listing-name").textContent = listing.name;
  byId("listing-meta").textContent = categoryLine(listing);
  byId("listing-blurb").textContent = listing.blurb;

  showPhoto();
  byId("listing-view").hidden = false;
}

function showPhoto() {
  if (!listing.image) {
    return;
  }

  const img = byId("listing-photo-img");
  img.src = listing.image;
  img.alt = listing.name;
  img.addEventListener("error", function () {
    byId("listing-photo").hidden = true;    // broken photo: hide it
  }, { once: true });

  // Photo credit, e.g. "Photo: Evan-Amos · CC0" (only for listings that have one).
  if (listing.credit) {
    const credit = byId("listing-photo-credit");
    credit.append("Photo: " + listing.credit.author + " · ");

    if (listing.credit.url) {
      const link = document.createElement("a");
      link.href = listing.credit.url;
      link.target = "_blank";       // open in a new tab
      link.rel = "noopener";
      link.textContent = listing.credit.license;
      credit.append(link);
    } else {
      credit.append(listing.credit.license);
    }
  }

  byId("listing-photo").hidden = false;
}


// ============================================================
// 3. The verdict and vote area
// ============================================================

// Redraws everything that changes when the user votes.
// `animateBar` makes the verdict bar grow in.
function render(animateBar) {
  const myVote = ratings[listing.id];
  const stats = getStats(listing, myVote);
  const text = verdictText(stats);

  // Big headline, e.g. "79% Worth it", colored green or red (gray for split).
  const big = byId("big-pct");
  big.textContent = text.pct + " " + text.label;
  big.className = "big-pct";
  if (stats.verdict !== "split") {
    big.classList.add("is-" + stats.verdict);
  }

  // Verdict bar
  const bar = buildVerdictBar(stats);
  if (animateBar) {
    bar.classList.add("animate");
  }
  showInside(byId("bar-slot"), bar);

  // Vote counts
  byId("count-worth").textContent = stats.worth.toLocaleString();
  byId("count-scam").textContent = stats.scam.toLocaleString();
  byId("count-total").textContent = stats.total.toLocaleString();

  // Before voting: show the Worth it / Scam buttons.
  // After voting: show "You voted ..." with Change and Remove buttons.
  byId("vote-stamps").hidden = !!myVote;
  byId("vote-mine").hidden = !myVote;

  if (myVote) {
    const other = otherVote(myVote);
    byId("mine-line").textContent = "You voted " + voteLabel(myVote);
    byId("mine-change").textContent = "Change to " + voteLabel(other);
    byId("mine-change").dataset.vote = other;   // the Change button votes for the other side
  }
}


// ============================================================
// 4. Voting
// ============================================================

// Save a vote (also used by "Change to ...") and redraw.
function castVote(choice) {
  ratings[listing.id] = choice;
  saveRatings(ratings);
  render(true);
}

// Delete the vote and redraw.
function removeVote() {
  delete ratings[listing.id];
  saveRatings(ratings);
  render(false);
}
