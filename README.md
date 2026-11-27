# Inside the App
Open public/experience.html directly or serve public with python3 -m http.server 8000. The Next.js shell is optional: npm install, npm run dev, npm run check, npm run build. Vercel can import the root as Next.js. The current interactive experience is vanilla JS/CSS 3D, not React Three Fiber. The Next wrapper uses an iframe; SEO content is in the static experience and basic metadata in layout. No verified Next.js build. Review the original résumé before public deployment (contains phone/address). Replace conceptual workflow blocks with authorized screenshots. Research: https://bruno-simon.com/ and https://nextjs.org/docs/app/guides/static-exports. No real software architecture claims. No production hosting performed.

## Publications
Edit `public/publications.js` to supply the two article URLs, titles and optional metadata. No Medium requests occur until a visitor clicks a configured link. The portrait is local.

## Lock-screen hero
The device uses the local graduation portrait as wallpaper, a live local clock, keyboard-accessible unlock/relock controls and a CSS Android/iOS appearance toggle. The standalone architecture section has been removed; the Engineering Lab has also been removed. No external Medium requests are made.

## Certificate gallery
Copy certificate images into public/certificates/ and edit public/certifications.js. Set image to a relative path such as certificates/claude.webp and url to the official HTTPS verification link. No images or links are fabricated. Motion respects reduced-motion preferences.

## Device mindset motion
Six editorial labels reveal once, then remain static. Replay is optional and disabled for reduced-motion preferences. No external dependencies.

## Living Innovation
The hero retains the local graduation portrait and adds floating motion, orbit accents, light sweep, cursor tilt and eight animated mindset keywords. Pause motion using the hero control; reduced-motion preferences disable the effects.

## Publications update
Both supplied Medium links are now configured in public/publications.js. No external embeds or API requests are required.

Hero actions now use matching responsive button styling, inline icons and keyboard focus indicators.

Phone interaction: stabilized hover target and decorative layers; explicit hidden states. Tested using Chromium with inlined local scripts/styles (direct file navigation blocked).

Work experience expanded with CV-based contributions, technologies and product recognition. Other sections unchanged.
