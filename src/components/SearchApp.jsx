import React, { useEffect, useState, useRef } from "react";
import data from "../utils/data.json";
import { normalizeType } from "../utils/normalize";
import { highlight } from "../utils/highlight";
import SVGs from "../assets/Icon_svg";
import useAnimatedCounts from "../hooks/useAnimatedCounts";


// All the categories/tabs of results.
const ALL_CATS = ["files", "people", "chats", "lists"];

export default function SearchApp() {
  const [query, setQuery] = useState("");
  const [expanded, setExpanded] = useState(false);
  const [loading, setLoading] = useState(false);
  const [visibleCats, setVisibleCats] = useState({
    files: true,
    people: true,
    chats: true,
    lists: false
  });
  const [activeTab, setActiveTab] = useState("all");
  const [results, setResults] = useState([]);
  const [showSettings, setShowSettings] = useState(false);
  const [copiedText, setCopiedText] = useState("");
  const inputRef = useRef(null);
  const containerRef = useRef(null);

  const { animated: animatedCounts, animateTo, reset: resetAnimated, setAnimated } = useAnimatedCounts();

  useEffect(() => {
    // Focus to input when expanded=true
    if (expanded) inputRef.current?.focus();
  }, [expanded]);

  function onKeyDown(e) {
    // Expand & Search on pressing 'Enter'
    if (e.key === "Enter") {
      if (!expanded) setExpanded(true);
      triggerSearch();
    }
  }

  useEffect(() => {
    // Focus on searchbox(Input) on pressing S
    function handleKeyDown(e) {
      // focus on input, if not typing 's' in another input/textarea
      if (e.key.toLowerCase() === "s" && e.target.tagName !== "INPUT" && e.target.tagName !== "TEXTAREA") {
        e.preventDefault(); // prevent accidental "s" character being typed somewhere else
        inputRef.current?.focus();
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  function triggerSearch() {
    // reset animated counts to zero at the start of a new search
    setAnimated({ files: 0, people: 0, chats: 0, lists: 0, all: 0 });

    // Start loading + Skeleton for 2 seconds
    setLoading(true);
    setShowSettings(false);
    setResults([]); // No results during loading
    setTimeout(() => {
      const q = query.trim().toLowerCase();
      const filtered = data.filter((it) => {
        const type = normalizeType(it.type);
        if (!visibleCats[type]) return false;
        if (!q) return true; // if empty query we still show everything in enabled cats
        return (
          (it.title && it.title.toLowerCase().includes(q)) ||
          (it.meta && it.meta.toLowerCase().includes(q))
        );
      });
      setResults(filtered);
      setLoading(false);
      // set default active tab to all
      setActiveTab("all");

      // animate counts from 0 -> actual counts when loading finishes
      animateTo(counts());
    }, 2000);
  }

  function counts() {
    // Calculates counts of results in each tabs.
    const q = query.trim().toLowerCase();
    const c = { files: 0, people: 0, chats: 0, lists: 0, all: 0 };
    data.forEach((it) => {
      const type = normalizeType(it.type);
      if (!visibleCats[type]) return;
      const matches =
        !q ||
        (it.title && it.title.toLowerCase().includes(q)) ||
        (it.meta && it.meta.toLowerCase().includes(q));
      if (matches) {
        c[type] = (c[type] || 0) + 1;
        c.all++;
      }
    });
    return c;
  }

  function toggleCategory(cat) {
    // Displaying and removing of tabs, default 'files' is true if none is true
    setVisibleCats((s) => {
      const next = { ...s, [cat]: !s[cat] };
      if (!Object.values(next).some(Boolean)) next.files = true;
      return next;
    });
  }

  const visibleTabs = ["all", ...ALL_CATS.filter((cat) => visibleCats[cat])];

  const displayedResults =
    activeTab === "all" ? results : results.filter((r) => normalizeType(r.type) === activeTab);

  return (
    <div className="search-shell">
      <div className={`search-card ${expanded ? "expanded" : "compact"}`} ref={containerRef}>
        {/* Top row: input + clear*/}
        <div className="top-row">
          <div className="input-wrap">
            {loading ? 
              <div className="spinner" aria-hidden />
              :
              <div className="search-icon"><img src={new URL('../assets/search-icon.svg', import.meta.url).href} alt="" /></div>
            }
            <div className="inputbox">
              <input
                ref={inputRef}
                placeholder="Searching is easier"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={onKeyDown}
              />
            </div>
          </div>

          <div className="right-actions">
            {
              !expanded ?
                <div className="quickaccess">
                  <img src={new URL('../assets/s-key.png', import.meta.url).href} alt="" />
                  <p>quick access</p>
                </div>
                :
                <button
                  className="clear-btn"
                  onClick={() => {
                    setQuery("");
                    setResults([]);
                    setExpanded(false);
                    setShowSettings(false);
                    setLoading(false);

                    // reset animated counts when cleared
                    resetAnimated();
                  }}
                >
                  Clear
                </button>
            }
          </div>
        </div>

        {/* Tabs + underline + settings*/}
        {expanded && (
          <div className="tabs-row">
            <div className="tabs-left">
              {visibleTabs.map((t) => (
                <button
                  key={t}
                  className={`tab ${activeTab === t ? "active" : ""}`}
                  onClick={() => setActiveTab(t)}
                >
                  <span className="tab-label">{t === "all" ? "All" : t[0].toUpperCase() + t.slice(1)}</span>
                  <span className="tab-count">{t === "all" ? animatedCounts.all : animatedCounts[t]}</span>
                </button>
              ))}
            </div>

            {/* Settings icon + pop-up */}
            <div className="tabs-right">
              <div className="gear-wrap">
                <button
                  className="gear-btn"
                  onClick={() => {
                    setShowSettings((s) => !s);
                    document.querySelector('.settings-icon').classList.toggle("rotated");
                  }}
                  aria-label="settings"
                >
                  <img className="settings-icon" src={new URL('../assets/settings.svg', import.meta.url).href} alt="" />
                </button>
                {showSettings && (
                  <div className="settings-pop">
                    {ALL_CATS.map((cat) => (
                      <label className="settings-row" key={cat}>
                        <div className="settings-left">
                          <span className="settings-row-icon">
                            {cat === "files" ? <SVGs name={'files'} />
                            : cat === "people" ? <SVGs name={'people'} />
                            : cat === "chats" ? <SVGs name={'chats'} />
                            : <SVGs name={'lists'} />}
                          </span>
                          <div className="settings-label">{cat[0].toUpperCase() + cat.slice(1)}</div>
                        </div>

                        {/* Toggle Switch */}
                        <button
                          type="button"
                          role="switch"
                          aria-checked={visibleCats[cat]}
                          aria-label={`${cat} visibility`}
                          className={`toggle-switch ${visibleCats[cat] ? "on" : ""}`}
                          onClick={() => toggleCategory(cat)}
                        >
                          <span className="toggle-thumb" />
                        </button>
                      </label>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        <div className="divider" />

        {/* Body area: skeleton / results */}
        <div className="body-area">
          {/* Skeleton when loading = true */}
          {loading ? (
            <div className="skeleton-list">
              {[...Array(6)].map((_, i) => (
                <div className="s-row" key={i}>
                  <div className="s-icon" />
                  <div className="s-lines">
                    <div className="s-line short" />
                    <div className="s-line" />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            // Results if loading = false
            <div className="results-list">
              {displayedResults.length === 0 ? (
                <div className="empty-state">
                  <div className="empty-ghost" />
                  <div>No results</div>
                </div>
              ) : (
                displayedResults.map((r) => (
                  <div className="result-row" key={r.id}>
                    <div className={`avatar ${r.type}`}>
                      <img src={r.avatar} alt="" />
                    </div>
                    <div className="result-main">
                      <div className="result-title">{highlight(r.title, query)}</div>
                      <div className="result-meta">{r.meta}</div>
                    </div>
                    
                    <div className="hoverside">
                      {/* Copy link */}
                      <div
                        className="link"
                        onClick={() => {
                          const textToCopy = 'https://murdock9803.github.io/Ayush-Portfolio/';
                          navigator.clipboard.writeText(textToCopy);
                          setCopiedText(textToCopy);
                          setTimeout(() => setCopiedText(""), 2000);
                        }}
                        style={{ cursor: "pointer", position: "relative" }}
                        title="Copy link to an amazing site"
                      >
                        <img src={new URL('../assets/link.png', import.meta.url).href} alt="" />
                        {copiedText === ('https://murdock9803.github.io/Ayush-Portfolio/') && (
                          <span
                            style={{
                              position: "absolute",
                              top: "-1.5rem",
                              left: "50%",
                              transform: "translateX(-50%)",
                              background: "#333",
                              color: "#fff",
                              padding: "2px 6px",
                              borderRadius: "4px",
                              fontSize: "12px",
                              whiteSpace: "nowrap",
                            }}
                          >
                            Copied!
                          </span>
                        )}
                      </div>

                      {/* Open in new tab */}
                      <div
                        className="newtab"
                        onClick={() => window.open('https://murdock9803.github.io/Ayush-Portfolio/', "_blank", "noopener,noreferrer")}
                        style={{ cursor: "pointer" }}
                        title="Open an amazing site in a new tab"
                      >
                        <img src={new URL('../assets/new-tab.png', import.meta.url).href} alt="" />
                        <p>New Tab</p>
                      </div>
                    </div>

                  </div>
                ))
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
