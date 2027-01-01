"use client";

import React, { useState } from "react";
import { Note } from "../../Types/types";
import StickyNoteDisplay from "./stickyNoteDisplay";
import {ChevronRight, ChevronLeft } from "lucide-react";

interface Props {
  notes: Note[];
}
function StickyNotesBoard({notes}: Props) {
  const [currentIndex, setCurrentIndex] = useState(0);
  if (!notes || notes.length === 0) {
    return <div className="h-full w-full rounded bg-black/60 p-4 text-white">No notes available</div>;
  }
  // Stays in range if notes are deleted while the last one is showing.
  const index = Math.min(currentIndex, notes.length - 1);

  const handleNext = () => setCurrentIndex((index + 1) % notes.length);
  const handlePrev = () => setCurrentIndex((index - 1 + notes.length) % notes.length);

  // Up to four notes, starting from the current one. Extras show only when wide.
  const visible = Array.from(
    { length: Math.min(4, notes.length) },
    (_, i) => notes[(index + i) % notes.length],
  );

  return (
    // Mobile first: base styles suit the small size, @sm and @xl react to the widget's own width.
    <div className="sticky-notes-board @container flex h-full w-full flex-col">
      <div className="flex justify-between bg-black/25">
        <button onClick={handlePrev} aria-label="Previous note" className="rounded px-3 py-2">
          <ChevronLeft />
        </button>
        <button onClick={handleNext} aria-label="Next note" className="rounded px-3 py-2">
          <ChevronRight />
        </button>
      </div>
      <div
        className={`grid min-h-0 flex-1 auto-rows-fr gap-1 text-base @sm:text-xl @xl:text-base ${
          visible.length > 1 ? "@xl:grid-cols-2" : ""
        }`}
      >
        {visible.map((note, i) => (
          <div key={i} className={`min-h-0 ${i > 0 ? "hidden @xl:block" : ""}`}>
            <StickyNoteDisplay note={note} />
          </div>
        ))}
      </div>
    </div>
  );
}

export default StickyNotesBoard;