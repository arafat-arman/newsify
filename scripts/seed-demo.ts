// Fills the site with ~240 demo posts with photos (picsum.photos). Safe to re-run (skips existing slugs).
// Usage: npm run db:seed && npm run db:seed-demo
import { config } from "dotenv";
config({ path: ".env.local" });

const PER_CATEGORY = Number(process.env.DEMO_PER_CATEGORY ?? 30);

// Deterministic PRNG so re-runs produce the same slugs.
let seed = 42;
const rnd = () => ((seed = (seed * 1664525 + 1013904223) % 2 ** 32) / 2 ** 32);
const pick = <T,>(a: readonly T[]) => a[Math.floor(rnd() * a.length)];
const fill = (t: string, v: Record<string, readonly string[]>) => t.replace(/\{(\w+)\}/g, (_, k) => pick(v[k]));

const TOPICS: Record<string, { titles: string[]; v: Record<string, readonly string[]> }> = {
  national: {
    titles: [
      "{who} announces new plan to tackle {issue}",
      "{city} residents protest over {issue}",
      "Government approves {money} project for {thing} in {city}",
      "{issue}: what the new policy means for {people}",
      "Floods disrupt life in {city} as rivers swell",
      "{who} vows action after report on {issue}",
      "New {thing} opens in {city}, easing daily commute",
      "Parliament debates bill on {issue}",
    ],
    v: {
      who: ["The prime minister", "The home ministry", "The election commission", "City authorities", "The finance minister"],
      issue: ["traffic congestion", "air pollution", "rising food prices", "power outages", "waterlogging", "road safety", "youth unemployment"],
      city: ["the capital", "Riverport", "Northfield", "Eastbay", "Hillcrest", "the coastal belt"],
      money: ["$120m", "$45m", "$300m", "$2bn", "$85m"],
      thing: ["metro rail", "flyover", "water treatment plant", "bridge", "hospital wing", "bus terminal"],
      people: ["commuters", "farmers", "students", "small traders", "garment workers"],
    },
  },
  world: {
    titles: [
      "{region} leaders meet to discuss {issue}",
      "Ceasefire talks resume as {region} tensions ease",
      "{country} elections: voters head to the polls",
      "UN warns of {issue} crisis in {region}",
      "{country} and {country2} sign landmark {deal} deal",
      "Wildfires force thousands to evacuate in {country}",
      "{country} unveils plan to cut emissions by 2040",
    ],
    v: {
      region: ["Asian", "European", "African", "Gulf", "Latin American", "Pacific"],
      issue: ["climate", "refugee", "food security", "trade", "water"],
      country: ["Norvia", "Kestland", "Aurelia", "Tamberia", "Solvana", "Merovia"],
      country2: ["Valdoria", "Ostrland", "Caldera", "Brenmark"],
      deal: ["trade", "energy", "security", "climate"],
    },
  },
  business: {
    titles: [
      "Stocks {move} as investors weigh {factor}",
      "{company} reports {pct} jump in quarterly profit",
      "Central bank keeps policy rate unchanged amid {factor}",
      "Exports rise {pct} on strong {sector} demand",
      "{company} to invest {money} in new {sector} plant",
      "Remittance inflow hits record high",
      "Fuel prices {move}: what it means for your wallet",
    ],
    v: {
      move: ["rally", "slide", "edge higher", "tumble", "recover"],
      factor: ["inflation data", "global oil prices", "interest rate outlook", "weak currency", "election uncertainty"],
      company: ["Apex Group", "Meridian Textiles", "Bluewave Telecom", "Northstar Foods", "Harbor Steel"],
      pct: ["12%", "8%", "23%", "5%", "31%"],
      money: ["$40m", "$150m", "$75m", "$1.2bn"],
      sector: ["garment", "pharma", "electronics", "leather", "agro-processing"],
    },
  },
  sports: {
    titles: [
      "{team} clinch series with {result}",
      "{player} hits century as {team} dominate day one",
      "Football: {club} stun {club2} in derby",
      "{team} name squad for upcoming {event}",
      "{player} ruled out with injury ahead of {event}",
      "Record crowd watches {club} lift the cup",
      "{player} wins gold at {event}",
    ],
    v: {
      team: ["The Tigers", "Riverport Royals", "The national side", "Eastbay Eagles"],
      player: ["Rahim Ahmed", "Lena Ortiz", "Tamim Khan", "Jade Morgan", "Sakib Noor"],
      result: ["last-over thriller", "dominant win", "nine-wicket victory", "nail-biting finish"],
      club: ["City FC", "United Stars", "Harbor Athletic", "Mohan Rovers"],
      club2: ["Victoria SC", "Old Town FC", "Sheikh Russel", "Phoenix United"],
      event: ["the Asia Cup", "the World Cup qualifiers", "the Commonwealth Games", "the home series"],
    },
  },
  entertainment: {
    titles: [
      "{film} breaks opening-weekend box office record",
      "{star} to lead new streaming drama",
      "Music festival returns to {city} with {n} artists",
      "Review: {film} is a bold, beautiful mess",
      "{star} wins best actor at {award}",
      "Classic play {film} gets a modern revival",
    ],
    v: {
      film: ["'The Monsoon Line'", "'Paper Lanterns'", "'Salt and Silver'", "'Night Ferry'", "'The Long Delta'"],
      star: ["Mira Sen", "Arjun Malik", "Sofia Grant", "Nabil Chowdhury"],
      city: ["the capital", "Riverport", "Hillcrest"],
      n: ["40", "60", "25", "80"],
      award: ["the National Film Awards", "the Silver Reel Festival", "the Critics' Choice gala"],
    },
  },
  opinion: {
    titles: [
      "Why {issue} needs more than quick fixes",
      "Editorial: {issue} demands urgent attention",
      "Our cities must plan for {issue}",
      "The case for investing in {thing}",
      "What young voters really want on {issue}",
    ],
    v: {
      issue: ["climate adaptation", "public transport", "education reform", "food safety", "digital privacy", "healthcare access"],
      thing: ["public libraries", "green spaces", "vocational training", "rural broadband", "clean energy"],
    },
  },
  tech: {
    titles: [
      "{company} launches {product} for local market",
      "Startups raise record {money} in funding this quarter",
      "How AI is changing {field}",
      "Data breach exposes millions of {who} records",
      "Government rolls out {product} for citizen services",
      "{company} opens new R&D centre",
    ],
    v: {
      company: ["Bluewave", "Pixelcraft", "Nimbus Labs", "Orbit Mobile", "Kite Pay"],
      product: ["5G service", "a digital wallet", "a budget smartphone", "an e-ID app", "a ride-share platform"],
      money: ["$90m", "$210m", "$55m"],
      field: ["farming", "healthcare", "classrooms", "banking", "newsrooms"],
      who: ["customer", "patient", "student", "subscriber"],
    },
  },
  lifestyle: {
    titles: [
      "{n} easy {food} recipes for busy weeknights",
      "Weekend getaway: exploring {place}",
      "How to stay healthy during {season}",
      "The rise of {trend} among young professionals",
      "Inside the city's best new {spot}",
    ],
    v: {
      n: ["5", "7", "10"],
      food: ["fish", "lentil", "rice", "vegetarian", "street-style"],
      place: ["the tea gardens", "the hill tracts", "the mangrove coast", "the old city"],
      season: ["monsoon", "winter", "heatwave season"],
      trend: ["urban gardening", "remote work", "thrift fashion", "home baking"],
      spot: ["cafés", "rooftop restaurants", "bookshops", "art galleries"],
    },
  },
};

