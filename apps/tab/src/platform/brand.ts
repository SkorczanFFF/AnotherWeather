/** Chromium's client hints, which TypeScript's DOM types don't have. */
type WithBrands = Navigator & { userAgentData?: { brands: { brand: string }[] } };

/** Whether the browser names itself `brand` in its client hints ("Google Chrome", "Microsoft Edge", "Brave"); Firefox
 * gives none. */
export const isBrand = (brand: string): boolean =>
  (navigator as WithBrands).userAgentData?.brands.some((b) => b.brand === brand) ?? false;
