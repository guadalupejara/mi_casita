"use client";
import dynamic from "next/dynamic";
import { useRouter } from "next/router";
import { useEffect, useMemo, useRef, useState } from "react";
import { Pin } from "lucide-react";
import toast from "react-hot-toast";
import PinInput from "../components/common/pinInput";
import WidgetWheelContainer from "../components/widgetWheel/widgetWheelContainer";
import WindowWidget from "../components/window/windowWidget";
import StickyNotesBoard from "../components/stickyNotesWidget/stickyNotesWidget";
import { cellsFor, fitToGrid, isFree } from "../lib/placement";
import { Display, DisplayFormValues, UserProfile, Note, PlacedWidget, WidgetSize } from "../Types/types";
import {
  DisplayServiceError,
  loadDisplay,
  saveDisplay,
  toFormValues,
} from "../Services/displaySetting";
import { toastSuccessOptions } from "../styles/toastStyle";

interface WindowsProps {
  userProfile: UserProfile | null;
  notes: Note[];
}

const DrawerShell = dynamic(
  () => import("../components/drawer/drawerShell"),
  { ssr: false }
);
// The Pin / display mode is switched off for now: it could lock you out of the
// settings. Set to true to bring it back.
const PIN_ENABLED = false;
// Built for the browser of an 11" tablet (about 1280 x 800, 16:10).
const RATIO = { landscape: 16 / 10, portrait: 10 / 16 };

// TypeScript 4.9's DOM types don't include the Screen Wake Lock API yet.
interface WakeLockHandle {
  release: () => Promise<void>;
}
type NavigatorWithWakeLock = Navigator & {
  wakeLock?: { request: (type: "screen") => Promise<WakeLockHandle> };
};