const SENTENCES = [
  "Officials said the decision followed weeks of consultation with stakeholders across the country.",
  "Experts warned that the impact could be felt for months, particularly among low-income households.",
  "\"We have listened carefully and this is the right step forward,\" a senior official told reporters.",
  "Critics, however, argued that the move did not go far enough and called for greater transparency.",
  "Data released on Monday showed a marked change compared with the same period last year.",
  "Residents interviewed by our correspondent expressed cautious optimism about the plan.",
  "The announcement comes amid growing public pressure and intense debate on social media.",
  "Analysts expect further details to be published later this month.",
  "Several organisations have welcomed the initiative but urged swift implementation.",
  "The opposition said it would raise the matter in the next session.",
  "According to preliminary estimates, the project will directly benefit thousands of people.",
  "Industry insiders say the coming weeks will be crucial in determining the outcome.",
  "Local businesses reported mixed reactions, with some anticipating higher costs in the short term.",
  "A spokesperson declined to comment on the timeline, saying discussions were ongoing.",
];
const BYLINES = ["Staff Correspondent", "Our Correspondent", "Nadia Rahman", "Arif Hossain", "Sarah Kim", "Imran Kabir", "Lena Ortiz", "Desk Report"];

const para = (n: number) => Array.from({ length: n }, () => pick(SENTENCES)).join(" ");
const img = (seedStr: string, w = 1200, h = 675) => `https://picsum.photos/seed/${seedStr}/${w}/${h}`;

