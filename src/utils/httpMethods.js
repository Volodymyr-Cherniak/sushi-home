const apiUrl = import.meta.env.PROD
  ? import.meta.env.VITE_HOST_API_SERVER_PROD
  : import.meta.env.VITE_HOST_API_SERVER_DEV;

export default apiUrl;
