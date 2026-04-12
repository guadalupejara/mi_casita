"use client";

import { useState } from "react";
import { Drawer, Button } from "flowbite-react";
import { PanelRightOpen, PanelRightClose } from 'lucide-react';
import { Form, Field, ErrorMessage, Formik } from "formik";
import DarkTransparentCard from "../common/darkTransparentCard";
import { FormToggle } from "../common/toggle";
import { Eye, EyeOff } from "lucide-react";

function DrawerShell() {
  const [open, setOpen] = useState(true);
  const [showPin, setShowPin] = useState(false);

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
          Settings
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
          <DarkTransparentCard>
            <div className="p-3 text-white">
              <h1 className="text-xl font-bold mb-4 border-b border-white/20 pb-2">Display Settings</h1>
              <Formik
                initialValues={{
                  displayName: "",
                  mode: "standard",
                  backgroundColor: "#3B82F6",
                  orientation: "portrait",
                  isActive: false,
                  sleepTimer: "",
                  hasPinLock: false,
                  pinCode: "",
                }}
                onSubmit={(values) => {
                  console.log(values);
                }}
              >
                {({ values, setFieldValue }) => (
                  <Form>

                    {/* Identity */}
                    <div className="border-b border-white/20 pb-3 mb-4">
                      <div className="text-sm font-semibold mb-2">Identity</div>
                      <div>
                        <label htmlFor="displayName" className="block mb-1 text-sm">Display Name</label>
                        <Field name="displayName" id="displayName" className="w-full p-1.5 rounded bg-white/90 text-black text-sm" />
                        <ErrorMessage name="displayName" component="div" className="text-red-400 text-xs" />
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
                        <label htmlFor="backgroundColor" className="block mb-1 text-sm">Background Color</label>
                        <div className="flex items-center gap-2">
                          <div
                            className="w-7 h-7 rounded border border-white/20 shrink-0"
                            style={{ backgroundColor: values.backgroundColor }}
                          />
                          <Field
                            name="backgroundColor"
                            id="backgroundColor"
                            className="flex-1 p-1.5 rounded bg-white/90 text-black text-sm"
                          />
                        </div>
                        <ErrorMessage name="backgroundColor" component="div" className="text-red-400 text-xs" />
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
    <Field name="hasPinLock">
      {({ field, form }: any) => (
        <FormToggle
          label="Enable PIN lock"
          checked={field.value}
          onChange={(val) => form.setFieldValue("hasPinLock", val)}
        />
      )}
    </Field>
  </div>
  {values.hasPinLock && (
    <div>
      <div className="flex items-center justify-between mb-1">
        <label className="text-sm">PIN Code</label>
        <button
          type="button"
          onClick={() => setShowPin((prev) => !prev)}
          className="text-zinc-400 hover:text-white transition-colors"
        >
          {showPin ? <EyeOff size={14} /> : <Eye size={14} />}
        </button>
      </div>
      <div className="flex gap-2">
        {[0, 1, 2, 3].map((i) => (
          <input
            key={i}
            type={showPin ? "text" : "password"}
            maxLength={1}
            inputMode="numeric"
            className="w-full p-1.5 rounded bg-white/90 text-black text-sm text-center"
            value={values.pinCode[i] || ""}
            onChange={(e) => {
              const digits = values.pinCode.split("");
              digits[i] = e.target.value.replace(/\D/, "");
              setFieldValue("pinCode", digits.join(""));
            }}
          />
        ))}
      </div>
    </div>
  )}
</div>
                    {/* Reset */}
                    <button
                      type="submit"
                     className="bg-black text-white px-6 py-2 rounded hover:bg-zinc-800 transition"
                    >
                      Reset to default
                    </button>

                  </Form>
                )}
              </Formik>
            </div>
          </DarkTransparentCard>
        </Drawer>
      )}
    </>
  );
}

export default DrawerShell;