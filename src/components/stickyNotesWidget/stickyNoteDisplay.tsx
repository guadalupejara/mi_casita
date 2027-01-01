"use client";

import React from "react";
import { Note } from "../../Types/types";

interface Props {
  note: Note;
}

function StickyNoteDisplay({ note }: Props) {
  return (
    <div className="p-4 rounded shadow-lg w-full h-full overflow-auto"
    style={{ backgroundColor: note.color }}
    >
      <p>{note.text}</p>
    </div>
  );
}

export default StickyNoteDisplay;