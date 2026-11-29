# Charm Nail Salon

![HTML](tech/html.png) ![CSS](tech/css.png) ![Typescript](tech/typescript.png) ![Tailwind](tech/tailwind.png) ![React](tech/react.png) ![Vercel](tech/vercel.png) ![NextJS](tech/next.png) ![Cloudinary](tech/cloudinary.png) ![ClaudeCode](tech/claude.png) ![Canva](tech/canva.png) ![VSCode](tech/vscode.png) ![Vitest](tech/vitest.png) ![ESLint](tech/eslint.png)

## Introduction

Charm is a professional nail salon website created for Mirjana Vuković Đorđić, a nail artist based in Bijeljina, Bosnia & Herzegovina. The aim was to give her an elegant and trustworthy online presence that reflects the quality and creativity of her work. With over four years of professional experience and a formally recognised qualification, Mirjana specialises in nail art, gel nails, gel polish, manicure, acrylic nails, and rubber base — and the site was built to showcase that range with clarity and style.

The site achieves this by presenting her services, pricing, and portfolio in a clean, visually driven layout. Visitors can learn about Mirjana, browse her gallery of work, view pricing, and get in touch directly. Short videos of her work play behind the opening section, and the gallery shows photos of finished nails, giving prospective clients a real feel for the standard of work they can expect. Mirjana keeps the gallery up to date herself through a password-protected admin page. The site is available in both English and Serbian, reflecting Mirjana's bilingual client base.

This was a freelance project built for a client abroad, combining a real-world brief with the challenge of delivering a polished, production-ready product. From designing the layout to integrating media hosting and deploying the final result, every decision was made with Mirjana's clients in mind.

