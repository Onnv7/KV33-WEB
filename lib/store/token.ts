let accessToken: string | null = null;

export const tokenStore = {
  get() {
    if (!accessToken && typeof window !== "undefined") {
      accessToken = localStorage.getItem("access_token");
    }
    return accessToken;
  },

  set(token: string) {
    accessToken = token;
    if (typeof window !== "undefined") {
      localStorage.setItem("access_token", token);
    }
  },

  clear() {
    accessToken = null;
    if (typeof window !== "undefined") {
      localStorage.removeItem("access_token");
    }
  },
};
