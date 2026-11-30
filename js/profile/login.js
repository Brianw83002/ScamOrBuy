// login.js: everything Google sign-in.
//
// Used by two pages:
//   - profile.html   (the sign-in box on the right, drawn by profile.js)
//   - LoginPage.html (the Sign in page)
//
// Laid out in this order:
//   1. Settings        -> GOOGLE_CLIENT_ID
//   2. Google button   -> showGoogleButton(): draws the button, and when someone signs in,
//                         reads their info and hands it to the page
//   3. Reading the token -> decodeGoogleCredential(): gets name, email and photo from Google's token
//   4. Sign in page    -> starts the button on LoginPage.html (does nothing on other pages)
//
// Google's sign-in library itself is loaded in the HTML from https://accounts.google.com/gsi/client.
// Uses byId from common.js, so load this file after common.js.


// ============================================================
// 1. Settings
// ============================================================

// Google OAuth client ID, from Google Cloud Console. It's public, not a secret, and only
// works on the web addresses registered there (the GitHub Pages site and localhost).
const GOOGLE_CLIENT_ID = "943172599710-h0sdcf947048ntnjkm2mucfn8bc6027t.apps.googleusercontent.com";


// ============================================================
// 2. The Google button
// ============================================================

// Draws the official "Sign in with Google" button inside `container`.
// After someone signs in, calls onSignIn(user) with:
//   { sub, name, email, picture }   (sub = Google's unique id for the account)
//
// Returns false if Google's script hasn't loaded yet, so the page can try again later.
function showGoogleButton(container, onSignIn) {
  const googleReady = window.google && google.accounts && google.accounts.id;
  if (!googleReady) {
    return false;
  }

  google.accounts.id.initialize({
    client_id: GOOGLE_CLIENT_ID,

    // Google runs this after sign-in. `response.credential` is a token (JWT)
    // with the user's details inside.
    callback: function (response) {
      const payload = decodeGoogleCredential(response.credential);
      onSignIn({
        sub: payload.sub,
        name: payload.name,
        email: payload.email,
        picture: payload.picture
      });
    }
  });

  google.accounts.id.renderButton(container, { theme: "outline", size: "large" });
  return true;
}


// ============================================================
// 3. Reading Google's token
// ============================================================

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


// ============================================================
// 4. Sign in page (LoginPage.html)
// ============================================================
// Only runs on the Sign in page, which has the empty #google-button box.
// On the Profile page, profile.js calls showGoogleButton() itself instead.

if (byId("google-button")) {
  // Google's script loads in the background, so wait until the whole page has loaded.
  window.addEventListener("load", function () {
    showGoogleButton(byId("google-button"), function (user) {
      const status = byId("login-status");
      status.textContent = "Signed in as " + user.name;
      status.hidden = false;
    });
  });
}
