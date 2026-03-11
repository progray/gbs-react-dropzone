import { useEffect, useState, useCallback, useRef } from "react";
import {
  generatePreviewUrl,
  revokePreviewUrl,
  getPreviewType,
} from "../utils/preview.js";

/**
 * A custom hook to manage file preview URLs with proper cleanup
 * @param {File[]} files - Array of files to generate previews for
 * @param {Object} options
 * @param {boolean} options.autoRevoke - Whether to auto-revoke URLs on unmount
 * @returns {Object} preview state and methods
 */
export function useFilePreview(files = [], options = {}) {
  const { autoRevoke = true } = options;
  const [previews, setPreviews] = useState([]);
  const previewUrlsRef = useRef([]);

  const revokeAllPreviews = useCallback(() => {
    previewUrlsRef.current.forEach((url) => revokePreviewUrl(url));
    previewUrlsRef.current = [];
  }, []);

  const revokePreview = useCallback((url) => {
    revokePreviewUrl(url);
    previewUrlsRef.current = previewUrlsRef.current.filter((u) => u !== url);
  }, []);

  const generatePreviews = useCallback((filesToPreview) => {
    // Revoke existing previews first
    revokeAllPreviews();

    if (!filesToPreview || filesToPreview.length === 0) {
      setPreviews([]);
      return;
    }

    const newPreviews = filesToPreview.map((file) => {
      const url = generatePreviewUrl(file);
      previewUrlsRef.current.push(url);
      return {
        file,
        preview: url,
        type: getPreviewType(file),
      };
    });

    setPreviews(newPreviews);
  }, [revokeAllPreviews]);

  useEffect(() => {
    generatePreviews(files);

    return () => {
      if (autoRevoke) {
        revokeAllPreviews();
      }
    };
  }, [files, autoRevoke, generatePreviews, revokeAllPreviews]);

  return {
    previews,
    generatePreviews,
    revokePreview,
    revokeAllPreviews,
  };
}

/**
 * A simpler hook to generate preview for a single file
 * @param {File} file
 * @returns {Object} preview state
 */
export function useSingleFilePreview(file) {
  const [preview, setPreview] = useState(null);
  const [previewType, setPreviewType] = useState("unknown");

  useEffect(() => {
    if (!file) {
      setPreview(null);
      setPreviewType("unknown");
      return;
    }

    const url = generatePreviewUrl(file);
    setPreview(url);
    setPreviewType(getPreviewType(file));

    return () => {
      revokePreviewUrl(url);
    };
  }, [file]);

  return {
    preview,
    type: previewType,
    revoke: () => preview && revokePreviewUrl(preview),
  };
}
