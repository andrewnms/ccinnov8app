// Pictures and links for the Serious Misfits page. Every word lives in words.json.
// Each picture appears in exactly one place on the page.

export const discord = "https://discord.gg/KdtyXXj8Mn";

const art = (f: string, alt: string) => ({ src: `/art/${f}`, alt: `Poster art: ${alt}` });

export const reel = [
  art("reel-1.webp", "students bursting through a kicked-open door"),
  art("reel-2.webp", "a student sprinting down a hallway with a laptop and a sandwich"),
  art("reel-3.webp", "a crowd of raised hands, one holding up a glowing phone"),
  art("reel-4.webp", "misfits on a rooftop at night with laptops and pizza"),
];

export const batch = {
  src: "/photos/batch-wide.webp",
  small: "/photos/batch-1200.webp",
  alt: "A big group of students in green La Salle Misfits shirts posing together",
};

// One poster per graduate letter (generated art, not photos of real people).
export const work = [
  art("card-1.webp", "a student arm-wrestling a grinning copy of themselves"),
  art("card-2.webp", "a student climbing out of a classroom window while a phone records the lecture"),
  art("card-3.webp", "a skateboarder wiping out and laughing on the way back up"),
  art("card-andrew.webp", "a student devouring a feast made of sketchbooks, blueprints and lessons"),
  art("card-5.webp", "a creative painting a giant vision while the laptop drowns in errors"),
  art("card-6.webp", "a wall of crossed-out tally marks and one huge yellow star"),
];

export const flipbook = [
  art("book-1.webp", "a mailbox exploding with letters"),
  art("book-2.webp", "a paper airplane letter soaring over rooftops"),
  art("book-3.webp", "a student reading a letter by flashlight under a blanket"),
  art("book-4.webp", "a pigeon in sunglasses delivering a rolled-up letter"),
  art("book-5.webp", "a student in front of a wall of pinned letters and red string"),
];

export const services = [
  art("build.webp", "students building a cardboard rocket with tape and a laptop"),
  art("cheat.webp", "a winking student sliding a startup cheat sheet out of a sleeve"),
  art("rules.webp", "two hands snapping a school ruler in half"),
];

export const bowei = { src: "/photos/bowei-4x5.webp", alt: "Bowei Gai, the Serious Misfits instructor" };
export const moonshot = art("moonshot.webp", "a tiny student aiming a cardboard rocket at a giant moon");
export const questions = art("questions.webp", "a student yelling a storm of question marks through a megaphone");

export const fan = [
  art("fan-1.webp", "a student pitching on stage to a row of judges"),
  art("fan-2.webp", "a team hoisting a giant trophy while money rains down"),
  art("fan-3.webp", "a 3 a.m. all-nighter, one teammate asleep on the keyboard"),
  art("fan-4.webp", "two rival teams facing off across a table"),
  art("fan-5.webp", "three students attacking a giant whiteboard brainstorm"),
  art("fan-6.webp", "a student showing off the app they built"),
  art("fan-7.webp", "misfits collapsed together after a long night of building"),
];

// No photos of the graduates yet, so each letter card wears a color.
export const letterColors = ["var(--yellow)", "var(--blue)", "#ff4a2e", "var(--black)"];

export const pages = ["#top", "#letters", "#about", "#term", discord];
export const navHrefs = ["#letters", "#about", "#term"];
