# Study: mammothmurals.com

This folder is a working copy of the mammothmurals.com home page. It uses their words, layout and motion, so we can learn why it works before we turn it into Serious Misfits.

Do not deploy it. Their photos, fonts and sprite art live in `public/ref/`. That folder is in `.gitignore`. To get the files again, run `npm run fetch-ref`.

## Run it

```
npm install
npm run fetch-ref
npm run dev
```

## How it was checked

At 1920, 1440, 1024, 820, 600 and 390 px wide, 49 key boxes land within 2 px of the original. The scripts live in `/tmp/mmtools` (`cmp.js`, `behave.js`) and are not kept in the repo.

## The intent behind the design

**1. Two typefaces do all the work.** Obviously Condensed Black carries every display word. Suisse Intl Medium carries every sentence. There's no third face and no middle weight. Loud words and quiet sentences make the hierarchy obvious from across the room.

**2. Headlines fill the frame.** "OUR WORK", "TESTIMONIALS" and the footer wordmark are sized by script (`data-fit-text`) to span the full width, edge to edge. They read like a wall painted to the brick.

**3. The hand-drawn art "boils."** Each drawing is a 4-frame sprite sheet played with `steps(4)` at 8 fps. The art never sits still, the way a hand-made animation jitters. That one trick says "made by hand" with no copy at all. The spray blob behind "Don't let blank walls waste potential" is literally paint over the headline. The headline is the wall, and the sentence is the mural on it.

**4. Sections are colored slabs that stack.** Yellow, cream, blue, cream, yellow, then a black card. On desktop, each slab rises over the one before it while that one sinks 20% (`data-stacking-card`). Scrolling feels like posters pasted on top of each other.

**5. Everything snaps to a 12-column grid with 1 rem gutters.** The hero reel is 3 columns. The work cards are 6. The services thumbnails are columns 11 to 12. The FAQ starts at column 6. Every size is fluid between a 320 px and a 1600 px screen, so the page scales instead of jumping.

**6. Every control answers twice.** Buttons flip a second face up from below in 3D. Links roll their letters up one at a time. Work cards shrink, tint yellow, show corner dots and slide in an arrow chip. The arrow CTAs blink yellow in a chase. The closing photo fan kicks away from your cursor with real momentum. Nothing on the page is dead to the touch.

**7. The nav gets out of the way.** Scroll down and the logo slides left, the links lift up and the CTA slides right. Scroll up and they all come back. On phones, the menu is a yellow card that swings up from the corner.

**8. Proof runs all the way down.** Partner logos cycle in place. Then come six projects with year and type, a "25+ years" stat, three named testimonials, a 5-star line and press logos. Every claim on the page has a face or a logo next to it.