You can view the website [here](https://charm-nail-salon.vercel.app/).

![Charm website on various devices](documentation/amiresponsive.png)

## User Experience

### User Stories

**Browsing & Discovery**

- As a user, I want to see example nail work in a gallery so I can judge the quality and style before booking.
- As a user, I want to view pricing information so I know what to expect before reaching out.
- As a user, I want to read about the nail technician's background and qualifications so I can feel confident in their expertise.

**Contact & Booking**

- As a user, I want a contact section so I can reach out directly.

**Language**

- As a Serbian-speaking user, I want to switch the site to Serbian so I can read it in my native language.

**Accessibility & Experience**

- As a user, I want the site to work well on my phone so I can browse on the go.
- As a user, I want the gallery to open images in a lightbox so I can view them clearly without leaving the page.
- As a user, I want the site to load quickly even with many photos so I am not waiting around.

**Admin**

- As the salon owner, I want to upload, replace, and delete gallery photos through a protected admin panel so I can keep the portfolio up to date without touching code.

### Design

Charm embraces an elegant aesthetic designed to reflect the artistry and precision of professional nail care. Its rich visuals, refined colour palette, and fluid animations create an atmosphere of quiet luxury — one that feels aspirational without being out of reach. The layout is intentionally spacious and visual-first, letting the work speak for itself through a curated gallery and cinematic hero section. Clear navigation and a well-defined visual hierarchy guide visitors naturally from discovery to contact, while the bilingual toggle ensures the experience feels personal and inclusive for both English and Serbian-speaking clients. Fully responsive across all devices, the site is as polished on mobile as it is on desktop. More than a portfolio, Charm is a first impression — built to inspire confidence and make a prospective client feel they are already in good hands.

#### Colour palette

![Charm colour palette](documentation/colourpalette.jpg)

The palette blends deep forest green, soft pink, and gold to evoke luxury, femininity, and refinement. Green grounds the design with calm sophistication, pink brings warmth and creativity, and gold signals premium quality — together creating an atmosphere that feels intimate, elegant, and distinctly on-brand for a high-end nail salon.

#### Typography

Cormorant Garamond is used for headings and Montserrat for body text. The pairing is a classic contrast — Cormorant's high-contrast serif brings an editorial, high-fashion quality to titles, while Montserrat's clean geometry keeps the body copy crisp and readable. Together they balance elegance with clarity, reinforcing the salon's premium yet approachable character.

#### Wireframes

The wireframe was designed for desktop only, as the mobile and tablet layouts follow predictable reflow patterns — the navbar collapses into a hamburger menu, the about section stacks into a single column, and the gallery shifts from four columns on desktop to three on tablet, two on mobile and one on the smallest screens. These adaptations were straightforward enough to implement without dedicated wireframes. It can be viewed here:

![Charm wireframe](documentation/wireframe.png)

The wireframe does not fully correspond with the end product due to multiple changes made throughout the production phase.

## Features

### Current features

The website is fully responsive across all devices and available in English and Serbian. Each language has its own address — English at `/` and Serbian at `/sr` — so search engines can list both versions. The language toggle remembers the visitor's choice in a cookie, so returning visitors are taken straight to their preferred language. All interactive buttons feature a custom cascade hover animation that ripples outward from the cursor position.

#### Navbar

The navbar is fixed to the top of the page, with a translucent, blurred background so the content behind it stays visible. It uses an intersection observer to highlight the active section as the user scrolls. On desktop it displays navigation links inline; on mobile it collapses into a hamburger menu with a dropdown overlay, which closes with the Escape key or when keyboard focus moves away from it.

![Navbar](documentation/navbar.png)
![Navbar dropdown](documentation/navbardropdown.png)
![Navbar mobile](documentation/navbarmobile.png)

#### Hero

A fullscreen hero section plays short clips of nail work, fading between them automatically. The clips are hosted on Cloudinary, which sends each browser the smallest format it supports, and a still frame is shown while the first clip loads. A pause button in the corner stops the videos, and visitors who have turned on reduced motion on their device see the hero paused from the start. The language toggle is accessible directly from this section on the top right.

![Hero](documentation/hero.png)
![Hero in Serbian](documentation/heroserbian.png)
![Hero video pause button](documentation/heropause.png)

#### About

The about section introduces Mirjana with a brief biography and a link that opens a lightbox modal displaying her formal qualification certificate.

![About](documentation/about.png)
![Certificate modal](documentation/certificate.png)

#### Pricing

The pricing section shows the price list as a designed card in the visitor's language. Phones get a taller version of the image so the prices stay readable, and each screen downloads only the image it needs. The same prices are also written into the page as text, so screen readers and search engines can read them.

> When prices change, update both the pricing images in `public/` (`pricing.jpg`, `pricing-small.png` and their Serbian versions) and the `pricing.services` list in `src/constants/translations.ts`.

![Pricing](documentation/pricing.png)

#### Gallery

The gallery displays Mirjana's photos from Vercel Blob storage in a grid of four columns on desktop, three on tablets, two on phones and one on the smallest screens. The photo list is cached so the page loads quickly, and the cache is cleared whenever a photo is uploaded, replaced or deleted. Clicking a photo, or selecting it with the keyboard, opens it in a lightbox modal, where it is shown in a gold-framed square. At 324px and below the lightbox is disabled. An Instagram link is included beneath the grid.

![Gallery](documentation/gallery.png)
![Gallery modal](documentation/gallerymodal.png)
![Instagram link](documentation/morepictures.png)

#### Contact

The contact section provides a WhatsApp link so visitors can reach Mirjana directly.

![Contact](documentation/contact.png)

#### Footer

A minimal footer displays the copyright notice and a Privacy & Cookie Notice link. The notice opens in a modal and explains, in the visitor's language, that the site uses a single cookie to remember the chosen language, that WhatsApp messages are handled by WhatsApp, and where the site, photos and videos are hosted.

![Footer](documentation/footer.png)
![Privacy & Cookie Notice modal](documentation/privacymodal.png)

#### Divider

A decorative pink divider separates each major section of the page.

![Divider](documentation/divider.png)

#### Scroll to top

A scroll-to-top button appears once the user scrolls past the hero section, allowing quick navigation back to the top.

![Scroll to top](documentation/arrowtotop.png)

#### 404 page

Any address that doesn't exist shows a branded 404 page with the message in both English and Serbian, and a link back to the home page in each language.

![404 page](documentation/notfound.png)

#### Admin panel

A password-protected admin panel at `/admin` (or `/sr/admin` in Serbian) allows the salon owner to manage the gallery without touching code. Photos can be uploaded, replaced, or deleted, with confirmation dialogs and clear status messages for success and error states.

- JPEG, PNG and WebP photos are accepted. Large photos straight from a phone camera are shrunk in the browser to at most 2560px and saved as JPEG under 4 MB before uploading, so they upload quickly and stay within the storage limit.
- Duplicate file name detection prevents accidental overwrites. Once a photo is deleted or replaced, its name can be used again.
- The login page says exactly what went wrong: a wrong password, too many attempts, no internet connection or a server problem.
- A login lasts seven days, after which the password is needed again.

![Admin login](documentation/admin.png)
![Admin panel](documentation/adminpanel.png)
![Delete confirmation modal](documentation/deleteconfirmation.png)
![Upload message](documentation/uploadmessage.png)
![Replace message](documentation/replacemessage.png)
![Delete message](documentation/deletemessage.png)
![Error message for duplicates](documentation/duplicateerror.png)
![Error message for wrong file type](documentation/wrongfiletype.png)

### Accessibility

- Every pop-up — the certificate, the gallery lightbox, the privacy notice and the delete confirmation — is a native dialog. Keyboard focus moves into it, stays inside it while it is open, and returns to the button that opened it. The Escape key closes it.
- The mobile menu works fully with the keyboard, and screen readers are told whether it is open or closed.
- The navbar marks the section currently on screen for screen readers as well as visually.
- Visitors who have turned on reduced motion get a paused hero, instant scrolling and no animations.
- Text and buttons meet the WCAG AA colour contrast standard.
- Every button label is translated, and each page declares its language, so screen readers pronounce Serbian text correctly.
- The pricing image is backed by a text list of every service and price.

### Search engines and sharing

- Each language has its own page title, description and address, and search engines are told the two pages are translations of each other.
- A sitemap and robots file list both language versions and keep the admin pages out of search results.
- Links shared on social media and messaging apps show a preview with the site's title, description and image.
- A web manifest and icons let visitors add the site to their phone's home screen.

### Security

- A successful admin login gives a signed cookie that cannot be forged or read by scripts on the page, and it expires after seven days.
- Every upload, replace and delete request checks that login on the server before doing anything, and uploads are checked again for file type and size.
- Security headers stop other sites showing the site inside a frame, limit where scripts, images, videos and fonts can load from, and turn off browser features the site doesn't use, such as the camera, microphone and location.

### Future features

- Video upload support for the gallery alongside existing photo uploads.
- Appointment booking integration so clients can request a slot directly from the site.

## Technologies used

### Languages

- HTML5
- CSS3
- TypeScript

### Frameworks, libraries and programs used

- [Next.js](https://nextjs.org/) used as the React framework for server-side rendering, routing, caching and image optimisation.
- [React](https://react.dev/) used to build the interface, with the [React Compiler](https://react.dev/learn/react-compiler) optimising components automatically.
- [Tailwind CSS](https://tailwindcss.com/) used only for its base style reset; all styling is written in custom CSS.
- [next/font](https://nextjs.org/docs/app/getting-started/fonts) used to load the [Google Fonts](https://fonts.google.com/) Cormorant Garamond and Montserrat, which are served from the site itself rather than from Google.
- [Vercel](https://vercel.com/) used to deploy and host the website.
- [Vercel Blob](https://vercel.com/docs/storage/vercel-blob) used to store and serve gallery photos.
- [Cloudinary](https://cloudinary.com/) used to host and serve the hero videos.
- [cookies-next](https://github.com/andreizanik/cookies-next) used to save the visitor's language choice in a cookie.
- [Lucide React](https://lucide.dev/) used for icons.
- [React Icons](https://react-icons.github.io/react-icons/) used for icons.
- [Vitest](https://vitest.dev/) used for unit testing.
- [React Testing Library](https://testing-library.com/docs/react-testing-library/intro/) used to test components the way a visitor uses them.
- [ESLint](https://eslint.org/) used to check the code for errors and style issues.
- [GitHub Actions](https://github.com/features/actions) used to run the linter, type check, tests and a dependency security audit on every push to `main` and every pull request.
- [GitHub](https://github.com/) used to host the repository and manage version control.
- [VSCode](https://code.visualstudio.com/) used as the code editor/IDE to develop the project.
- [Lighthouse](https://developer.chrome.com/docs/lighthouse/overview/) used for performance review.
- [Coolors](https://coolors.co/) used to display the colour palette used on the website.
- [AmIResponsive](https://fireship.dev/amiresponsive) used to display website on the most common devices.
- [Remove.bg](https://www.remove.bg/) used to remove backgrounds from images.
- [Canva](https://www.canva.com/) used to create the logo.
- [Claude Code](https://claude.ai/code) used to assist with development.

## Testing

### Validator testing

#### W3C HTML Validator

Every page was validated using the [W3C HTML Validator](https://validator.w3.org/): the English and Serbian home pages, the admin login and admin panel in both languages, and the 404 page. No errors were found. The only messages were informational notes about the trailing slash on void elements (e.g. `<meta />`), which is a known artifact of Next.js rendering JSX to HTML and has no practical effect on how browsers parse the page.

Re-validating after the redesign caught two real errors, which were fixed: each gallery photo button wrapped its image in a `<div>`, which is not allowed inside a `<button>`, and the 404 page placed buttons inside links. The gallery now uses a `<span>`, and the 404 page uses real links styled as buttons.

#### W3C CSS Validator

The stylesheet (`src/app/globals.css`) was validated using the [W3C CSS Validator (Jigsaw)](https://jigsaw.w3.org/css-validator/). It reports one error, which comes from a gap in the validator rather than a problem with the CSS:

- **Unrecognized at-rule `@property`** — `@property --gradient-angle` registers the angle that animates the spinning gold border around gallery photos. `@property` has been supported in every major browser since 2024, but the validator does not recognise it yet.

All warnings returned were informational only:

- **CSS variables not statically checked** — the validator cannot evaluate `var(--brand-pink)` etc. at parse time as they are resolved at runtime. This is a known validator limitation.
- **No generic font family as a last alternative** — the fonts come from CSS variables set by `next/font`, which the validator cannot read, so it does not see the `serif` and `sans-serif` fallbacks at the end of each `font-family`.
- **`pointer-events: auto` not defined by specification** — while technically not in the spec, this value is universally supported across all browsers and functions as the standard reset value.
- **Vendor extensions** — `-webkit-font-smoothing` and `-moz-osx-font-smoothing` give smoother text on macOS, and `-webkit-backdrop-filter` is needed for the navbar's blurred background in Safari.
- **Colour set without a background colour, or the reverse** — a general reminder to check that text stays readable. Every page sits on the site's dark green background, and text colour contrast was checked separately against WCAG AA.
- **Redefinition of properties** — every one of these is a media query deliberately overriding a desktop value, such as padding, font size or grid columns, on smaller screens.
- **Imported style sheets not checked** — refers to `@import "tailwindcss"`, which the validator cannot fetch and check at validation time.

#### ESLint / TypeScript

The project passes ESLint and the TypeScript compiler, which runs in strict mode, with no errors or warnings:

```bash
npm run lint
npm run typecheck
```

### Testing user stories

**Browsing & Discovery**

As a user, I want to see example nail work in a gallery so I can judge the quality and style before booking.
→ A responsive photo gallery on the main page displays Mirjana's work, fetched from Vercel Blob storage and presented in a clean grid layout.

As a user, I want to view pricing information so I know what to expect before reaching out.
→ A dedicated pricing section on the main page shows the full price list in the visitor's language, with an image sized for phones and another for larger screens.

As a user, I want to read about the nail technician's background and qualifications so I can feel confident in their expertise.
→ The about section introduces Mirjana with a personal biography and a link that opens her formal qualification certificate in a lightbox modal.

**Contact & Booking**

As a user, I want a contact section so I can reach out directly.
→ The contact section provides a WhatsApp link so visitors can message Mirjana directly.

**Language**

As a Serbian-speaking user, I want to switch the site to Serbian so I can read it in my native language.
→ A language toggle at the top right of the hero section switches the whole site to Serbian at `/sr`, down to every button label. The choice is saved in a cookie, so the site, including the admin panel, opens in Serbian on the next visit.

**Accessibility & Experience**

As a user, I want the site to work well on my phone so I can browse on the go.
→ The site is fully responsive across all screen sizes, with a collapsible hamburger menu on mobile, a pricing image made for phone screens, and a gallery that steps down from four columns to one as the screen narrows.

As a user, I want the gallery to open images in a lightbox so I can view them clearly without leaving the page.
→ Clicking any gallery photo, or selecting it with the keyboard, opens it in a fullscreen lightbox modal. Keyboard focus moves into the lightbox and returns to the photo when it closes, and it can be closed with the close button, the Escape key or a click outside the photo.

As a user, I want the site to load quickly even with many photos so I am not waiting around.
→ The gallery is rendered on the server from a cached list of photos, so it appears with the rest of the page. Next.js resizes every image to fit the visitor's screen and loads gallery photos only as they scroll into view. The hero videos were compressed from about 75 MB to about 6 MB, and only the first one loads straight away.

**Admin**

As the salon owner, I want to upload, replace, and delete gallery photos through a protected admin panel so I can keep the portfolio up to date without touching code.
→ A password-protected admin panel at `/admin` (or `/sr/admin`) allows the salon owner to upload, replace, and delete photos directly, with confirmation dialogs, duplicate detection, and clear status feedback for every action. Large phone photos are shrunk automatically before uploading, and changes appear on the live site straight away.

### Lighthouse testing

Lighthouse was a helpful tool for checking where the website was experiencing the most issues.

- Home page (Desktop / Mobile):

![Gallery manager page desktop Lighthouse test](documentation/lighthouse/mainpage.png) <br>

![Gallery manager page mobile Lighthouse test](documentation/lighthouse/mainpagemobile.png) <br>

- Login page (Desktop / Mobile):

![Login page desktop Lighthouse test](documentation/lighthouse/login.png) <br>

![Login page mobile Lighthouse test](documentation/lighthouse/loginmobile.png) <br>

- Admin gallery page (Desktop / Mobile):

![Gallery manager page desktop Lighthouse test](documentation/lighthouse/gallerymanager.png) <br>

![Gallery manager page mobile Lighthouse test](documentation/lighthouse/gallerymanagermobile.png) <br>

### Automated testing

The project has 421 automated tests across 52 test files, written with Vitest and React Testing Library. They cover every component, page, API route, hook and utility, and reach 100% statement, branch, function and line coverage.

```bash
npm run test:run   # run the tests once
npm test           # run the tests and re-run them on every change
npm run coverage   # run the tests with a coverage report
```

![Unit tests for the application](documentation/unittests.png)

### Continuous integration

A GitHub Actions workflow runs on every push to `main` and every pull request. It runs the linter, the type check, the tests and an `npm audit` of the production dependencies as four separate checks, so a failure shows exactly what broke.

### Bugs

- **Fixed:** the page used to freeze when using the browser's back and forward buttons. This no longer happens since the language routing was rebuilt around separate English and Serbian addresses, and it was retested on the live site by moving back and forth between the English, Serbian, login and 404 pages.

## Deployment

This project is deployed using [Vercel](https://vercel.com), which supports Next.js natively with zero configuration.

### Requirements

- [Node.js](https://nodejs.org/en) 20.9 or newer (the CI workflow uses Node 24). Check your version with `node -v`; if it is older or missing, install the current LTS version from the Node.js website, which includes npm.
- A [GitHub](https://github.com) account with the project pushed to a repository.
- A [Vercel](https://vercel.com) account (free tier is sufficient).
- A [Vercel Blob](https://vercel.com/docs/storage/vercel-blob) store with **public** access, for the gallery photos.

### Environment variables

The site needs three environment variables. [`.env.example`](.env.example) lists them with instructions.

| Variable | What it does | Where to get it |
| --- | --- | --- |
| `BLOB_READ_WRITE_TOKEN` | Lets the site list, upload, replace and delete gallery photos. | Vercel → **Storage** → your Blob store → **.env.local** tab. Connecting the store to the Vercel project adds it there automatically. |
| `ADMIN_PASSWORD` | The password the salon owner types at `/admin/login`. | Choose a strong password. |
| `ADMIN_SECRET` | Signs the admin login cookie so it cannot be forged. Must be at least 32 characters. | Generate one with the command below. |

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

- If a variable is missing, or `ADMIN_SECRET` is too short, the server prints a warning listing the problem when it starts. Admin login stays disabled until `ADMIN_PASSWORD` and `ADMIN_SECRET` are both set.
- Changing `ADMIN_SECRET` logs out every admin session.
- Never commit `.env.local`; it is already listed in `.gitignore`.

### Running locally

```bash
git clone https://github.com/SasanTazayoni/mirjana-nail-salon.git
cd mirjana-nail-salon
npm install
cp .env.example .env.local
npm run dev
```

On Windows PowerShell, use `Copy-Item .env.example .env.local` instead of `cp`. Fill in the values in `.env.local` before running `npm run dev`, then open [http://localhost:3000](http://localhost:3000) for the English site, `/sr` for the Serbian site and `/admin/login` for the admin panel.

> **Note:** with the live site's `BLOB_READ_WRITE_TOKEN`, the local admin panel edits the live gallery. To test uploads and deletes safely, create a second Blob store and use its token locally.

| Command | What it does |
| --- | --- |
| `npm run dev` | Starts the development server. |
| `npm run build` | Builds the site for production. |
| `npm start` | Serves the production build. |
| `npm test` | Runs the tests and re-runs them on every change. |
| `npm run test:run` | Runs the tests once. |
| `npm run coverage` | Runs the tests with a coverage report. |
| `npm run lint` | Checks the code with ESLint. |
| `npm run typecheck` | Checks the types with the TypeScript compiler. |

### Deploying to Vercel

1. Go to [vercel.com](https://vercel.com) and log in or create an account.
2. Click **Add New** → **Project**.
3. Select **Import Git Repository** and choose your GitHub repository.
4. Vercel will automatically detect it as a Next.js project — no build configuration is needed.
5. Under **Environment Variables**, add `ADMIN_PASSWORD`, `ADMIN_SECRET` and `BLOB_READ_WRITE_TOKEN`, as described above. Make sure each one is enabled for both **Production** and **Preview**, so preview deployments of pull requests work too.
6. Click **Deploy**.
7. Once the build completes, Vercel will provide a live URL for the project.
8. To set up a custom domain, go to the project dashboard → **Settings** → **Domains** and add your domain. Then update `SITE_URL` in `src/constants/site.ts`, so the sitemap, search engine links and social media previews use the new address.

### Redeployment

Any subsequent push to the `main` branch will trigger an automatic redeployment on Vercel. Changes to environment variables only take effect after the next deployment.

## Credits

- Thanks to [WebDevSimplified](https://www.youtube.com/@WebDevSimplified) for teaching NextJS.
