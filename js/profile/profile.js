// profile.js: the Profile page.
//
// The flow, in the order this file is laid out:
//   1. Page opens    -> draw your ratings and the sign-in box
//   2. Your ratings  -> stat tiles, the list of your votes, filters, change/remove a vote
//   3. Sign-in box   -> "Sign in with Google" button -> Google signs you in ->
//                       your photo, name, email and a Sign out button
//
// Uses LISTINGS (listings.js) and helpers like getStats and
// decodeGoogleCredential (common.js).


// ============================================================
// Page elements and state
// ============================================================

const voteList = byId("vote-list");
const filterButtons = document.querySelectorAll("[data-filter]");

let ratings = loadRatings();
let filter = "all";    // which votes to list: "all", "worth" or "scam"

// Who is signed in with Google, or null. Only kept in memory, so reloading the page
// signs you out. Looks like { sub, name, email, picture }.
let currentUser = null;

// Google sign-in client ID, from Google Cloud. It only works on the web addresses
// registered there (the GitHub Pages site and localhost).
const CLIENT_ID = "943172599710-h0sdcf947048ntnjkm2mucfn8bc6027t.apps.googleusercontent.com";


// ============================================================
// 1. Start: runs when the page opens
// ============================================================

render();
renderBanner();

// Google's script loads in the background, so draw the sign-in box again once
// everything has loaded. This makes sure the Google button appears.
window.addEventListener("load", renderBanner);

// All / Worth it / Scam filter buttons
filterButtons.forEach(function (button) {
  button.addEventListener("click", function () {
    filter = button.dataset.filter;
    render();
  });
});

// "Clear all ratings" button
byId("clear-btn").addEventListener("click", clearAllRatings);


// ============================================================
// 2. Your ratings
// ============================================================

// Redraw the stats and the list of votes.
function render() {
  renderStats();

  const rated = ratedListings();

  // No votes yet: show the empty message instead of the list.
  byId("profile-empty").hidden = rated.length > 0;
  byId("profile-list-section").hidden = rated.length === 0;
  byId("stat-row").hidden = false;
  if (rated.length === 0) {
    return;
  }

  // Highlight the selected filter button (All / Worth it / Scam).
  filterButtons.forEach(function (button) {
    const isSelected = button.dataset.filter === filter;
    button.setAttribute("aria-pressed", String(isSelected));
    button.classList.toggle("btn-primary", isSelected);
  });

  // Only the votes that match the filter.
  const shown = rated.filter(function (listing) {
    return filter === "all" || ratings[listing.id] === filter;
  });

  voteList.replaceChildren();

  if (shown.length === 0) {
    const empty = document.createElement("li");
    empty.className = "vote-empty";
    empty.textContent = "No " + voteLabel(filter).toLowerCase() + " votes yet.";
    voteList.append(empty);
    return;
  }

  shown.forEach(function (listing) {
    voteList.append(buildVoteRow(listing));
  });
}

// Fill in the four stat tiles: Rated, Worth it, Scam and Match the crowd.
function renderStats() {
  const rated = ratedListings();

  let worthCount = 0;
  let scamCount = 0;
  let agreeCount = 0;   // votes that match the crowd's side

  rated.forEach(function (listing) {
    const myVote = ratings[listing.id];
    if (myVote === "worth") worthCount++;
    if (myVote === "scam") scamCount++;
    if (myVote === crowdSide(listing)) agreeCount++;
  });

  byId("stat-total").textContent = rated.length;
  byId("stat-worth").textContent = worthCount;
  byId("stat-scam").textContent = scamCount;

  // "Match the crowd" as a percentage, or a dash before any votes.
  if (rated.length > 0) {
    byId("stat-agree").textContent = Math.round((agreeCount / rated.length) * 100) + "%";
  } else {
    byId("stat-agree").textContent = "–";
  }

  // Line under the "Your ratings" heading.
  if (rated.length > 0) {
    byId("profile-summary").textContent = rated.length + " of " + LISTINGS.length + " listings rated";
  } else {
    byId("profile-summary").textContent = "You haven't rated anything yet";
  }
}

