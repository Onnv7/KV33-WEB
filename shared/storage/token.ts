const KEY = "access_token";

let accessToken: string | null = null;

export const tokenStore = {
  get() {
    if (!accessToken && typeof window !== "undefined") {
      accessToken = localStorage.getItem(KEY) ?? sessionStorage.getItem(KEY);
    }
    return accessToken;
  },

  set(token: string, remember?: boolean) {
    accessToken = token;
    if (typeof window !== "undefined") {
      const persist = remember ?? localStorage.getItem(KEY) !== null;
      localStorage.removeItem(KEY);
      sessionStorage.removeItem(KEY);
      (persist ? localStorage : sessionStorage).setItem(KEY, token);
    }
  },

  clear() {
    accessToken = null;
    if (typeof window !== "undefined") {
      localStorage.removeItem(KEY);
      sessionStorage.removeItem(KEY);
    }
  },
};
