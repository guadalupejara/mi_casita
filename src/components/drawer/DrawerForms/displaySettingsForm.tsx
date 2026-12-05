import { useEffect, useState } from "react";
import { Form, Field, ErrorMessage, Formik, useFormikContext } from "formik";
import { Pin } from "lucide-react";
import DarkTransparentCard from "../../common/darkTransparentCard";
import FormToggle from "../../common/toggle";
import SubmitButton from "../../common/submitButton";
import ColorPicker from "../../common/colorPicker";
import PinInput from "../../common/pinInput";
import { displaySettingsSchema } from "../../../Schema/validationSchema";
import { DisplayBackground, DisplayFormValues } from '../../../Types/types';
import {
  BackgroundPreset,
  COLOR_BACKGROUNDS,
  DEFAULT_CUSTOM_COLOR,
  IMAGE_BACKGROUNDS,
  resolveCssColor,
} from "../../../lib/displayBackgrounds";

interface DisplaySettingsFormProps {
  /** The SAVED settings (not the draft). */
  display: DisplayFormValues;
  /** Receives the unsaved form values as you edit, and null when the form closes. */
  onPreview: (draft: DisplayFormValues | null) => void;
  onSave: (values: DisplayFormValues) => void;
   /** Leave out to hide the Pin button and the "When pinned" settings. */
  onPin?: (values: DisplayFormValues) => void;
}

// Renders nothing. Sends the form's current values up to the window so the canvas
// can preview them before anything is saved. No network involved.
function SendPreview({ onPreview }: { onPreview: DisplaySettingsFormProps["onPreview"] }) {
  const { values } = useFormikContext<DisplayFormValues>();
  useEffect(() => {
    onPreview(values);
  }, [values, onPreview]);
  useEffect(() => () => onPreview(null), [onPreview]); // form closed: drop the draft
  return null;
}

const segmentClass = (active: boolean) =>
  `flex-1 px-3 py-1.5 text-xs capitalize transition-colors ${
    active ? "bg-zinc-700 text-white" : "bg-transparent text-zinc-400"
  }`;

const NumberField = ({ name, label }: { name: string; label: string }) => (
  <div>
    <label htmlFor={name} className="block mb-1 text-sm">{label}</label>
    <Field
      name={name}
      id={name}
      type="number"
      className="w-full p-1.5 rounded bg-white/90 text-black text-sm"
    />
    <ErrorMessage name={name} component="div" className="text-red-400 text-xs" />
  </div>
);

const ToggleField = ({ name, label }: { name: string; label: string }) => (
  <Field name={name}>
    {({ field, form }: any) => (
      <FormToggle
        label={label}
        checked={field.value}
        onChange={(val) => form.setFieldValue(name, val)}
      />
    )}
  </Field>
);

const Swatch = ({
  preset,
  current,
  heightClass,
  onPick,
}: {
  preset: BackgroundPreset;
  current: DisplayBackground;
  heightClass: string;
  onPick: (bg: DisplayBackground) => void;
}) => {
  const { label, bg } = preset;
  const active = current.type === bg.type && current.value === bg.value;
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      aria-pressed={active}
      onClick={() => onPick(bg)}
      className={`${heightClass} rounded bg-cover bg-center border-2 ${
        active ? "border-white" : "border-transparent"
      }`}
      style={
        bg.type === "image"
          ? { backgroundImage: `url(${bg.value})` }
          : { backgroundColor: bg.value }
      }
    />
  );
};

