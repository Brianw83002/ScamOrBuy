// users.js: keeps track of who is signed in with Google.
//
// The user is only kept in memory (a JavaScript variable), so reloading the page
// signs them out. There's no backend or localStorage for users.


// Everyone who has signed in during this page visit, and who is signed in right now.
const USERS = [];
let currentUser = null;

// Save a signed-in user and make them the current user.
// `user` looks like { sub, name, email, picture }, where `sub` is Google's unique id.
function addUser(user) {
  const existing = USERS.find(function (u) {
    return u.sub === user.sub;
  });

  if (existing) {
    // Same Google account signed in again: update their details.
    Object.assign(existing, user);
  } else {
    USERS.push(user);
  }

  currentUser = user;
}

function getCurrentUser() {
  return currentUser;
}

function clearCurrentUser() {
  currentUser = null;
}


// Reads the user's info out of the token Google sends back after sign-in.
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
