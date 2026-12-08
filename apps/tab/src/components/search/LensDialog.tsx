import { GlassDialog } from "@yaw/ui/glass-dialog";
import { useUiText } from "@yaw/ui/text";
import type React from "react";
import { useRef, useState } from "react";
import { LENS_IMAGE_FIELD, LENS_UPLOAD_URL, lensByUrl } from "../../platform/google";
import { useText } from "../../text";
import { LensIcon } from "../icons";

/** Google Lens as on Chrome's new tab, over the search box: drop or upload an image, or paste its link. */
export const LensDialog = ({ anchor, onClose }: { anchor: DOMRect; onClose: () => void }): React.ReactElement => {
  const t = useText().lens;
  const ui = useUiText();
  const upload = useRef<HTMLFormElement>(null);
  const file = useRef<HTMLInputElement>(null);
  const [over, setOver] = useState(false);
  const [link, setLink] = useState("");
  const [notice, setNotice] = useState<string | null>(null);

  /** Posts the first image, and only it, to Lens: the tab goes to its results, as a search does. */
  const send = (files: FileList) => {
    const image = files[0];
    if (!file.current) return;
    if (!image?.type.startsWith("image/")) {
      setNotice(t.notImage);
      // Picking the same file again must still say so.
      file.current.value = "";
      return;
    }
    // A drop of several files mustn't send the rest along with the one checked.
    const one = new DataTransfer();
    one.items.add(image);
    file.current.files = one.files;
    upload.current?.submit();
  };

  const searchLink = (event: React.FormEvent) => {
    event.preventDefault();
    let url: URL | null = null;
    try {
      url = new URL(link.trim());
    } catch {
      // Not a link: the notice below.
    }
    if (url?.protocol !== "https:" && url?.protocol !== "http:") {
      setNotice(t.notLink);
      return;
    }
    window.location.assign(lensByUrl(url.href));
  };

  /** A file is uploaded; an image dragged from a web page comes as its link. */
  const drop = (data: DataTransfer) => {
    const link = data
      .getData("text/uri-list")
      .split("\n")
      .find((line) => line && !line.startsWith("#"));
    if (!data.files.length && link) window.location.assign(lensByUrl(link.trim()));
    else send(data.files);
  };

  return (
    <GlassDialog label={t.title} heading anchor={anchor} onClose={onClose} className="lens">
      <form
        ref={upload}
        className={`lens-drop${over ? " lens-drop--over" : ""}`}
        method="post"
        action={LENS_UPLOAD_URL}
        encType="multipart/form-data"
        onDragOver={(e) => {
          e.preventDefault();
          setOver(true);
        }}
        // Moving onto the icon or text inside isn't leaving.
        onDragLeave={(e) => !e.currentTarget.contains(e.relatedTarget as Node | null) && setOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setOver(false);
          drop(e.dataTransfer);
        }}
      >
        <LensIcon />
        <p>
          {t.drop.before}
          <label className="lens-upload">
            {t.drop.link}
            <input
              ref={file}
              className="sr-only"
              type="file"
              name={LENS_IMAGE_FIELD}
              accept="image/*"
              onChange={(e) => e.target.files?.length && send(e.target.files)}
            />
          </label>
          {t.drop.after}
        </p>
      </form>

      <div className="or-rule" aria-hidden="true">
        {ui.or}
      </div>

      {/* noValidate: our notice, not the browser's bubble, says what a link needs. */}
      <form className="lens-link" onSubmit={searchLink} noValidate>
        <input
          type="url"
          value={link}
          onChange={(e) => {
            setLink(e.target.value);
            setNotice(null);
          }}
          placeholder={t.paste}
          aria-label={t.linkLabel}
          autoComplete="off"
          spellCheck={false}
        />
        <button type="submit">{t.search}</button>
      </form>
      {/* Always there, so a screen reader hears the notice when it changes. */}
      <p className="lens-notice" role="status">
        {notice}
      </p>
    </GlassDialog>
  );
};
