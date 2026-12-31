import { useSyncExternalStore } from "react";

const subscribe = () => () => {};

/** False while the server renders, for parts that need the browser's storage. */
export const useMounted = () => useSyncExternalStore(subscribe, () => true, () => false);
