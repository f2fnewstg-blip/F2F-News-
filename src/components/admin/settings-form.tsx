"use client";

import { useState } from "react";
import { Loader2, Save } from "lucide-react";
import { toast } from "sonner";
import { api } from "@/lib/fetcher";
import { RichTextEditor } from "./rich-text-editor";
import { ImageUploadField } from "./image-upload-field";
import { btnPrimary, cardPad, inputCls, labelCls } from "./ui";

export type SettingsValues = {
  websitename: string;
  tagline: string | null;
  logo: string | null;
  favicon: string | null;
  contactemail: string | null;
  contactphone: string | null;
  contactphonealt: string | null;
  contactphonealtlabel: string | null;
  contactaddress: string | null;
  facebookurl: string | null;
  instagramurl: string | null;
  twitterurl: string | null;
  youtubeurl: string | null;
  youtubchannelurl: string | null;
  footertext: string | null;
  aboutcontent: string | null;
  missioncontent: string | null;
  visioncontent: string | null;
  valuescontent: string | null;
  commitmentcontent: string | null;
  privatypolicy: string | null;
  termsandconditions: string | null;
  disclaimer: string | null;
  seodefaulttitle: string | null;
  seodefaultdescription: string | null;
  googleanalyticsid: string | null;
  googlesearchconsole: string | null;
  mapsembedurl: string | null;
  newsletterenabled: boolean;
  livetvenabled: boolean;
  livetvyoutubeurl: string | null;
  livetvtitle: string | null;
};

type TextKey = Exclude<keyof SettingsValues, "newsletterenabled" | "livetvenabled">;
type FieldDef = { name: TextKey; label: string; type?: "text" | "email" | "url" | "textarea"; placeholder?: string };

const GROUPS: { title: string; fields: FieldDef[] }[] = [
  {
    title: "Contact",
    fields: [
      { name: "contactemail", label: "Contact email", type: "email" },
      { name: "contactphone", label: "Channel phone", placeholder: "+91 90305 40026" },
      { name: "contactphonealt", label: "Alternate phone", placeholder: "+91 97054 40026" },
      {
        name: "contactphonealtlabel",
        label: "Alternate phone label",
        placeholder: "Tirupati Rao",
      },
      { name: "contactaddress", label: "Address", type: "textarea" },
      { name: "mapsembedurl", label: "Google Maps embed URL", type: "url" },
    ],
  },
  {
    title: "Social links",
    fields: [
      { name: "facebookurl", label: "Facebook", type: "url", placeholder: "https://facebook.com/…" },
      { name: "instagramurl", label: "Instagram", type: "url", placeholder: "https://instagram.com/…" },
      { name: "twitterurl", label: "X / Twitter", type: "url", placeholder: "https://x.com/…" },
      { name: "youtubeurl", label: "YouTube", type: "url", placeholder: "https://youtube.com/@…" },
      { name: "youtubchannelurl", label: "YouTube channel (subscribe link)", type: "url" },
    ],
  },
  {
    title: "About page content",
    fields: [
      { name: "aboutcontent", label: "About us", type: "textarea" },
      { name: "missioncontent", label: "Mission", type: "textarea" },
      { name: "visioncontent", label: "Vision", type: "textarea" },
      { name: "valuescontent", label: "Values", type: "textarea" },
      { name: "commitmentcontent", label: "Commitment", type: "textarea" },
    ],
  },
  {
    title: "SEO & analytics",
    fields: [
      { name: "seodefaulttitle", label: "Default SEO title (max 70)" },
      { name: "seodefaultdescription", label: "Default meta description (max 180)", type: "textarea" },
      { name: "googleanalyticsid", label: "Google Analytics ID", placeholder: "G-XXXXXXXXXX" },
      { name: "googlesearchconsole", label: "Search Console verification code" },
    ],
  },
];

const LEGAL: { name: TextKey; label: string }[] = [
  { name: "privatypolicy", label: "Privacy policy" },
  { name: "termsandconditions", label: "Terms & conditions" },
  { name: "disclaimer", label: "Disclaimer" },
];

