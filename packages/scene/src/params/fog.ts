/** WMO definition of fog. */
export const FOG_VISIBILITY_M = 1000;
/** Under a fog code: the API reading is often optimistic. */
export const FOG_MAX_VISIBILITY_M = 700;
/** Rime needs supercooled fog: caps visibility when only the rime flag is pinned. */
export const RIME_VISIBILITY_M = 400;
/** Assumed when the API sends none. */
export const CLEAR_VISIBILITY_M = 24000;
