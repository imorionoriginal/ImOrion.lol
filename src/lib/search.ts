// The search window lives in the root layout. Anything can open it with this event.
export const SEARCH_EVENT = "imorion:search";

export const openSearch = () => window.dispatchEvent(new Event(SEARCH_EVENT));
