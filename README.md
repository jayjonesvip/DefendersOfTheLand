# Defenders of the Land — public website

The website publishes Chapter 1 of each of the four books and links to Amazon samples. The existing `downloads.html` page offers Amazon sample buttons; no PDF or EPUB files are served. Each Chapter 1 ends with an Amazon continuation link, preferring Kindle and falling back to the series listing when a book’s edition link is not yet supplied.

Complete manuscripts, artwork originals, editorial/canon records and all EPUB/KDP production are maintained in the private [DefendersOfTheLandBook](https://github.com/jayjonesvip/DefendersOfTheLandBook) repository. This website build has no credentials for it and does not generate full books or KDP files.

## Build

Run `npm ci`, `npm run build` and `npm test`. Browser checks require Chromium: `npx playwright install chromium`, or set `BOOK_CHROMIUM` to a system Chromium executable. Run `npm run preview` for a local server. Pushes to main deploy the tested `dist` directory to GitHub Pages.

## Kindle samples

**Read Sample** links across the book pages, Books catalog, samples page and edition page open the author-supplied Kindle sample on Amazon in a new tab. If no direct sample link is supplied, the Kindle listing is used. Links work without JavaScript and identify the new-tab behavior to screen readers.

Amazon's current `frame-ancestors` Content Security Policy permits its reader only inside Amazon sites, so third-party Kindle Instant Preview iframes are blocked. The website does not create a broken reader dialog or copy Kindle content. This restriction is controlled by Amazon.

The catalog includes seven books through **Flummox** (`B0HS82ZTZH`), using Jay's supplied Kindle/sample URLs and the approved front cover and marketing blurb from the book repository. Only the optimized public cover and marketing metadata are imported; the book has no locally served chapters.

`npm test` includes `scripts/verify-kindle-sample.cjs`, which checks all seven sample destinations, new-tab navigation, accessible link labels, no-JavaScript behavior, and the absence of the blocked iframe/dialog at phone, tablet and desktop widths. The navigation fixture verifies outgoing links, not Amazon's sample content or page turning.

## Update approved previews and links

Run the private repository’s `scripts/export-public-preview.cjs` after its publishing build. Review its `output/public-preview/` export, then replace this repository’s content, public assets, image manifest and public-preview-inventory.json from that export. The export permits only four first chapters, two Book One samples, covers, character portraits, geographic descriptions, fonts/vendor files and the previously approved 1990 archive.

Update Amazon URLs in the private source and re-export so the inventory stays accurate. Current links are in `content/site.json` and the four book metadata files. The public build and tests reject extra source files, unapproved assets, later chapters, stale samples and private publishing directories. Generated output is rebuilt from an empty directory so old chapters cannot survive a rebuild.

Moving files out of the current tree does not erase previous public Git history or copies already downloaded. Repository-history exposure needs a separate visibility or history decision.

## Website-exclusive comic

`flaming-head-origin.cjs` renders **Flaming Head: The One Who Fell**, the author-approved website-exclusive two-page origin comic. It is linked from the comics page and Flaming Head’s character card, with a text transcript and an optional keyboard-accessible enlarged view. The books and KDP sources are unchanged.

`website-originals.json` separately inventories the approved public comic WebP. Its lossless encoding preserves the approved proof pixels. When importing a private preview export, preserve these website-only asset files and their inventory; they are not part of the book-preview export. The public source checks validate both inventories and still reject later chapters, full books and private production material.

The comic page has its own 1200 × 630 JPEG sharing image, also listed in `website-originals.json`. Open Graph and Twitter use this wide preview; the comic itself keeps its full portrait artwork.

`why-so-evil.cjs` renders **WHY SO EVIL?**, a three-page schooldays prequel for Billy Warrner and Daniel Orkleson, linked from both character cards. All three approved pages use lossless WebP and the same accessible image viewer, with a complete eighteen-panel transcript. Its artwork is separately inventoried as website-only material.

WHY SO EVIL? also has its own 1200 × 630 JPEG sharing image, featuring the young characters and Daniel’s invention. Its Open Graph and Twitter tags use this wide image.

The latest comic editions use five and six panels for Flaming Head and six panels on each WHY SO EVIL? page. Their transcripts follow the art panel by panel, including the wave washing over Seth and Billy’s final warning. The scorched clue stays palm-sized and pocketed during the rescue.

## Additional vault photographs

The 1990 Vault also includes four author-supplied archive photographs added on October 27, 2026: character sketches, The Flaming Head origin issue, an unfinished Inspector Billy strip, and The New Farts cover. The supplied JPEG originals, cleaned lossless WebP artwork and responsive WebP previews are listed in `website-originals.json`; preserve these website-only archive assets and the expanded gallery when importing a private preview export. The gallery displays cleaned versions matched to the existing warm-paper archive, with corrected perspective and reduced shadows. These historical concepts are distinct from current book canon.

`loaded-glove.cjs` renders **Fist-O-Mite in: The Loaded Glove**, a three-page website-exclusive comic linked from Fist’s character card. It includes the approved coins ending, a seventeen-panel transcript, the shared accessible page viewer, and its own 1200 × 630 social image. The separate archive-only alternative is excluded from this repository and deployment.

`sticky-situation.cjs` renders **A Sticky Situation**, a two-page Doc Dork’s Failed Experiments comic. It has its own social thumbnail on Web Comics and a second Extra link on Dork’s character card, alongside WHY SO EVIL?. The ten-panel transcript and page viewer follow the existing comic template.

`super-perch.cjs` renders the author-approved five-page website-exclusive comic, Which Way to Superior?, with accessible panel transcripts and its own social image.

The October 28 batch adds ten distinct restored sheets from thirteen photographs, bringing the gallery to 23 pieces. Covers and origins, character studies, and action pages have separate browsing sections. The original nine-page reading order is preserved. Bouncin’ Bob’s confrontation with Doc Dork uses Jay’s identification; the two Flaming Head origins remain distinct historical concepts. Source photographs, including duplicate shots, and all cleaned/preview WebPs are inventoried as website-only archive assets. Preserve the expanded gallery and archive assets when importing preview exports.

`seized-up.cjs` renders **Jaws O’ Death: Seized Up**, a six-panel website-exclusive comic linked from Web Comics and Jaws’ character card. It includes a matching transcript, enlarged artwork viewer and dedicated 1200 × 630 sharing image.

## Character profiles

`character-pages.cjs` defines full profiles for all 11 heroes, villains and allies using approved public preview and web-comic information. Gallery cards link to the full profiles, where related comics live; characters without comics get free chapter links. Doc Dork has both WHY SO EVIL? and A Sticky Situation, and Jenny links to her appearance in The Loaded Glove. Lava Lips links to Book Three and its first chapter. Profiles share the book-page layout, include unique metadata and social previews, and are explicitly included in the approved sitemap. `super-perch-character.html` is the profile; `super-perch.html` remains the existing comic URL.

## Mobile landing page

The homepage defaults to navy when no saved theme exists; explicit reader preferences and the light-mode toggle still work. The hero links to Chapter 1 of Origins and the paperback on Amazon. The shelf links to each book page in reading order and scrolls horizontally on narrow screens. Explore uses a native disclosure for the game, map, activities, archive, parent guide and samples. `landing-settings.cjs` holds the sourced Origins paperback page count.

To enable the parent email updates link, set the public `BOOK_SIGNUP_URL` repository Actions variable to a real HTTPS email-provider signup page, or set that environment variable for a local build. The build and its tests use the same setting. No signup control appears until a provider is configured; the site does not pretend to collect email or store addresses in the browser.