const DisplaySettingsForm = ({ display, onPreview, onSave, onPin }: DisplaySettingsFormProps) => {
  // "preview" = how the window looks. "display" = how it behaves once it's running.
  const [tab, setTab] = useState<"preview" | "display">("preview");

  // What to show when switching background type, so the other type's value
  // (a hex color, say) never ends up in the image URL box.
  const savedColor = display.background.type === "color" ? display.background.value : DEFAULT_CUSTOM_COLOR;
  const savedImage = display.background.type === "image" ? display.background.value : IMAGE_BACKGROUNDS[0].bg.value;

  return (
    <>
      <DarkTransparentCard>
        <div className="p-3 text-white">
          <h1 className="text-xl font-bold mb-4 border-b border-white/20 pb-2">Display Settings</h1>
          <Formik<DisplayFormValues>
            validationSchema={displaySettingsSchema}
            initialValues={display}
            enableReinitialize
            onSubmit={(values) => onSave(values)}
          >
            {({ values, setFieldValue, setValues, isValid }) => (
              <Form>
                <SendPreview onPreview={onPreview} />

                {/* Preview / Display */}
                <div className="flex rounded overflow-hidden border border-zinc-600 mb-4" role="tablist">
                  {(["preview", "display"] as const).map((t) => (
                    <button
                      key={t}
                      type="button"
                      role="tab"
                      aria-selected={tab === t}
                      onClick={() => setTab(t)}
                      className={segmentClass(tab === t)}
                    >
                      {t}
                    </button>
                  ))}
                </div>

                {tab === "preview" && (
                  <>
                    {/* Identity */}
                    <div className="border-b border-white/20 pb-3 mb-4">
                      <div className="text-sm font-semibold mb-2">Identity</div>
                      <div>
                        <label htmlFor="name" className="block mb-1 text-sm">Display Name</label>
                        <Field name="name" id="name" className="w-full p-1.5 rounded bg-white/90 text-black text-sm" />
                        <ErrorMessage name="name" component="div" className="text-red-400 text-xs" />
                      </div>
                    </div>

                    {/* Appearance */}
                    <div className="border-b border-white/20 pb-3 mb-4">
                      <div className="text-sm font-semibold mb-2">Appearance</div>
                      <div className="mb-3">
                        <label className="block mb-1 text-sm">Background</label>
                        <div className="flex rounded overflow-hidden border border-zinc-600 mb-2">
                          {["color", "image"].map((type) => (
                            <button
                              key={type}
                              type="button"
                              onClick={() => {
                                if (values.background.type === type) return;
                                setFieldValue(
                                  "background",
                                  type === "color"
                                    ? { type: "color", value: savedColor }
                                    : { type: "image", value: savedImage }
                                );
                              }}
                              className={segmentClass(values.background.type === type)}
                            >
                              {type === "color" ? "Color" : "Image"}
                            </button>
                          ))}
                        </div>

                        {values.background.type === "color" ? (
                          <>
                            <div className="grid grid-cols-4 gap-2 mb-3">
                              {COLOR_BACKGROUNDS.map((preset) => (
                                <Swatch
                                  key={preset.label}
                                  preset={preset}
                                  current={values.background}
                                  heightClass="h-10"
                                  onPick={(bg) => setFieldValue("background", bg)}
                                />
                              ))}
                            </div>
                            <ColorPicker
  value={resolveCssColor(values.background.value)}
  onChange={(val) => setFieldValue("background.value", val)}
/>
                          </>
                        ) : (
                          <>
                            <div className="grid grid-cols-3 gap-2 mb-3">
                              {IMAGE_BACKGROUNDS.map((preset) => (
                                <Swatch
                                  key={preset.label}
                                  preset={preset}
                                  current={values.background}
                                  heightClass="h-14"
                                  onPick={(bg) => setFieldValue("background", bg)}
                                />
                              ))}
                            </div>
                            <input
                              placeholder="Or paste image URL..."
                              value={values.background.value}
                              onChange={(e) => setFieldValue("background.value", e.target.value)}
                              className="w-full p-1.5 rounded bg-white/90 text-black text-sm"
                            />
                          </>
                        )}
                        <ErrorMessage name="background.value" component="div" className="text-red-400 text-xs" />
                      </div>
                      <div>
                        <label className="block mb-1 text-sm">Orientation</label>
                        <div className="flex rounded overflow-hidden border border-zinc-600">
                          {["portrait", "landscape"].map((o) => (
                            <button
                              key={o}
                              type="button"
                              onClick={() => {
                                if (values.orientation === o) return;
                                // Swap columns and rows so cells stay roughly square.
                                setValues({
                                  ...values,
                                  orientation: o as DisplayFormValues["orientation"],
                                  grid: { ...values.grid, columns: values.grid.rows, rows: values.grid.columns },
                                });
                              }}
                              className={segmentClass(values.orientation === o)}
                            >
                              {o.charAt(0).toUpperCase() + o.slice(1)}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* Grid */}
                    <div className="border-b border-white/20 pb-3 mb-4">
                      <div className="text-sm font-semibold mb-2">Grid</div>
                      <div className="grid grid-cols-3 gap-2 mb-3">
                        <NumberField name="grid.columns" label="Columns" />
                        <NumberField name="grid.rows" label="Rows" />
                        <NumberField name="grid.gap" label="Gap (px)" />
                      </div>
                      <div className="mb-3">
                        <ToggleField name="grid.snap" label="Snap widgets to grid" />
                      </div>
                      <ToggleField name="grid.showLines" label="Show grid lines" />
                    </div>
                  </>
                )}

                {tab === "display" && (
                  <>
                    {/* Mode */}
                    <div className="border-b border-white/20 pb-3 mb-4">
                      <div className="text-sm font-semibold mb-2">Mode</div>
                      <div className="flex rounded overflow-hidden border border-zinc-600">
                        {["standard", "guest", "kid"].map((m) => (
                          <button
                            key={m}
                            type="button"
                            onClick={() => setFieldValue("mode", m)}
                            className={`flex-1 px-3 py-1.5 text-xs capitalize transition-colors ${
                              values.mode === m
                                ? "bg-zinc-700 text-white"
                                : "bg-transparent text-zinc-400"
                            }`}
                          >
                            {m === "kid" ? "Lil Ones" : m.charAt(0).toUpperCase() + m.slice(1)}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Behaviour */}
                    <div className="border-b border-white/20 pb-3 mb-4">
                      <div className="text-sm font-semibold mb-3">Behaviour</div>
                      <div className="mb-3">
                        <Field name="isActive">
                          {({ field, form }: any) => (
                            <FormToggle
                              label="Is active"
                              checked={field.value}
                              onChange={(val) => form.setFieldValue("isActive", val)}
                            />
                          )}
                        </Field>
                      </div>
                      <div>
                        <label htmlFor="sleepTimer" className="block mb-1 text-sm">Sleep Timer (mins)</label>
                        <Field
                          name="sleepTimer"
                          id="sleepTimer"
                          type="number"
                          min="0"
                          className="w-full p-1.5 rounded bg-white/90 text-black text-sm"
                        />
                        <ErrorMessage name="sleepTimer" component="div" className="text-red-400 text-xs" />
                      </div>
                    </div>

                    {/* PIN Lock */}
                    <div className="border-b border-white/20 pb-3 mb-4">
                      <div className="text-sm font-semibold mb-3">PIN Lock</div>
                      <div className="mb-3">
                        <Field name="pinLockEnabled">
                          {({ field, form }: any) => (
                            <FormToggle
                              label="Enable PIN lock"
                              checked={field.value}
                              onChange={(val) => form.setFieldValue("pinLockEnabled", val)}
                            />
                          )}
                        </Field>
                      </div>
                      {values.pinLockEnabled && (
                        <div className="flex flex-col gap-2">
                          <label className="text-sm">PIN Code</label>
                          <PinInput
                            value={values.pinCode ?? ""}
                            onChange={(val) => setFieldValue("pinCode", val)}
                          />
                          <ErrorMessage name="pinCode" component="div" className="text-red-400 text-xs" />
                        </div>
                      )}
                    </div>

                                  {/* When pinned */}
                    {onPin && (
                      <div className="border-b border-white/20 pb-3 mb-4">
                        <div className="text-sm font-semibold mb-3">When pinned</div>
                        <div className="mb-3">
                          <ToggleField name="fullscreen" label="Go fullscreen" />
                        </div>
                        <div className="mb-3">
                          <ToggleField name="hideCursor" label="Hide cursor" />
                        </div>
                        <ToggleField name="keepAwake" label="Keep screen awake" />
                        <p className="text-xs text-white/60 mt-3">
                          Pinning hides these settings and the grid. Hold the pin for 1 second to unlock
                          {values.pinLockEnabled ? " (you'll be asked for the PIN)." : "."}
                        </p>
                      </div>
                    )}
                  </>
                )}
                {/* Submit */}
                                <div className="flex justify-center items-center gap-3">
                  <SubmitButton label="Save Settings" />
                  {onPin && (
                    <button
                      type="button"
                      disabled={!isValid}
                      onClick={() => onPin(values)}
                      className="flex items-center gap-2 px-4 py-2 rounded bg-white/10 hover:bg-white/20 text-sm disabled:opacity-40"
                    >
                      <Pin size={16} /> Pin
                    </button>
                  )}
                </div>

              </Form>
            )}
          </Formik>
        </div>
      </DarkTransparentCard>
    </>
  )
}

export default DisplaySettingsForm;