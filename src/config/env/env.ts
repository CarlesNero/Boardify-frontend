export const env = {
  apiUrl: import.meta.env.PROD
    ? import.meta.env.VITE_API_URL
    : "http://192.168.1.243:3000",

  isProduction: import.meta.env.PROD,
  isDevelopment: import.meta.env.DEV,
} as const;

export default env;
