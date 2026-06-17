"use client";

import { useState, FormEvent } from "react";
import { AddFeedFormProps } from "@/types";

export default function AddFeedForm({ onFeedAdded, existingCategories, siteFeeds }: AddFeedFormProps) {
  const [mode, setMode] = useState<"site" | "url">("site");

  // Site feed mode
  const [selectedLink, setSelectedLink] = useState("");
  const [siteCategory, setSiteCategory] = useState("");
  const [siteError, setSiteError] = useState("");
  const [siteLoading, setSiteLoading] = useState(false);

  // Custom URL mode
  const [feedUrl, setFeedUrl] = useState("");
  const [previewTitle, setPreviewTitle] = useState("");
  const [previewCategory, setPreviewCategory] = useState("");
  const [urlError, setUrlError] = useState("");
  const [urlLoading, setUrlLoading] = useState(false);
  const [stage, setStage] = useState<"input" | "preview">("input");

  const groupedSiteFeeds: Record<string, typeof siteFeeds> = {};
  siteFeeds.forEach((feed) => {
    const cat = feed.category || "news";
    if (!groupedSiteFeeds[cat]) groupedSiteFeeds[cat] = [];
    groupedSiteFeeds[cat].push(feed);
  });

  const handleSiteFeedSave = async (e: FormEvent) => {
    e.preventDefault();
    if (!selectedLink || !siteCategory.trim()) return;
    setSiteLoading(true);
    setSiteError("");
    const feed = siteFeeds.find((f) => f.link === selectedLink);
    try {
      const res = await fetch("/api/add-feed", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          link: selectedLink,
          title: feed?.title || selectedLink,
          category: siteCategory.trim().toLowerCase(),
        }),
      });
      if (!res.ok) {
        const data = await res.json();
        setSiteError(data.error || "Error saving feed");
      } else {
        onFeedAdded();
        setSelectedLink("");
        setSiteCategory("");
      }
    } catch (err) {
      console.error(err);
      setSiteError("Error saving feed");
    }
    setSiteLoading(false);
  };

  const handlePreview = async (e: FormEvent) => {
    e.preventDefault();
    setUrlLoading(true);
    setUrlError("");
    try {
      const res = await fetch("/api/preview-feed", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ link: feedUrl }),
      });
      if (!res.ok) {
        const data = await res.json();
        setUrlError(data.error || "Error previewing feed");
      } else {
        const data = await res.json();
        setPreviewTitle(data.title);
        setPreviewCategory(data.category);
        setStage("preview");
      }
    } catch (err) {
      console.error(err);
      setUrlError("Error previewing feed");
    }
    setUrlLoading(false);
  };

  const handleConfirm = async (e: FormEvent) => {
    e.preventDefault();
    setUrlLoading(true);
    setUrlError("");
    try {
      const res = await fetch("/api/add-feed", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          link: feedUrl,
          title: previewTitle,
          category: previewCategory,
        }),
      });
      if (!res.ok) {
        const data = await res.json();
        setUrlError(data.error || "Error adding feed");
      } else {
        onFeedAdded();
        setFeedUrl("");
        setPreviewTitle("");
        setPreviewCategory("");
        setStage("input");
      }
    } catch (err) {
      console.error(err);
      setUrlError("Error adding feed");
    }
    setUrlLoading(false);
  };

  const handleCancel = () => {
    setStage("input");
    setPreviewTitle("");
    setPreviewCategory("");
    setUrlError("");
  };

  return (
    <div className="p-4 border rounded mb-4">
      {/* Mode toggle */}
      <div className="flex space-x-2 mb-4">
        <button
          type="button"
          onClick={() => setMode("site")}
          className={`px-3 py-1 text-sm border rounded ${mode === "site" ? "bg-black text-white dark:bg-gray-700" : "hover:bg-gray-100"}`}
        >
          Site feed
        </button>
        <button
          type="button"
          onClick={() => setMode("url")}
          className={`px-3 py-1 text-sm border rounded ${mode === "url" ? "bg-black text-white dark:bg-gray-700" : "hover:bg-gray-100"}`}
        >
          Custom URL
        </button>
      </div>

      {/* Site feed mode */}
      {mode === "site" && (
        <form onSubmit={handleSiteFeedSave}>
          <div className="mb-3">
            <label className="block text-sm mb-1">Choose a feed</label>
            <select
              value={selectedLink}
              onChange={(e) => setSelectedLink(e.target.value)}
              className="w-full border rounded px-3 py-2 text-sm"
              required
            >
              <option value="" disabled>Select a feed...</option>
              {Object.keys(groupedSiteFeeds).sort().map((cat) => (
                <optgroup key={cat} label={cat.charAt(0).toUpperCase() + cat.slice(1)}>
                  {groupedSiteFeeds[cat].map((feed) => (
                    <option key={feed.link} value={feed.link}>{feed.title}</option>
                  ))}
                </optgroup>
              ))}
            </select>
          </div>
          <div className="mb-3">
            <label className="block text-sm mb-1">Save to list</label>
            <input
              type="text"
              list="siteExistingCategories"
              value={siteCategory}
              onChange={(e) => setSiteCategory(e.target.value)}
              placeholder="e.g. Sports, International..."
              className="w-full border rounded px-3 py-2 text-sm"
              required
            />
            <datalist id="siteExistingCategories">
              {existingCategories.map((cat) => (
                <option key={cat} value={cat.charAt(0).toUpperCase() + cat.slice(1)} />
              ))}
            </datalist>
          </div>
          <button
            type="submit"
            disabled={siteLoading || !selectedLink}
            className="px-4 py-2 border rounded text-sm hover:bg-gray-100 disabled:opacity-50"
          >
            {siteLoading ? "Saving..." : "Save to list"}
          </button>
          {siteError && <p className="text-red-500 mt-2 text-sm">{siteError}</p>}
        </form>
      )}

      {/* Custom URL mode */}
      {mode === "url" && (
        <>
          {stage === "input" && (
            <form onSubmit={handlePreview}>
              <label className="block mb-2 text-sm">Enter RSS Feed URL</label>
              <input
                type="url"
                value={feedUrl}
                onChange={(e) => setFeedUrl(e.target.value)}
                className="w-full p-2 border rounded mb-2 text-sm"
                placeholder="https://example.com/rss"
                required
              />
              <button
                type="submit"
                disabled={urlLoading}
                className="px-4 py-2 border rounded text-sm hover:bg-gray-100 disabled:opacity-50"
              >
                {urlLoading ? "Loading..." : "Preview Feed"}
              </button>
              {urlError && <p className="text-red-500 mt-2 text-sm">{urlError}</p>}
            </form>
          )}
          {stage === "preview" && (
            <form onSubmit={handleConfirm}>
              <div className="mb-3">
                <label className="block text-sm mb-1">Feed title</label>
                <input
                  type="text"
                  value={previewTitle}
                  onChange={(e) => setPreviewTitle(e.target.value)}
                  className="w-full border rounded px-3 py-2 text-sm"
                  required
                />
              </div>
              <div className="mb-3">
                <label className="block text-sm mb-1">Save to list</label>
                <input
                  type="text"
                  list="urlExistingCategories"
                  value={previewCategory}
                  onChange={(e) => setPreviewCategory(e.target.value)}
                  placeholder="e.g. Sports, International..."
                  className="w-full border rounded px-3 py-2 text-sm"
                  required
                />
                <datalist id="urlExistingCategories">
                  {existingCategories.map((cat) => (
                    <option key={cat} value={cat.charAt(0).toUpperCase() + cat.slice(1)} />
                  ))}
                </datalist>
              </div>
              <div className="flex space-x-2">
                <button
                  type="submit"
                  disabled={urlLoading}
                  className="px-4 py-2 border rounded text-sm hover:bg-gray-100 disabled:opacity-50"
                >
                  {urlLoading ? "Adding..." : "Confirm"}
                </button>
                <button
                  type="button"
                  onClick={handleCancel}
                  className="px-4 py-2 border rounded text-sm hover:bg-gray-100"
                >
                  Cancel
                </button>
              </div>
              {urlError && <p className="text-red-500 mt-2 text-sm">{urlError}</p>}
            </form>
          )}
        </>
      )}
    </div>
  );
}