(async () => {
  const { db, categories, posts } = await import("../src/db");
  const { slugify } = await import("../src/lib/slug");
  const { docToText } = await import("../src/lib/content");

  const cats = await db.select().from(categories);
  if (!cats.length) throw new Error("No categories. Run `npm run db:seed` first.");

  const now = Date.now();
  const rows: (typeof posts.$inferInsert)[] = [];
  const used = new Set<string>();

  for (const cat of cats) {
    const topic = TOPICS[cat.slug] ?? TOPICS.national;
    for (let i = 0; i < PER_CATEGORY; i++) {
      let title = fill(pick(topic.titles), topic.v);
      let slug = slugify(title);
      while (used.has(slug)) {
        title = fill(pick(topic.titles), topic.v);
        slug = `${slugify(title)}-${Math.floor(rnd() * 1e4)}`;
      }
      used.add(slug);

      const body = {
        type: "doc",
        content: [
          { type: "paragraph", content: [{ type: "text", text: para(3) }] },
          { type: "paragraph", content: [{ type: "text", text: para(4) }] },
          { type: "heading", attrs: { level: 2 }, content: [{ type: "text", text: "What happens next" }] },
          { type: "paragraph", content: [{ type: "text", text: para(3) }] },
          ...(rnd() < 0.5 ? [{ type: "image", attrs: { src: img(`${slug}-inline`, 1000, 600), alt: "" } }] : []),
          { type: "blockquote", content: [{ type: "paragraph", content: [{ type: "text", text: pick(SENTENCES) }] }] },
          { type: "paragraph", content: [{ type: "text", text: para(4) }] },
          { type: "paragraph", content: [{ type: "text", text: para(2) }] },
        ],
      };
      // Spread over the last 90 days, newest first-ish.
      const publishedAt = new Date(now - Math.floor(rnd() * 90 * 864e5) - i * 36e5);
      rows.push({
        title,
        slug,
        excerpt: para(1),
        body,
        bodyText: docToText(body),
        coverImage: img(slug),
        byline: pick(BYLINES),
        categoryId: cat.id,
        published: true,
        featured: false,
        publishedAt,
        createdAt: publishedAt,
        updatedAt: publishedAt,
      });
    }
  }

  // Newest 6 become featured, newest 4 go to the breaking ticker.
  rows.sort((a, b) => b.publishedAt!.getTime() - a.publishedAt!.getTime());
  rows.slice(0, 6).forEach((r) => (r.featured = true));
  rows.slice(0, 4).forEach((r) => (r.breakingAt = new Date()));

  let inserted = 0;
  for (let i = 0; i < rows.length; i += 100) {
    const res = await db.insert(posts).values(rows.slice(i, i + 100)).onConflictDoNothing().returning({ id: posts.id });
    inserted += res.length;
  }
  console.log(`Inserted ${inserted} demo posts (${rows.length - inserted} already existed).`);
  process.exit(0);
})();
