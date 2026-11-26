// Listings shown across the site. Later these can come from a real data source.
//
// To add an item, copy one line and give it the next id. Fields:
//   id, name, category, blurb  - required
//   price                      - optional typical US price in dollars (varies by location)
//   worth, scam                - starting community vote counts
//   image                      - optional path to a photo in images/food/ (falls back to a category icon)
//   credit                     - optional { author, license, url } for the photo, shown on the listing page (url optional)
const LISTINGS = [
  // ---------- In-N-Out ----------
  {
    id: 11, name: "In-N-Out Animal Style Fries", category: "Side", price: 5.25,
    blurb: "Fries topped with melted cheese, spread and grilled onions. Off the secret menu.",
    worth: 1460, scam: 212,
    image: "images/food/innout-animal-fries.jpg"
  },
  {
    id: 12, name: "In-N-Out 3x3", category: "Burger", price: 8.15,
    blurb: "Three beef patties and three slices of cheese with lettuce, tomato and spread.",
    worth: 980, scam: 164,
    image: "images/food/innout-3x3.jpg"
  },
  {
    id: 13, name: "In-N-Out Neapolitan Shake", category: "Dessert", price: 3.45,
    blurb: "Chocolate, strawberry and vanilla shakes layered in one cup.",
    worth: 702, scam: 188,
    image: "images/food/innout-neapolitan-shake.jpg"
  },
  {
    id: 14, name: "In-N-Out Protein Style Burger", category: "Burger", price: 3.95,
    blurb: "Any burger wrapped in lettuce instead of a bun.",
    worth: 615, scam: 290,
    image: "images/food/innout-protein-style.jpg"
  },
  {
    id: 15, name: "In-N-Out Grilled Cheese", category: "Sandwich", price: 3.15,
    blurb: "Two slices of melted cheese on a toasted bun, no meat. Ask for it by name.",
    worth: 433, scam: 251,
    image: "images/food/innout-grilled-cheese.jpg"
  },

  // ---------- McDonald's ----------
  {
    id: 8, name: "McDonald's McFlurry", category: "Dessert", price: 4.49,
    blurb: "Soft-serve vanilla mixed with candy or cookie pieces. If the machine is working.",
    worth: 734, scam: 690,
    image: "images/food/mcd-mcflurry.png",
    credit: { author: "McDonald's", license: "Product photo" }
  },
  {
    id: 16, name: "McDonald's McChicken", category: "Chicken", price: 3.49,
    blurb: "Breaded chicken patty with shredded lettuce and mayo on a toasted bun.",
    worth: 1290, scam: 410,
    image: "images/food/mcd-mcchicken.jpg"
  },
  {
    id: 17, name: "McDonald's McCrispy", category: "Chicken", price: 6.79,
    blurb: "Crispy Southern-style chicken fillet with crinkle-cut pickles on a potato roll.",
    worth: 744, scam: 386,
    image: "images/food/mcd-mccrispy.jpg"
  },
  {
    id: 18, name: "McDonald's Double Cheeseburger", category: "Burger", price: 4.19,
    blurb: "Two beef patties, two slices of cheese, pickles, onions, ketchup and mustard.",
    worth: 1105, scam: 298,
    image: "images/food/mcd-double-cheeseburger.jpg"
  },
  {
    id: 19, name: "McDonald's Hash Browns", category: "Breakfast", price: 2.79,
    blurb: "A crispy, golden shredded-potato patty. Breakfast hours only.",
    worth: 1670, scam: 154,
    image: "images/food/mcd-hash-browns.jpg"
  },
  {
    id: 20, name: "McDonald's Hotcakes", category: "Breakfast", price: 5.29,
    blurb: "Three fluffy pancakes served with butter and syrup.",
    worth: 520, scam: 433,
    image: "images/food/mcd-hotcakes.jpg"
  },
  {
    id: 21, name: "McDonald's Sausage McMuffin with Egg", category: "Breakfast", price: 5.39,
    blurb: "Sausage patty, a fresh-cracked egg and American cheese on a toasted English muffin.",
    worth: 1188, scam: 240,
    image: "images/food/mcd-sausage-mcmuffin-egg.jpg"
  },
  {
    id: 22, name: "McDonald's Apple Pie", category: "Dessert", price: 2.19,
    blurb: "Baked lattice-crust pie filled with warm apple and cinnamon.",
    worth: 812, scam: 377,
    image: "images/food/mcd-apple-pie.jpg"
  },
  {
    id: 23, name: "McDonald's Shamrock Shake", category: "Dessert", price: 4.89,
    blurb: "Mint vanilla shake topped with whipped cream. Only around in spring.",
    worth: 690, scam: 515,
    image: "images/food/mcd-shamrock-shake.jpg"
  },

  // ---------- Chick-fil-A ----------
  // Prices from the Fullerton store's online menu (151 E Orangethorpe Ave), checked 2026-11-23.
  {
    id: 24, name: "Chick-fil-A Chicken Sandwich", category: "Chicken", price: 6.49,
    blurb: "Pressure-cooked breaded chicken breast with dill pickle chips on a toasted, buttered bun.",
    worth: 2140, scam: 188,
    image: "images/food/cfa-chicken-sandwich.jpg"
  },
  {
    id: 25, name: "Chick-fil-A Spicy Deluxe Sandwich", category: "Chicken", price: 7.89,
    blurb: "Spicy breaded chicken breast with pepper jack, lettuce, tomato and pickles.",
    worth: 1312, scam: 265,
    image: "images/food/cfa-spicy-deluxe.jpg"
  },
  {
    id: 26, name: "Chick-fil-A Nuggets (8 ct)", category: "Chicken", price: 6.59,
    blurb: "Bite-sized pieces of breaded chicken breast. Best with Chick-fil-A Sauce.",
    worth: 1875, scam: 230,
    image: "images/food/cfa-nuggets.jpg"
  },
  {
    id: 27, name: "Chick-fil-A Waffle Fries", category: "Side", price: 3.45,
    blurb: "Waffle-cut potatoes cooked in canola oil and sprinkled with sea salt.",
    worth: 1960, scam: 342,
    image: "images/food/cfa-waffle-fries.jpg"
  },
  {
    id: 28, name: "Chick-fil-A Mac & Cheese", category: "Side", price: 4.99,
    blurb: "Baked mac and cheese with a blend of cheeses. A medium is a small bowl.",
    worth: 744, scam: 531,
    image: "images/food/cfa-mac-cheese.jpg"
  },

  // ---------- Taco Bell ----------
  // Prices from the Fullerton store's online menu (301 E Commonwealth Ave), checked 2026-11-23.
  {
    id: 29, name: "Taco Bell Crunchwrap Supreme", category: "Mexican", price: 6.99,
    blurb: "Seasoned beef, nacho cheese, a crunchy tostada shell, sour cream, lettuce and tomato, grilled in a folded tortilla.",
    worth: 1720, scam: 296,
    image: "images/food/tb-crunchwrap.jpg"
  },
  {
    id: 30, name: "Taco Bell Mexican Pizza", category: "Mexican", price: 6.99,
    blurb: "Two crispy shells layered with beans and beef, topped with pizza sauce, cheese and tomatoes.",
    worth: 1344, scam: 402,
    image: "images/food/tb-mexican-pizza.jpg"
  },
  {
    id: 31, name: "Taco Bell Baja Blast", category: "Drink", price: 3.29,
    blurb: "Tropical lime Mountain Dew you can only get at Taco Bell.",
    worth: 1588, scam: 377,
    image: "images/food/tb-baja-blast.jpg"
  },
  {
    id: 32, name: "Taco Bell Cheesy Gordita Crunch", category: "Mexican", price: 6.49,
    blurb: "A crunchy beef taco wrapped in a soft flatbread with a layer of melted cheese.",
    worth: 1190, scam: 318,
    image: "images/food/tb-cheesy-gordita-crunch.jpg"
  },
  {
    id: 33, name: "Taco Bell Nachos BellGrande", category: "Mexican", price: 7.39,
    blurb: "Tortilla chips with beef, beans, nacho cheese, sour cream and tomatoes.",
    worth: 905, scam: 486,
    image: "images/food/tb-nachos-bellgrande.jpg"
  },
  {
    id: 34, name: "Taco Bell Cinnamon Twists", category: "Dessert", price: 1.99,
    blurb: "Puffed corn twists tossed in cinnamon sugar.",
    worth: 1066, scam: 254,
    image: "images/food/tb-cinnamon-twists.jpg"
  },

  // ---------- Wendy's ----------
  // Prices from the Fullerton store's online menu (2810 E Imperial Hwy), checked 2026-11-23.
  {
    id: 35, name: "Wendy's Baconator", category: "Burger", price: 10.09,
    blurb: "Two quarter-pound beef patties, six strips of bacon, two slices of cheese, ketchup and mayo.",
    worth: 1402, scam: 515,
    image: "images/food/wendys-baconator.jpg"
  },
  {
    id: 36, name: "Wendy's Frosty", category: "Dessert", price: 3.29,
    blurb: "Thick chocolate or vanilla frozen dessert. Perfect for dipping fries. Price is for a small.",
    worth: 2015, scam: 177,
    image: "images/food/wendys-frosty.jpg"
  },

  // ---------- Popeyes ----------
  // Prices are California estimates (Popeyes' ordering site would not load to check).
  {
    id: 37, name: "Popeyes Chicken Sandwich", category: "Chicken", price: 6.49,
    blurb: "Buttermilk-battered chicken breast with pickles and mayo on a buttery brioche bun.",
    worth: 1980, scam: 344,
    image: "images/food/popeyes-chicken-sandwich.jpg"
  },
  {
    id: 38, name: "Popeyes Cajun Fries", category: "Side", price: 3.79,
    blurb: "Fries dusted with Cajun seasoning. Regular size.",
    worth: 1210, scam: 296,
    image: "images/food/popeyes-cajun-fries.jpg"
  },
  {
    id: 39, name: "Popeyes Biscuit", category: "Side", price: 1.69,
    blurb: "Flaky, buttery buttermilk biscuit with a honey-butter glaze.",
    worth: 1544, scam: 160,
    image: "images/food/popeyes-biscuit.jpg"
  },

  // ---------- Other chains ----------
  // Prices are California estimates.
  {
    id: 40, name: "Krispy Kreme Original Glazed Dozen", category: "Dessert", price: 18.99,
    blurb: "Twelve Original Glazed doughnuts. Best when the Hot Now light is on.",
    worth: 1380, scam: 302,
    image: "images/food/krispy-kreme-glazed.jpg"
  },
  {
    id: 41, name: "Costco Hot Dog Combo", category: "Hot dog", price: 1.50,
    blurb: "Quarter-pound all-beef hot dog and a 20 oz. soda with refills. Same price since 1985.",
    worth: 2650, scam: 41,
    image: "images/food/costco-hot-dog.jpg"
  },
  {
    id: 42, name: "Raising Cane's Box Combo", category: "Chicken", price: 13.99,
    blurb: "Four chicken fingers, crinkle-cut fries, coleslaw, Texas toast, Cane's Sauce and a drink.",
    worth: 1695, scam: 288,
    image: "images/food/canes-box-combo.jpg"
  },

  // ---------- Chili's ----------
  {
    id: 43, name: "Chili's Triple Dipper", category: "Appetizer", price: 18.79,
    blurb: "Pick three appetizers, like Big Mouth Bites sliders, Honey-Chipotle Crispers and fried mozzarella, served with dipping sauces.",
    worth: 1236, scam: 402,
    image: "images/food/chilis-triple-dipper.jpg"
  }
];

// "-v2" because the listings were replaced; votes saved for the old ids would point at the wrong items.
const STORAGE_KEY = "scamOrWorthItRatings-v2";
