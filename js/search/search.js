// search.js: the Search page.
//
// The flow, in the order this file is laid out:
//   1. Page opens        -> fill the Category dropdown, read ?q= from the address bar, show results
//   2. Show results      -> filter the listings, sort them, draw a card for each one
//   3. Filtering         -> search text, category and verdict
//   4. Sorting           -> most votes, Worth it %, Scam %, name or price
//   5. Address bar       -> keep ?q= in the URL so a search can be bookmarked
//
// Results update every time you type or change a dropdown.
//
// Uses LISTINGS (listings.js) and helpers like getStats and buildListingCard (common.js).


// ============================================================
// Page elements and state
// ============================================================

const searchInput = byId("search-input");
const categorySelect = byId("category-select");
const verdictSelect = byId("verdict-select");
const sortSelect = byId("sort-select");
const resultsGrid = byId("results");
const noResults = byId("no-results");

const ratings = loadRatings();


// ============================================================
// Start: runs when the page opens
// ============================================================

fillCategoryDropdown();

// The home page search box sends people here as search.html?q=...
searchInput.value = new URLSearchParams(location.search).get("q") || "";
render();

// Update results on every keystroke.
searchInput.addEventListener("input", function () {
  updateAddressBar();
  render();
});

// Update results when any dropdown changes.
categorySelect.addEventListener("change", render);
verdictSelect.addEventListener("change", render);
sortSelect.addEventListener("change", render);

// Pressing Enter in the search box: stay on this page instead of reloading it.
byId("search-form").addEventListener("submit", function (event) {
  event.preventDefault();
  updateAddressBar();
  render();
});

// "Clear filters" button
byId("reset-filters").addEventListener("click", clearFilters);


// ============================================================
// 1. Category dropdown
// ============================================================

// Build the list of categories from the data, so new categories show up automatically.
function fillCategoryDropdown() {
  const categories = [];
  LISTINGS.forEach(function (listing) {
    if (!categories.includes(listing.category)) {
      categories.push(listing.category);
    }
  });
  categories.sort();

  categories.forEach(function (category) {
    const option = document.createElement("option");
    option.value = category;
    option.textContent = category;
    categorySelect.append(option);
  });
}


// ============================================================
// 2. Show results
// ============================================================

function render() {
  const query = searchInput.value.trim();
  const category = categorySelect.value;
  const verdict = verdictSelect.value;
  const sort = sortSelect.value;

  // Filter (step 3), then sort (step 4).
  const found = LISTINGS.filter(function (listing) {
    return passesFilters(listing, query, category, verdict);
  });

  found.sort(function (a, b) {
    return compareListings(a, b, sort);
  });

  // Draw a card for each match.
  resultsGrid.replaceChildren();
  found.forEach(function (listing) {
    resultsGrid.append(buildListingCard(listing, ratings[listing.id]));
  });

  // Show "No results" when nothing matched.
  resultsGrid.hidden = found.length === 0;
  noResults.hidden = found.length > 0;

  // Count line, e.g. '3 results for "taco"' or '34 listings'.
  let countText;
  if (query) {
    const word = found.length === 1 ? "result" : "results";
    countText = found.length + " " + word + " for “" + query + "”";
  } else {
    const word = found.length === 1 ? "listing" : "listings";
    countText = found.length + " " + word;
  }
  byId("result-count").textContent = countText;
}

// "Clear filters": reset everything and show all listings.
function clearFilters() {
  searchInput.value = "";
  categorySelect.value = "all";
  verdictSelect.value = "all";
  sortSelect.value = "votes";
  updateAddressBar();
  render();
  searchInput.focus();
}


// ============================================================
// 3. Filtering
// ============================================================

// Is this listing allowed by all of the filters?
function passesFilters(listing, query, category, verdict) {
  if (!matchesSearch(listing, query)) return false;
  if (category !== "all" && listing.category !== category) return false;
  if (verdict !== "all" && getStats(listing).verdict !== verdict) return false;
  return true;
}

// Does this listing match the search text?
// Every word you type has to appear in the name, category or description.
// e.g. "taco bell" matches "Taco Bell Crunchwrap Supreme".
function matchesSearch(listing, query) {
  if (query === "") {
    return true;
  }
  const text = (listing.name + " " + listing.category + " " + listing.blurb).toLowerCase();
  const words = query.toLowerCase().split(/\s+/);   // split on spaces
  return words.every(function (word) {
    return text.includes(word);
  });
}


// ============================================================
// 4. Sorting
// ============================================================

// Compare two listings for the chosen sort order.
// A negative number puts `a` first, a positive number puts `b` first.
function compareListings(a, b, sort) {
  const statsA = getStats(a);
  const statsB = getStats(b);

  if (sort === "worth") {
    return statsB.worthPct - statsA.worthPct;      // highest Worth it % first
  }
  if (sort === "scam") {
    return statsB.scamPct - statsA.scamPct;        // highest Scam % first
  }
  if (sort === "name") {
    return a.name.localeCompare(b.name);           // A to Z
  }
  if (sort === "price-low") {
    return priceForSort(a, Infinity) - priceForSort(b, Infinity);
  }
  if (sort === "price-high") {
    return priceForSort(b, -Infinity) - priceForSort(a, -Infinity);
  }
  return statsB.total - statsA.total;              // default: most votes first
}

// A listing's price, or `fallback` if it has none.
// Infinity / -Infinity push listings without a price to the end of the list.
function priceForSort(listing, fallback) {
  if (typeof listing.price === "number") {
    return listing.price;
  }
  return fallback;
}


// ============================================================
// 5. Address bar
// ============================================================

// Keep the search text in the address bar (search.html?q=taco),
// so a search can be bookmarked or shared.
function updateAddressBar() {
  const query = searchInput.value.trim();
  let newUrl = location.pathname;
  if (query) {
    newUrl = "?q=" + encodeURIComponent(query);
  }
  try {
    history.replaceState(null, "", newUrl);   // change the URL without reloading the page
  } catch (error) {
    // Some setups (opening the file directly) block this. Searching still works.
  }
}
