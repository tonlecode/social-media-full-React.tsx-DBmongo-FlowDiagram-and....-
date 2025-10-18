import { base_url } from "./base_url";

export const getImage = (image_path: string) => {
  if (!image_path) return "";
  // Make sure we're using the uploads directory in the URL
  return `${base_url}/uploads/${image_path}`;
};

export const getImageUrl = getImage; // Export an alias for backward compatibility