export function SettingsForm({ initial }: { initial: SettingsValues }) {
  const [v, setV] = useState<SettingsValues>(initial);
  const [saving, setSaving] = useState(false);
  const set = <K extends keyof SettingsValues>(key: K, value: SettingsValues[K]) => setV((prev) => ({ ...prev, [key]: value }));
  const str = (key: TextKey) => (v[key] as string | null) ?? "";

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      // Empty strings are accepted by the schema and stored as null by the API.
      const payload = Object.fromEntries(Object.entries(v).map(([k, val]) => [k, val ?? ""]));
      await api("/api/admin/settings", { method: "PUT", json: payload });
      toast.success("Settings saved");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not save settings");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-6">
      <section className={`${cardPad} space-y-4`}>
        <h2 className="text-base font-bold text-[#071B55]">General</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="websitename" className={labelCls}>
              Website name <span className="text-[#ED101B]">*</span>
            </label>
            <input id="websitename" value={v.websitename} onChange={(e) => set("websitename", e.target.value)} required minLength={2} className={inputCls} />
          </div>
          <div>
            <label htmlFor="tagline" className={labelCls}>
              Tagline
            </label>
            <input id="tagline" value={str("tagline")} onChange={(e) => set("tagline", e.target.value)} className={inputCls} />
          </div>
          <ImageUploadField label="Logo" value={str("logo")} onChange={(u) => set("logo", u)} folder="branding" />
          <ImageUploadField label="Favicon" value={str("favicon")} onChange={(u) => set("favicon", u)} folder="branding" />
        </div>
        <div>
          <label htmlFor="footertext" className={labelCls}>
            Footer text
          </label>
          <textarea id="footertext" value={str("footertext")} onChange={(e) => set("footertext", e.target.value)} rows={2} maxLength={500} className={inputCls} />
        </div>
        <label className="flex cursor-pointer items-center gap-2 text-sm">
          <input type="checkbox" checked={v.newsletterenabled} onChange={(e) => set("newsletterenabled", e.target.checked)} className="size-4 accent-[#ED101B]" />
          Enable newsletter signup
        </label>
      </section>

      <section className={`${cardPad} space-y-4`}>
        <h2 className="text-base font-bold text-[#071B55]">Live TV</h2>
        <label className="flex cursor-pointer items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={v.livetvenabled}
            onChange={(e) => set("livetvenabled", e.target.checked)}
            className="size-4 accent-[#ED101B]"
          />
          Enable Live TV page and homepage embed
        </label>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="livetvtitle" className={labelCls}>
              Live TV title
            </label>
            <input
              id="livetvtitle"
              value={str("livetvtitle")}
              onChange={(e) => set("livetvtitle", e.target.value)}
              placeholder="Live TV"
              className={inputCls}
            />
          </div>
          <div>
            <label htmlFor="livetvyoutubeurl" className={labelCls}>
              YouTube live / video / channel URL
            </label>
            <input
              id="livetvyoutubeurl"
              type="url"
              value={str("livetvyoutubeurl")}
              onChange={(e) => set("livetvyoutubeurl", e.target.value)}
              placeholder="https://www.youtube.com/channel/UC… or /live/… or watch?v=…"
              className={inputCls}
            />
            <p className="mt-1 text-xs text-[#64748b]">
              Paste a live video URL, or the channel URL to use YouTube’s live stream player.
            </p>
          </div>
        </div>
      </section>

      {GROUPS.map((g) => (
        <section key={g.title} className={`${cardPad} space-y-4`}>
          <h2 className="text-base font-bold text-[#071B55]">{g.title}</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            {g.fields.map((f) => (
              <div key={f.name} className={f.type === "textarea" ? "sm:col-span-2" : undefined}>
                <label htmlFor={f.name} className={labelCls}>
                  {f.label}
                </label>
                {f.type === "textarea" ? (
                  <textarea id={f.name} value={str(f.name)} onChange={(e) => set(f.name, e.target.value)} rows={3} className={inputCls} />
                ) : (
                  <input id={f.name} type={f.type ?? "text"} value={str(f.name)} onChange={(e) => set(f.name, e.target.value)} placeholder={f.placeholder} className={inputCls} />
                )}
              </div>
            ))}
          </div>
        </section>
      ))}

      <section className={`${cardPad} space-y-6`}>
        <h2 className="text-base font-bold text-[#071B55]">Legal pages</h2>
        {LEGAL.map((l) => (
          <div key={l.name}>
            <span className={labelCls}>{l.label}</span>
            <RichTextEditor value={str(l.name)} onChange={(html) => set(l.name, html)} minHeight={200} />
          </div>
        ))}
      </section>

      <div className="sticky bottom-4 flex justify-end">
        <button type="submit" disabled={saving} className={`${btnPrimary} shadow-lg`}>
          {saving ? <Loader2 className="size-4 animate-spin" /> : <Save className="size-4" />}
          Save settings
        </button>
      </div>
    </form>
  );
}
