import api from "./axios";

export const profileService = {
  getProfiles: () => api.get("/profiles"),
  getProfile: (id: number) => api.get(`/profiles/${id}`),
  createProfile: (data: { name: string }) => api.post("/profiles", data),
  updateProfile: (id: number, data: { name: string }) =>
    api.put(`/profiles/${id}`, data),
  deleteProfile: (id: number) => api.delete(`/profiles/${id}`),
  reorderProfiles: (profileIds: number[]) =>
    api.patch("/profiles/reorder", { profileIds }),
};

export const bookmarkService = {
  getBookmarks: (profileId: number) =>
    api.get(`/bookmarks/profile/${profileId}`),
  getBookmark: (id: number) => api.get(`/bookmarks/${id}`),
  createBookmark: (data: {
    title: string;
    link: string;
    imagen?: string;
    profileId?: number;
  }) => api.post("/bookmarks", data),
  updateBookmark: (
    id: number,
    data: { title?: string; link?: string; imagen?: string },
  ) => api.put(`/bookmarks/${id}`, data),
  deleteBookmark: (id: number) => api.delete(`/bookmarks/${id}`),
  deleteMultiple: (ids: number[]) =>
    api.delete("/bookmarks", { data: { ids } }),
  reorderBookmarks: (profileId: number, bookmarkIds: number[]) =>
    api.patch("/bookmarks/reorder", {
      profileId,
      bookmarkIds,
    }),
  getConfig: () => api.get("/config"),
  updateConfig: (data: { theme?: string; location?: string }) =>
    api.put("/config", data),
};
export const configProfile = {
  getConfig: () => api.get("/config"),
  updateConfig: (data: { theme?: string; location?: string }) =>
    api.put("/config", data),
};
