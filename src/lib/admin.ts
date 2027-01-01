import { useSyncExternalStore } from "react";

// The full file name, because the dev server does not open folders in public/.
export const ADMIN_URL = "/admin/index.html";

const signedIn = () => {
  try {
    return Boolean(localStorage.getItem("sveltia-cms.user"));
  } catch {
    return false;
  }
};

const subscribe = (change: () => void) => {
  window.addEventListener("storage", change);
  return () => window.removeEventListener("storage", change);
};

/** True in a browser that is signed in to the panel, so only Orion sees the link to it. */
export const useIsAdmin = () => useSyncExternalStore(subscribe, signedIn, () => false);
