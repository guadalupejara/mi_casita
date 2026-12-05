import { Form, Field, ErrorMessage, Formik } from "formik";
import DarkTransparentCard from "../../common/darkTransparentCard";
import FormToggle from "../../common/toggle";
import SubmitButton from "../../common/submitButton";
import ColorPicker from "../../common/colorPicker";
import PinInput from "../../common/pinInput";
import { displaySettingsSchema } from "../../../Schema/validationSchema";
import { Display, UserProfile } from '../../../Types/types';
import { addDisplayToDB } from '../../../Services/displaySettings/displaySetting';

interface DisplaySettingsFormProps {
  userProfile: UserProfile;
}

const DisplaySettingsForm = ({ userProfile }: DisplaySettingsFormProps) => {
  return (
    <>
      <DarkTransparentCard>
        <div className="p-3 text-white">
          <h1 className="text-xl font-bold mb-4 border-b border-white/20 pb-2">Display Settings</h1>
          <Formik
            validationSchema={displaySettingsSchema}
            initialValues={{
              name: "",
              mode: "standard",
              background: {
                type: "color",
                value: "#b3877a"
              },
              orientation: "portrait",
              isActive: false,
              sleepTimer: 0,
              pinLockEnabled: false,
              pinCode: "",
              widgets: [],
              autoRefreshInterval: null,
            }}
        onSubmit={async (values) => {
  console.log("submitting...");
  console.log("userProfile:", userProfile);
  if (!userProfile) {
    console.warn("User not logged in, cannot save display.");
    return;
  }

  try {
    const firebaseId = await addDisplayToDB(values as Display, userProfile.uid);
    console.log("Display saved with ID:", firebaseId);
  } catch (err) {
    console.error("Failed to save display to DB", err);
  }
}}
          >
            {({ values, setFieldValue }) => (
              <Form>

                {/* Identity */}
                <div className="border-b border-white/20 pb-3 mb-4">
                  <div className="text-sm font-semibold mb-2">Identity</div>
                  <div>
                    <label htmlFor="name" className="block mb-1 text-sm">Display Name</label>
                    <Field name="name" id="name" className="w-full p-1.5 rounded bg-white/90 text-black text-sm" />
                    <ErrorMessage name="name" component="div" className="text-red-400 text-xs" />
                  </div>
                </div>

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
                          onClick={() => setFieldValue("background.type", type)}
                          className={`flex-1 px-3 py-1.5 text-xs capitalize transition-colors ${
                            values.background.type === type
                              ? "bg-zinc-700 text-white"
                              : "bg-transparent text-zinc-400"
                          }`}
                        >
                          {type === "color" ? "Color" : "Image URL"}
                        </button>
                      ))}
                    </div>
                    {values.background.type === "color" ? (
                      <ColorPicker
                        value={values.background.value}
                        onChange={(val) => setFieldValue("background.value", val)}
                      />
                    ) : (
                      <input
                        placeholder="Paste image URL..."
                        value={values.background.value}
                        onChange={(e) => setFieldValue("background.value", e.target.value)}
                        className="w-full p-1.5 rounded bg-white/90 text-black text-sm"
                      />
                    )}
                  </div>
                  <div>
                    <label className="block mb-1 text-sm">Orientation</label>
                    <div className="flex rounded overflow-hidden border border-zinc-600">
                      {["portrait", "landscape"].map((o) => (
                        <button
                          key={o}
                          type="button"
                          onClick={() => setFieldValue("orientation", o)}
                          className={`flex-1 px-3 py-1.5 text-xs capitalize transition-colors ${
                            values.orientation === o
                              ? "bg-zinc-700 text-white"
                              : "bg-transparent text-zinc-400"
                          }`}
                        >
                          {o.charAt(0).toUpperCase() + o.slice(1)}
                        </button>
                      ))}
                    </div>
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
                    </div>
                  )}
                </div>

                {/* Submit */}
                <div className="flex justify-center">
                  <SubmitButton label="Save Settings" />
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