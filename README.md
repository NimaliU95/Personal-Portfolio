# Inside the App

A personal portfolio for Nimali Udeshika. Run `npm ci`, `npm run dev`, `npm run check`, and `npm run build`. Next.js serves the single canonical HTML experience directly at the root; there is no iframe. Vercel can import the repository as Next.js. The legacy /index.html redirects to /. Project cards are text-based and include ContextPulse with a GitHub link. The NU favicon and social preview are local files.


## Publications
Edit `public/publications.js` to supply the two article URLs, titles and optional metadata. No Medium requests occur until a visitor clicks a configured link. The portrait is local.

## Lock-screen hero
The responsive phone sits in a rounded, dark green preview card with subtle concentric rings, without decorative labels. The device uses the local portrait as wallpaper, a live local clock and two distinct, original platform-inspired device designs. Swipe up from the unobtrusive lower-screen gesture area on either device; the wallpaper follows the gesture, and tapping, clicking or pressing Enter/Space also unlocks the preview. Original project and contact shortcuts sit on the lock screen, with no simulated system camera/flashlight or biometric authentication. Incomplete and wrong-direction gestures do not unlock. Switching devices returns to the selected lock screen. The existing portfolio shortcuts remain available after unlocking; this is a simulated device, not authentication. Interaction conventions are informed by [Apple’s iPhone guide](https://support.apple.com/en-au/guide/iphone/iph5a0b5b9c5/ios), [Pixel lock screen customization](https://support.google.com/pixelphone/answer/16520562) and [Samsung screen lock guidance](https://www.samsung.com/us/support/answer/ANS10001343/). The standalone architecture section has been removed; the Engineering Lab has also been removed. No external Medium requests are made.

## Certificate gallery
Copy certificate images into public/certificates/ and edit public/certifications.js. Set image to a relative path such as certificates/claude.webp and url to the official HTTPS verification link. No images or links are fabricated. Motion respects reduced-motion preferences.

## Living Innovation
The hero phone uses a subtle two-step entrance bob, a short light sweep and a matching pulse on the preview card rings, with two subtle orbital paths and eight glowing particles. The phone stays steady during pointer, keyboard and gesture interaction. Decorative motion settles automatically, the constellation reacts to the pointer rather than looping continuously, and reduced-motion preferences disable the effects.

## Publications update
Both supplied Medium links are now configured in public/publications.js. No external embeds or API requests are required.

Hero actions now use matching responsive button styling, inline icons and keyboard focus indicators.

Phone interaction: stabilized hover target and decorative layers; explicit hidden states. Tested using Chromium with inlined local scripts/styles (direct file navigation blocked).

Work experience expanded with CV-based contributions, technologies and product recognition. Other sections unchanged.

## Continuous integration and delivery

Use the Node version in `.nvmrc` and `npm ci`. Run the lint, type, test, build, HTTP and browser checks documented in [CI/CD guide](docs/ci-cd.md). Vercel remains the deployment provider; follow the [deployment runbook](docs/deployment-runbook.md) for authorized releases and recovery.