export default function Windows({ userProfile, notes }: WindowsProps) {
  const router = useRouter();
  const uid = userProfile?.uid;

  const [display, setDisplay] = useState<Display | null>(null);
  // Unsaved edits from the settings form. In memory only: no network.
  const [draft, setDraft] = useState<DisplayFormValues | null>(null);
  const [pinPadOpen, setPinPadOpen] = useState(false);
  const [pinEntry, setPinEntry] = useState("");
  // Widgets currently on the window. Front end only for now.
  const [placedWidgets, setPlacedWidgets] = useState<PlacedWidget[]>([]);
  const holdTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  // /windows?id=<displayId> opens a specific window. With no id, the user's
  // first window opens and the id is added to the URL so it can be bookmarked.
  const queryId = typeof router.query.id === "string" ? router.query.id : undefined;

  useEffect(() => {
    if (!uid || !router.isReady) return;
    let cancelled = false;
    loadDisplay(uid, queryId)
      .then((loaded) => {
        if (cancelled) return;
        setDisplay(loaded);
        if (!queryId) {
          router.replace({ pathname: "/windows", query: { id: loaded.id } }, undefined, {
            shallow: true,
          });
        }
      })
      .catch((error: DisplayServiceError) => {
        console.error(error);
        toast.error(error.message);
      });
    return () => {
      cancelled = true;
    };
  }, [uid, router.isReady, queryId]);

    const saved = useMemo(() => {
    if (!display) return null;
    const values = toFormValues(display);
    // While Pin is off, ignore a saved "locked: true" so a window can never open locked.
    // (The next Save writes locked: false back to Firebase.)
    return PIN_ENABLED ? values : { ...values, locked: false };
  }, [display]);
  const active = draft ?? saved; // what the canvas renders
  const locked = saved?.locked ?? false;

  // The only place that writes to Firebase.
   // The only place that writes to Firebase.
  const save = async (next: DisplayFormValues): Promise<boolean> => {
    if (!display) return false;
    const previous = display;
    const optimistic = { ...display, ...next };
    setDisplay(optimistic); // optimistic; no re-read afterwards
    setDraft(null);
    try {
      setDisplay(await saveDisplay(optimistic));
      return true;
    } catch (error) {
      console.error(error);
      setDisplay(previous);
      toast.error(error instanceof DisplayServiceError ? error.message : "Couldn't save window settings");
      return false;
    }
  };

  // Used by the Save Settings button: confirms with a toast once the save has gone through.
  const handleSave = async (values: DisplayFormValues) => {
    if (await save(values)) {
      toast.success('Window settings saved!', toastSuccessOptions);
    }
  };
  // Fullscreen has to be requested synchronously inside the tap.
  const pin = (values: DisplayFormValues) => {
    if (values.fullscreen) {
      document.documentElement.requestFullscreen?.().catch(() => {});
    }
    save({ ...values, locked: true });
  };

  const doUnlock = () => {
    if (!saved) return;
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    save({ ...saved, locked: false });
  };

  // After the 1-second hold: ask for the PIN if one is set, otherwise unlock.
  const requestUnlock = () => {
    if (saved?.pinLockEnabled && saved.pinCode) {
      setPinEntry("");
      setPinPadOpen(true);
    } else {
      doUnlock();
    }
  };

  const handlePinChange = (value: string) => {
    setPinEntry(value);
    if (value.length < 4) return;
    if (value === saved?.pinCode) {
      setPinPadOpen(false);
      setPinEntry("");
      doUnlock();
    } else {
      toast.error("Wrong PIN");
      setPinEntry("");
    }
  };

  // Display-mode behavior: keep the screen awake while pinned.
  const keepAwake = saved?.keepAwake ?? false;
  useEffect(() => {
    if (!locked || !keepAwake) return;
    let lock: WakeLockHandle | undefined;
    (navigator as NavigatorWithWakeLock).wakeLock
      ?.request("screen")
      .then((l) => (lock = l))
      .catch(() => {});
    return () => {
      lock?.release().catch(() => {});
    };
  }, [locked, keepAwake]);

  if (!active) return <div className="w-screen bg-black" style={{ height: "100dvh" }} />;

  const ratio = RATIO[active.orientation];
  const { columns, rows, gap, showLines } = active.grid;
  const background =
    active.background.type === "image"
      ? { backgroundImage: `url(${active.background.value})` }
      : { backgroundColor: active.background.value };

  // A drop onto another widget is ignored, so it returns to where it was.
  const moveWidget = (moved: PlacedWidget) => {
    const spot = fitToGrid(moved, active.grid);
    if (!isFree(spot, placedWidgets, active.grid)) return;
    setPlacedWidgets((list) => list.map((widget) => (widget.id === spot.id ? spot : widget)));
  };

  // The widget as it would look at another size, kept on the grid.
  const resized = (widget: PlacedWidget, size: WidgetSize) =>
    fitToGrid({ ...widget, size, ...cellsFor(widget.id, size, active.grid) }, active.grid);

  return (
    <div
      // 100dvh keeps the layout correct while the browser's address bar shows or hides.
      style={{ height: "100dvh" }}
      className={`w-screen bg-black flex items-center justify-center overflow-hidden ${
        locked && active.hideCursor ? "cursor-none" : ""
      }`}
    >
      {/* The window canvas. The widget layer will go inside this box. */}
      <div
        data-display-id={display?.id}
        className="relative bg-cover bg-center overflow-hidden"
        style={{
          aspectRatio: String(ratio),
          width: `min(100vw, calc(100dvh * ${ratio}))`,
          ...background,
        }}
      >
        {!locked && showLines && (
          <div
            className="absolute inset-0 grid pointer-events-none"
            style={{
              gridTemplateColumns: `repeat(${columns}, 1fr)`,
              gridTemplateRows: `repeat(${rows}, 1fr)`,
              gap,
            }}
          >
            {Array.from({ length: columns * rows }).map((_, i) => (
              <div key={i} className="border border-white/30 rounded-sm" />
            ))}
          </div>
        )}

        {placedWidgets.map((widget) => (
          <WindowWidget
            key={widget.id}
            widget={widget}
            grid={active.grid}
            movable={!locked}
            onMove={moveWidget}
            canResize={(size) => isFree(resized(widget, size), placedWidgets, active.grid)}
            onResize={(size) => moveWidget(resized(widget, size))}
          >
            {widget.id === "stickyNotes" && <StickyNotesBoard notes={notes ?? []} />}
          </WindowWidget>
        ))}

        {!locked && (
          <WidgetWheelContainer
            placed={placedWidgets}
            grid={active.grid}
            onChange={setPlacedWidgets}
          />
        )}
      </div>

      {locked ? (
        <button
          onPointerDown={() => {
            holdTimer.current = setTimeout(requestUnlock, 1000);
          }}
          onPointerUp={() => clearTimeout(holdTimer.current)}
          onPointerLeave={() => clearTimeout(holdTimer.current)}
          onPointerCancel={() => clearTimeout(holdTimer.current)}
          // Long-press on Android would otherwise open a context menu.
          onContextMenu={(e) => e.preventDefault()}
          aria-label="Hold to unlock window"
          className="fixed right-4 top-4 p-4 rounded-full text-white bg-zinc-900/40 opacity-20 hover:opacity-100 transition-opacity select-none touch-none"
        >
          <Pin size={24} />
        </button>
      ) : (
        saved && (
                    <DrawerShell
            display={saved}
            onPreview={setDraft}
            onSave={handleSave}
            onPin={PIN_ENABLED ? pin : undefined}
          />
        )
      )}

      {/* PIN pad: shown when unlocking a window that has a PIN lock */}
      {pinPadOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70">
         <div className="w-72 max-w-[90vw] bg-zinc-900 text-white rounded-2xl p-6 flex flex-col gap-4 shadow-2xl">
  <div className="text-lg font-semibold text-center">Enter PIN to unlock</div>
            <PinInput value={pinEntry} onChange={handlePinChange} />
            <button
              type="button"
              onClick={() => {
                setPinPadOpen(false);
                setPinEntry("");
              }}
              className="text-sm text-zinc-400 hover:text-white"
            >
              Cancel
            </button>
          </div>
        </div>
      )}
    </div>
  );
}