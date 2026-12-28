import { isAxiosError } from "axios";
import type { ApiError } from "@/types";

export const getApiErrorMessage = (error: unknown, fallback: string) => {
  const message = isAxiosError<ApiError>(error)
    ? error.response?.data?.message
    : undefined;
  return (Array.isArray(message) ? message.join(". ") : message) || fallback;
};
