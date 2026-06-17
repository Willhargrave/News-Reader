"use client";

import BaseExplanation from "./BaseExplanation";

export default function SiteExplanation() {
  const content = `Use the dropdown to pick from our curated RSS feeds across news, sport, technology, finance, and climate — or paste in any RSS URL of your own. You can add as many feeds as you like before generating, with a limit of 50 articles total.
  Use the slider on each feed to control how many articles to pull from it (up to 20 per feed). When multiple feeds are selected, you can choose whether articles are grouped by source or interleaved together. Links to the original articles are hidden by default — use the Toggle Links button to show them.
  Registering an account lets you build and save your own named feed lists (e.g. Sports, International). You only need a username and password — no email required. Once signed in, use the user icon to adjust your default article count.`;
  return <BaseExplanation title="How It Works" content={content} initiallyExpanded={false} />;
}
