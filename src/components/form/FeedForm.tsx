"use client";

import { FormEvent, useState } from "react";
import AddFeedForm from "./AddFeedForm";
import { Feed } from "../../types";
import { FeedFormProps } from "../../types";
import { Transition } from "@headlessui/react";
import AddFeedExplanation from "../explanation/AddFeedExplanation";
import FeedCategory from "./FeedCategory";
import UrlForm from "./UrlForm";
import SelectDisplayTypeRadio from "./SelectDisplayType";
import GlobalFeedCounter from "./GlobalFeedCounter";
import { useSession } from "next-auth/react";
import { useFeedCountsContext } from "@/app/providers/FeedCountContext";
import { XMarkIcon } from "@heroicons/react/24/outline";

export default function FeedForm({
  availableFeeds,
  siteFeeds,
  refreshFeeds,
  selectedFeeds,
  setSelectedFeeds,
  setArticles,
  setLoading,
  toggleLinks,
  linksVisible,
  loading,
  feedLoading
}: FeedFormProps) {
  const [showAddFeedForm, setShowAddFeedForm] = useState(false);
  const [displayMode, setDisplayMode] = useState<'grouped' | 'interleaved'>('grouped');
  const [collapseCategories, setCollapseCategories] = useState(false);
  const { state: feedCountsState, dispatch, getCountForFeed } = useFeedCountsContext();
  const { data: session } = useSession();
  const [urlInput, setUrlInput] = useState("");
  const urlFeedKey = urlInput.trim().toLowerCase();
  const currentUrlCount = urlInput.trim() !== ""
    ? getCountForFeed(urlFeedKey)
    : feedCountsState.defaultCount;
  const updateUrlCount = (newVal: number) => {
    if (urlInput.trim() !== "") {
      dispatch({
        type: "UPDATE_SINGLE",
        payload: { feedId: urlFeedKey, value: newVal },
      });
    }
  };

  // Group site feeds by category for the dropdown
  const siteFeedsByCategory: Record<string, Feed[]> = {};
  siteFeeds.forEach((feed) => {
    const cat = feed.category || "news";
    if (!siteFeedsByCategory[cat]) siteFeedsByCategory[cat] = [];
    siteFeedsByCategory[cat].push(feed);
  });
  const siteCategories = Object.keys(siteFeedsByCategory).sort();

  // Group user's personal saved feeds by category
  const groupedFeeds: Record<string, Feed[]> = {};
  if (Array.isArray(availableFeeds)) {
    availableFeeds.forEach((feed) => {
      const cat = feed.category || "news";
      if (!groupedFeeds[cat]) groupedFeeds[cat] = [];
      groupedFeeds[cat].push(feed);
    });
  }

  const getLabelForFeed = (link: string): string => {
    const allFeeds = [...siteFeeds, ...availableFeeds];
    const found = allFeeds.find((f) => f.link.toLowerCase() === link.toLowerCase());
    return found ? found.title : link;
  };

  const handleDropdownChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const link = e.target.value;
    if (!link) return;
    const normalized = link.toLowerCase();
    if (!selectedFeeds.includes(normalized)) {
      setSelectedFeeds((prev) => [...prev, normalized]);
      dispatch({
        type: "UPDATE_SINGLE",
        payload: { feedId: normalized, value: feedCountsState.globalCount || feedCountsState.defaultCount },
      });
    }
    e.target.value = "";
  };

  const handleRemoveSelected = (link: string) => {
    setSelectedFeeds((prev) => prev.filter((l) => l !== link));
    dispatch({ type: "REMOVE_SINGLE", payload: link });
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const startTime = Date.now();

    const normalizedSelectedFeeds = selectedFeeds.map((feed) => feed.toLowerCase());
    const combinedFeeds = [...normalizedSelectedFeeds];

    if (urlInput.trim() !== "") {
      const normalizedUrl = urlInput.trim().toLowerCase();
      if (!combinedFeeds.includes(normalizedUrl)) {
        combinedFeeds.push(normalizedUrl);
      }
    }

    const payload = {
      selectedFeeds: combinedFeeds,
      feedStoryCounts: feedCountsState.feedCounts,
      defaultCount: feedCountsState.defaultCount,
      displayMode,
      globalCount: feedCountsState.globalCount || feedCountsState.defaultCount,
    };

    const res = await fetch("/api/fetch-news", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    const data = await res.json();

    if (data.error) {
      setLoading(false);
      alert(data.error);
      return;
    }

    if (data.articles && data.articles.length > 50) {
      setLoading(false);
      alert(
        "You have passed the limit of the number of stories you can generate! Please try again with less than 50"
      );
      return;
    }

    setArticles(data.articles || []);

    const elapsed = Date.now() - startTime;
    const minDelay = 1500;
    if (elapsed < minDelay) {
      setTimeout(() => {
        setLoading(false);
        setSelectedFeeds([]);
        dispatch({ type: "RESET_FEED_COUNTS" });
        setCollapseCategories(true);
        setTimeout(() => setCollapseCategories(false), 100);
      }, minDelay - elapsed);
    } else {
      setLoading(false);
      setSelectedFeeds([]);
      dispatch({ type: "RESET_FEED_COUNTS" });
      setCollapseCategories(true);
      setTimeout(() => setCollapseCategories(false), 100);
    }
  };

  const totalSelected = selectedFeeds.length + (urlInput.trim() !== "" ? 1 : 0);

  return (
    <div>
      {/* Site feed library dropdown + custom URL */}
      <div className="flex flex-col items-center mb-8 gap-4">
        <div className="w-full max-w-md">
          <label className="block text-sm font-semibold mb-2 text-gray-600 uppercase tracking-wide text-center">
            Browse site feeds
          </label>
          <select
            onChange={handleDropdownChange}
            defaultValue=""
            className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-gray-400"
          >
            <option value="" disabled>Select a feed to add...</option>
            {siteCategories.map((cat) => (
              <optgroup key={cat} label={cat.charAt(0).toUpperCase() + cat.slice(1)}>
                {siteFeedsByCategory[cat].map((feed) => (
                  <option
                    key={feed.link}
                    value={feed.link}
                    disabled={selectedFeeds.includes(feed.link.toLowerCase())}
                  >
                    {feed.title}
                    {selectedFeeds.includes(feed.link.toLowerCase()) ? " ✓" : ""}
                  </option>
                ))}
              </optgroup>
            ))}
          </select>
        </div>

        <div className="w-full max-w-md">
          <label className="block text-sm font-semibold mb-2 text-gray-600 uppercase tracking-wide text-center">
            Or paste a custom RSS URL
          </label>
          <UrlForm
            url={urlInput}
            setUrl={setUrlInput}
            articleCount={currentUrlCount}
            setArticleCount={updateUrlCount}
          />
        </div>
      </div>

      {/* Selected feeds staging area */}
      {selectedFeeds.length > 0 && (
        <div className="mb-6">
          <p className="text-sm font-semibold text-gray-600 uppercase tracking-wide mb-2">
            Selected feeds
          </p>
          <div className="flex flex-wrap gap-2">
            {selectedFeeds.map((link) => (
              <span
                key={link}
                className="flex items-center gap-1 px-3 py-1 border border-gray-400 rounded-full text-sm"
              >
                {getLabelForFeed(link)}
                <button
                  type="button"
                  onClick={() => handleRemoveSelected(link)}
                  className="ml-1 text-gray-400 hover:text-gray-700"
                  aria-label={`Remove ${getLabelForFeed(link)}`}
                >
                  <XMarkIcon className="h-3.5 w-3.5" />
                </button>
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Logged-in user's personal saved lists */}
      {session && (
        <div className="mb-6">
          <p className="text-sm font-semibold text-gray-600 uppercase tracking-wide mb-2">
            My saved lists
          </p>
          <button
            type="button"
            onClick={() => setShowAddFeedForm((prev) => !prev)}
            className="mb-4 px-4 py-2 border border-gray-500 text-sm rounded hover:bg-gray-100"
          >
            {showAddFeedForm ? "Hide" : "+ Save a feed to my lists"}
          </button>
          {showAddFeedForm && (
            <div>
              <AddFeedExplanation initiallyExpanded={true} />
              <AddFeedForm
                onFeedAdded={() => {
                  refreshFeeds();
                  setShowAddFeedForm(false);
                }}
                existingCategories={Object.keys(groupedFeeds)}
                siteFeeds={siteFeeds}
              />
            </div>
          )}
          {feedLoading ? (
            <div className="flex flex-col justify-center items-center py-6">
              <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-blue-500" />
              <span className="mt-3 text-gray-500 text-sm">Loading your lists...</span>
            </div>
          ) : Object.keys(groupedFeeds).length === 0 ? (
            <p className="text-sm text-gray-400">No saved lists yet.</p>
          ) : (
            Object.keys(groupedFeeds).map((categoryName) => {
              const feedsInCategory = groupedFeeds[categoryName] || [];
              const isAllSelected = feedsInCategory.every((feed) =>
                selectedFeeds.includes(feed.link.toLowerCase())
              );
              return (
                <FeedCategory
                  key={categoryName}
                  selectedFeeds={selectedFeeds}
                  setSelectedFeeds={setSelectedFeeds}
                  groupedFeeds={groupedFeeds}
                  categoryName={categoryName}
                  isAllSelected={isAllSelected}
                  feedsInCategory={feedsInCategory}
                  refreshFeeds={refreshFeeds}
                  state={feedCountsState}
                  collapse={collapseCategories}
                />
              );
            })
          )}
        </div>
      )}

      {/* Display options (multi-feed) */}
      {totalSelected > 0 && (
        <Transition
          enter="transition-opacity duration-700"
          enterFrom="opacity-0"
          enterTo="opacity-100"
          leave="transition-opacity duration-700"
          leaveFrom="opacity-100"
          leaveTo="opacity-0"
        >
          <div className="p-4 border rounded shadow-lg mb-4">
            {totalSelected > 1 && (
              <SelectDisplayTypeRadio displayMode={displayMode} setDisplayMode={setDisplayMode} />
            )}
            <GlobalFeedCounter />
          </div>
        </Transition>
      )}

      {/* Action buttons */}
      <div className="flex space-x-4 mb-4">
        <button
          type="submit"
          onClick={handleSubmit}
          disabled={loading || totalSelected === 0}
          className={`inline-block px-4 py-2 border border-gray-500 text-sm rounded ${
            loading || totalSelected === 0
              ? "opacity-50 cursor-not-allowed"
              : "hover:bg-gray-100"
          }`}
        >
          {loading ? "Loading..." : "Generate News Articles"}
        </button>
        <button
          type="button"
          onClick={toggleLinks}
          className={`inline-block px-4 py-2 border border-gray-500 text-sm rounded transition-transform transform active:scale-95 active:shadow-inner ${
            linksVisible
              ? "bg-blue-500 text-white"
              : "bg-transparent text-gray-500 hover:bg-gray-100"
          }`}
        >
          Toggle Links
        </button>
      </div>
    </div>
  );
}