// One row in the "Your votes" list:
//   [photo]  Name                                    [WORTH IT]
//            Burger · $4.19 · Community: 79% ...     [Change to Scam] [Remove]
//            verdict bar
function buildVoteRow(listing) {
  const myVote = ratings[listing.id];
  const other = otherVote(myVote);
  const stats = getStats(listing, myVote);

  // Left side: name, details and verdict bar
  const info = document.createElement("div");
  info.className = "vote-info";

  const name = document.createElement("a");
  name.href = listingHref(listing);
  name.textContent = listing.name;

  const meta = document.createElement("p");
  meta.className = "listing-meta";
  meta.textContent = categoryLine(listing) +
    " · Community: " + stats.worthPct + "% Worth it, " + stats.scamPct + "% Scam";

  info.append(name, meta, buildVerdictBar(stats));

  // Right side: your vote and the buttons
  const side = document.createElement("div");
  side.className = "vote-side";

  const badge = document.createElement("p");
  badge.className = "vote-badge vote-badge-" + myVote;
  badge.textContent = voteLabel(myVote);

  const changeButton = document.createElement("button");
  changeButton.type = "button";
  changeButton.className = "btn btn-small";
  changeButton.textContent = "Change to " + voteLabel(other);
  changeButton.addEventListener("click", function () {
    changeVote(listing, other);
  });

  const removeButton = document.createElement("button");
  removeButton.type = "button";
  removeButton.className = "btn btn-small btn-danger";
  removeButton.textContent = "Remove";
  removeButton.setAttribute("aria-label", "Remove your vote on " + listing.name);
  removeButton.addEventListener("click", function () {
    removeVote(listing);
  });

  const actions = document.createElement("div");
  actions.className = "vote-actions";
  actions.append(changeButton, removeButton);

  side.append(badge, actions);

  const row = document.createElement("li");
  row.className = "vote-item";
  row.append(buildIconTile(listing.category, listing.image), info, side);
  return row;
}

// "Change to ..." button on a row
function changeVote(listing, newVote) {
  ratings[listing.id] = newVote;
  saveRatings(ratings);
  render();
}

// "Remove" button on a row
function removeVote(listing) {
  delete ratings[listing.id];
  saveRatings(ratings);
  render();
}

// "Clear all ratings" button
function clearAllRatings() {
  if (!confirm("Clear all of your ratings? This can't be undone.")) {
    return;
  }
  ratings = {};
  saveRatings(ratings);
  filter = "all";
  render();
}

// The listings the user has voted on.
function ratedListings() {
  return LISTINGS.filter(function (listing) {
    return ratings[listing.id];
  });
}

// Which side most of the community picked (not counting this user's vote).
function crowdSide(listing) {
  if (listing.worth >= listing.scam) {
    return "worth";
  }
  return "scam";
}


// ============================================================
// 3. Sign-in box (Google Sign-In)
// ============================================================
// Uses Google Identity Services, loaded in profile.html from
// https://accounts.google.com/gsi/client.
//
// Order of events:
//   renderBanner -> showSignedOut (draws the Google button)
//   user signs in with Google -> Google calls handleCredentialResponse
//   handleCredentialResponse -> saves the user -> renderBanner -> showSignedIn

// Draw the sign-in box: a Google button when signed out, the user's info when signed in.
function renderBanner() {
  const banner = byId("profile-banner");
  banner.replaceChildren();

  if (currentUser) {
    showSignedIn(banner, currentUser);
  } else {
    showSignedOut(banner);
  }
}

// Signed out: user icon, heading and the "Sign in with Google" button.
function showSignedOut(banner) {
  const icon = buildIconTile("");
  icon.classList.add("icon-tile-lg");
  icon.firstChild.className = "ph-bold ph-user-circle";

  const heading = document.createElement("p");
  heading.className = "banner-heading";
  heading.textContent = "Sign in to see your profile";

  const buttonSpot = document.createElement("div");
  buttonSpot.className = "banner-signin";

  banner.append(icon, heading, buttonSpot);

  // Google's script loads in the background. If it isn't ready yet, skip the button
  // for now; renderBanner runs again once the page has fully loaded (see Start).
  const googleReady = window.google && google.accounts && google.accounts.id;
  if (!googleReady) {
    return;
  }

  google.accounts.id.initialize({
    client_id: CLIENT_ID,
    callback: handleCredentialResponse     // what to run after sign-in
  });
  google.accounts.id.renderButton(buttonSpot, { theme: "outline", size: "large" });
}

// Google calls this after the user signs in.
// `response.credential` is a token (JWT) with the user's details inside.
function handleCredentialResponse(response) {
  const payload = decodeGoogleCredential(response.credential);
  currentUser = {
    sub: payload.sub,          // Google's unique id for the account
    name: payload.name,
    email: payload.email,
    picture: payload.picture
  };
  renderBanner();
}

// Signed in: profile picture, name, email and a Sign out button.
function showSignedIn(banner, user) {
  const avatar = document.createElement("img");
  avatar.className = "banner-avatar";
  avatar.alt = "";
  avatar.referrerPolicy = "no-referrer";   // Google's photo links refuse some referrers
  avatar.src = user.picture || "images/BlankUser.png";
  avatar.addEventListener("error", function () {
    avatar.src = "images/BlankUser.png";   // fallback if the photo won't load
  }, { once: true });

  const name = document.createElement("p");
  name.className = "banner-name";
  name.textContent = user.name;

  const email = document.createElement("p");
  email.className = "banner-email";
  email.textContent = user.email;

  const signOutButton = document.createElement("button");
  signOutButton.type = "button";
  signOutButton.className = "btn btn-small banner-signout";
  signOutButton.textContent = "Sign out";
  signOutButton.addEventListener("click", function () {
    currentUser = null;
    renderBanner();
  });

  banner.append(avatar, name, email, signOutButton);
}
