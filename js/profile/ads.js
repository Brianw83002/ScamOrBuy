// Ads: shows one 160x600 banner ad in the left rail of the profile page.
// Uses the Google Publisher Tag (GPT), Google's ad library for Google Ad Manager.
// Docs: https://developers.google.com/publisher-tag/guides/get-started
//
// What this script does:
// 1. Waits for Google's ad library. gpt.js (loaded in profile.html) loads in the
//    background, so the script queues its instructions with googletag.cmd.push(...).
//    They run once the library is ready, and the rest of the page doesn't have to wait.
// 2. Only shows the ad on wide screens. If the window is at least 1351px wide, it
//    continues. On smaller screens the ad column is hidden by CSS, so the script
//    skips the ad entirely.
// 3. Requests the ad and draws it. It tells Google "I have a 160x600 ad space in the
//    element ad-slot-left, using this ad unit," then turns the ad service on and
//    displays the ad there.
// 4. Shows a test ad, not a real one. The ad unit /6355419/Travel/Europe/France/Paris
//    is Google's sample unit from its documentation, so Google fills the space with a
//    placeholder (the gray "160 x 600" box). No real ads appear and no money is earned.
//    A real site would swap in an ad unit from its own Google Ad Manager account.

// gpt.js loads asynchronously, so it may not be ready yet when this file runs.
// Create a placeholder `googletag` object with a command queue (`cmd`) if it doesn't
// exist; GPT runs everything pushed onto the queue once it finishes loading.
window.googletag = window.googletag || { cmd: [] };

googletag.cmd.push(function () {
  // Only show the ad on wide screens. Below this width the left rail is hidden by CSS
  // (.ad-rail in css/profile.css), so there's nowhere to put it.
  // Keep 1351px in sync with that CSS breakpoint.
  if (window.matchMedia("(min-width: 1351px)").matches) {
    googletag
      // Define an ad slot: which ad unit to request, the ad size [width, height],
      // and the id of the page element to put it in.
      .defineSlot("/6355419/Travel/Europe/France/Paris", [160, 600], "ad-slot-left")
      // Have the slot request its ad from Google's publisher ads service.
      .addService(googletag.pubads());

    // Turn GPT on, then request and draw the ad into #ad-slot-left.
    googletag.enableServices();
    googletag.display("ad-slot-left");
  }
});
