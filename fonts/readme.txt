Fonts used by Worth It or Scam?
================================

The fonts are stored locally in this folder, so the site does not load them
from Google Fonts or a CDN at runtime.


1. Bricolage Grotesque (headings)
---------------------------------
Files:    bricolage-700.woff2  (Bold)
          bricolage-800.woff2  (ExtraBold)
Source:   Google Fonts
          https://fonts.google.com/specimen/Bricolage+Grotesque
Project:  https://github.com/ateliertriay/bricolage
License:  SIL Open Font License 1.1 (free to use, modify and redistribute)
          https://openfontlicense.org
Used in:  css/styles.css (@font-face rules at the top)
Notes:    Latin-subset WOFF2 files, the same files Google Fonts serves for
          weights 700 and 800.


2. Phosphor Icons, Bold weight (icons)
--------------------------------------
Files:    phosphor/Phosphor-Bold.woff2
          phosphor/style.css   (icon classes such as .ph-hamburger)
Source:   Phosphor Icons web package (@phosphor-icons/web), bold weight
          https://phosphoricons.com
          https://github.com/phosphor-icons/web
          https://www.npmjs.com/package/@phosphor-icons/web
          (files are in src/bold/ of the package)
License:  MIT License
Used in:  Every page links fonts/phosphor/style.css; icons are added with
          <i class="ph-bold ph-ICON-NAME"></i>
Notes:    Only the .woff2 file is included. style.css also lists .woff, .ttf
          and .svg fallbacks that are not in this folder; every modern
          browser uses the .woff2, so they are not needed.
