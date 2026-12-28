import api from "./axios";

export const profileService = {
  getProfiles: () => api.get("/api/profiles"),
  getProfile: (id: number) => api.get(`/api/profiles/${id}`),
  createProfile: (data: { name: string }) => api.post("/api/profiles", data),
  updateProfile: (id: number, data: { name: string }) =>
    api.put(`/api/profiles/${id}`, data),
  deleteProfile: (id: number) => api.delete(`/api/profiles/${id}`),
  reorderProfiles: (profileIds: number[]) =>
    api.patch("/api/profiles/reorder", { profileIds }),
};

export const bookmarkService = {
  getBookmarks: (profileId: number) =>
    api.get(`/api/bookmarks/profile/${profileId}`),
  getBookmark: (id: number) => api.get(`/api/bookmarks/${id}`),
  createBookmark: (data: {
    title: string;
    link: string;
    imagen?: string;
    profileId?: number;
  }) => api.post("/api/bookmarks", data),
  updateBookmark: (
    id: number,
    data: { title?: string; link?: string; imagen?: string },
  ) => api.put(`/api/bookmarks/${id}`, data),
  deleteBookmark: (id: number) => api.delete(`/api/bookmarks/${id}`),
  deleteMultiple: (ids: number[]) =>
    api.delete("/api/bookmarks", { data: { ids } }),
  reorderBookmarks: (profileId: number, bookmarkIds: number[]) =>
    api.patch("/api/bookmarks/reorder", {
      profileId,
      bookmarkIds,
    }),
  getConfig: () => api.get("/api/config"),
  updateConfig: (data: { theme?: string; location?: string }) =>
    api.put("/api/config", data),
};
export const configProfile = {
  getConfig: () => api.get("/api/config"),
  updateConfig: (data: { theme?: string; location?: string }) =>
    api.put("/api/config", data),
};
