export const appUrl = () => (process.env.NEXT_PUBLIC_APP_URL ?? (typeof location !== "undefined" ? location.origin : "")).replace(/\/$/, "");
