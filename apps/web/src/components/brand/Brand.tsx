import appIcon from "@aw/ui/assets/icon.svg";
import type React from "react";
import "./Brand.scss";

/** The apps' icon and the app's name in two lines: a link to the app's start. */
export const Brand = (): React.ReactElement => (
  <a className="brand" href="/" aria-label="Yet Another Weather App">
    <img className="logo-mark" src={appIcon} alt="" />
    <span className="brand-text">
      <span className="brand-line brand-line--top">YET ANOTHER</span>
      <span className="brand-line">WEATHER APP</span>
    </span>
  </a>
);
