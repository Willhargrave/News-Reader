"use client";

import BaseExplanation from "./BaseExplanation";
import type { FeedAddExplanationProps } from "@/types";

export default function AddFeedExplanation({ initiallyExpanded = false }: FeedAddExplanationProps) {
  const content = `To save a feed to one of your personal lists, use the "Site feed" tab to pick directly from our curated library, or switch to "Custom URL" to add any RSS feed by URL.
  Either way, you'll be asked to choose a list name (e.g. Sports, International) — type a new one or pick from your existing lists. Your saved lists appear below the feed selector so you can quickly select them for future sessions.
  Custom URL note: RSS feed URLs typically end with /rss, /feed, or .xml. If the preview fails, double-check that the URL points directly to an RSS feed in XML format.`;
  return <BaseExplanation title="How to Add a Feed" content={content} initiallyExpanded={initiallyExpanded} />;
}
