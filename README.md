# Strona ślubna

Static site: Tailwind CSS v4 + a little plain JavaScript. `assets/styles.css` is already built.

## Publish on GitHub Pages
1. Create a repository and push the contents of this folder to `main`.
2. Settings → Pages → Deploy from a branch → `main`, `/ (root)`.

## Edit
    npm install
    npm run dev     # rebuilds CSS while you edit
    npm run build   # before committing
Text-only edits need no rebuild. New Tailwind classes do.

## To replace
- [ ] Names, date, city (index.html; search for `Anna`, `Piotr`, `2027`, `Kraków`)
- [ ] Date also in `data-date`, `<time datetime>` and `assets/slub.ics` (times there are UTC; summer in Poland is UTC+2)
- [ ] Everything in [square brackets], phone numbers, map links
- [ ] Form: create one at formspree.io and replace `TWOJ_ID`; send a test
- [ ] Photo: `assets/zdjecie.svg`

## Privacy
GitHub Pages sites are public. `noindex` keeps search engines away but is not a password.
Do not publish a bank account number or anything you would not want strangers to see.
The repository itself is also visible if it is public.

Fonts: Lora and DM Sans, SIL Open Font License.
