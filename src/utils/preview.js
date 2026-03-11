/**
 * Check if the file is an image
 * @param {File} file
 * @returns {boolean}
 */
export function isImage(file) {
  return file.type.startsWith("image/");
}

/**
 * Check if the file is a PDF
 * @param {File} file
 * @returns {boolean}
 */
export function isPDF(file) {
  return file.type === "application/pdf";
}

/**
 * Check if the file is a video
 * @param {File} file
 * @returns {boolean}
 */
export function isVideo(file) {
  return file.type.startsWith("video/");
}

/**
 * Check if the file is an audio
 * @param {File} file
 * @returns {boolean}
 */
export function isAudio(file) {
  return file.type.startsWith("audio/");
}

/**
 * Check if the file is a text file
 * @param {File} file
 * @returns {boolean}
 */
export function isText(file) {
  return (
    file.type.startsWith("text/") ||
    [".json", ".xml", ".md"].some((ext) => file.name.endsWith(ext))
  );
}

/**
 * Generate a preview URL for a file
 * @param {File} file
 * @returns {string}
 */
export function generatePreviewUrl(file) {
  if (typeof window === "undefined") {
    return "";
  }
  return URL.createObjectURL(file);
}

/**
 * Revoke a preview URL
 * @param {string} url
 */
export function revokePreviewUrl(url) {
  if (typeof window === "undefined" || !url) {
    return;
  }
  URL.revokeObjectURL(url);
}

/**
 * Get the preview type based on file MIME type
 * @param {File} file
 * @returns {string}
 */
export function getPreviewType(file) {
  if (isImage(file)) return "image";
  if (isPDF(file)) return "pdf";
  if (isVideo(file)) return "video";
  if (isAudio(file)) return "audio";
  if (isText(file)) return "text";
  return "unknown";
}
