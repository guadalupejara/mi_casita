"use client";

import { useState } from "react";
import { Drawer, Button } from "flowbite-react";
import { PanelRightOpen, PanelRightClose } from 'lucide-react';
import DisplaySettingsForm from "./DrawerForms/displaySettingsForm";
import { DisplayFormValues } from '../../Types/types';

interface DrawerShellProps {
  display: DisplayFormValues;
  onPreview: (draft: DisplayFormValues | null) => void;
  onSave: (values: DisplayFormValues) => void;
  onPin?: (values: DisplayFormValues) => void; // leave out to hide the Pin feature
}

function DrawerShell({ display, onPreview, onSave, onPin }: DrawerShellProps){
  const [open, setOpen] = useState(true);

  return (
    <>
      <div className={`group fixed top-4 bg-zinc-900/60 rounded-full p-3 flex flex-col items-center gap-6 shadow-lg transition-all duration-300 ${
  open ? "right-84" : "right-4"
}`}>
        <Button
          className="text-white hover:text-zinc-400 transition-colors"
          onClick={() => setOpen((prev) => !prev)}
        >
          {open ? <PanelRightClose size={24} /> : <PanelRightOpen size={24} />}
        </Button>

        <span className="pointer-events-none absolute -left-24 top-1/2 -translate-y-1/2
                         scale-0 group-hover:scale-100 transition-transform
                         bg-black text-white text-xs px-2 py-1 rounded shadow">
          Display Settings
        </span>
      </div>

      {open && (
      <Drawer
  open={open}
  onClose={() => setOpen(false)}
  position="right"
  backdrop={false}
  theme={{
    root: {
      base: "fixed z-40 overflow-y-auto bg-zinc-900/60 border-l shadow-lg top-30",
      position: {
        right: {
          on: "right-0 top-0 h-screen w-80",
          off: "right-0 top-0 h-screen w-80 translate-x-full"
        }
      }
    }
  }}
>
     <DisplaySettingsForm
       display={display}
       onPreview={onPreview}
       onSave={onSave}
       onPin={onPin}
     />
        </Drawer>
      )}
    </>
  );
}

export default DrawerShell;