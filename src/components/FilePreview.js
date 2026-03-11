import React, { useState, useEffect, useCallback } from "react";
import PropTypes from "prop-types";
import {
  isImage,
  isPDF,
  isVideo,
  isAudio,
  isText,
  getPreviewType,
  revokePreviewUrl,
} from "../utils/preview.js";

/**
 * Image preview component
 * @param {Object} props
 * @param {string} props.src
 * @param {string} props.alt
 * @param {Object} props.style
 * @param {Function} props.onLoad
 * @param {Function} props.onError
 */
function ImagePreview({ src, alt, style, onLoad, onError }) {
  return (
    <img
      src={src}
      alt={alt || "Preview"}
      style={{ maxWidth: "100%", maxHeight: "100%", objectFit: "contain", ...style }}
      onLoad={onLoad}
      onError={onError}
    />
  );
}

/**
 * PDF preview component using iframe
 * @param {Object} props
 * @param {string} props.src
 * @param {Object} props.style
 */
function PDFPreview({ src, style }) {
  return (
    <iframe
      src={src}
      title="PDF Preview"
      style={{ width: "100%", height: "100%", border: "none", ...style }}
    />
  );
}

/**
 * Video preview component
 * @param {Object} props
 * @param {string} props.src
 * @param {Object} props.style
 * @param {boolean} props.controls
 * @param {boolean} props.autoPlay
 */
function VideoPreview({ src, style, controls = true, autoPlay = false }) {
  return (
    <video
      src={src}
      controls={controls}
      autoPlay={autoPlay}
      style={{ maxWidth: "100%", maxHeight: "100%", ...style }}
    >
      Your browser does not support the video tag.
    </video>
  );
}

/**
 * Audio preview component
 * @param {Object} props
 * @param {string} props.src
 * @param {Object} props.style
 * @param {boolean} props.controls
 * @param {boolean} props.autoPlay
 */
function AudioPreview({ src, style, controls = true, autoPlay = false }) {
  return (
    <audio
      src={src}
      controls={controls}
      autoPlay={autoPlay}
      style={{ width: "100%", ...style }}
    >
      Your browser does not support the audio tag.
    </audio>
  );
}

/**
 * Text preview component
 * @param {Object} props
 * @param {File} props.file
 * @param {Object} props.style
 */
function TextPreview({ file, style }) {
  const [content, setContent] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const reader = new FileReader();
    reader.onload = (e) => {
      setContent(e.target.result);
      setLoading(false);
    };
    reader.onerror = () => {
      setError("Failed to read file");
      setLoading(false);
    };
    reader.readAsText(file);
  }, [file]);

  if (loading) return <div style={{ padding: "1rem" }}>Loading...</div>;
  if (error) return <div style={{ padding: "1rem", color: "red" }}>{error}</div>;

  return (
    <pre
      style={{
        whiteSpace: "pre-wrap",
        wordWrap: "break-word",
        maxHeight: "400px",
        overflow: "auto",
        padding: "1rem",
        backgroundColor: "#f5f5f5",
        borderRadius: "4px",
        ...style,
      }}
    >
      {content}
    </pre>
  );
}

/**
 * Unknown file type preview
 * @param {Object} props
 * @param {File} props.file
 * @param {Object} props.style
 */
function UnknownPreview({ file, style }) {
  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        padding: "2rem",
        backgroundColor: "#f5f5f5",
        borderRadius: "8px",
        ...style,
      }}
    >
      <svg
        width="48"
        height="48"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        style={{ marginBottom: "1rem" }}
      >
        <path d="M13 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z" />
        <polyline points="13 2 13 9 20 9" />
      </svg>
      <p style={{ margin: 0, fontWeight: "500" }}>{file.name}</p>
      <p style={{ margin: "0.25rem 0 0 0", color: "#666", fontSize: "0.875rem" }}>
        {file.type || "Unknown file type"}
      </p>
      <p style={{ margin: "0.25rem 0 0 0", color: "#666", fontSize: "0.875rem" }}>
        {(file.size / 1024).toFixed(2)} KB
      </p>
    </div>
  );
}

/**
 * File preview component that supports multiple file types
 * @param {Object} props
 * @param {File} props.file - The file to preview
 * @param {string} props.src - Optional preview URL (will generate if not provided)
 * @param {string} props.type - Optional preview type override
 * @param {Object} props.style - Custom styles
 * @param {boolean} props.autoRevoke - Whether to auto-revoke the preview URL on unmount
 * @param {Function} props.onLoad - Callback when preview loads
 * @param {Function} props.onError - Callback when preview errors
 * @param {Object} props.videoProps - Props for video preview
 * @param {Object} props.audioProps - Props for audio preview
 */
export function FilePreview({
  file,
  src,
  type,
  style,
  autoRevoke = true,
  onLoad,
  onError,
  videoProps,
  audioProps,
}) {
  const [previewUrl, setPreviewUrl] = useState(src || "");
  const [previewType, setPreviewType] = useState(type || "");
  const [loadError, setLoadError] = useState(false);

  useEffect(() => {
    let url = src || "";
    let pType = type || "";

    if (!url && file) {
      url = URL.createObjectURL(file);
      pType = getPreviewType(file);
      setPreviewUrl(url);
      setPreviewType(pType);
    } else if (file && !pType) {
      pType = getPreviewType(file);
      setPreviewType(pType);
    }

    return () => {
      if (autoRevoke && url && !src) {
        revokePreviewUrl(url);
      }
    };
  }, [file, src, type, autoRevoke]);

  const handleLoad = useCallback(() => {
    setLoadError(false);
    if (onLoad) onLoad();
  }, [onLoad]);

  const handleError = useCallback(() => {
    setLoadError(true);
    if (onError) onError();
  }, [onError]);

  if (!file) return null;

  if (loadError) {
    return <UnknownPreview file={file} style={style} />;
  }

  switch (previewType) {
    case "image":
      return (
        <ImagePreview
          src={previewUrl}
          alt={file.name}
          style={style}
          onLoad={handleLoad}
          onError={handleError}
        />
      );
    case "pdf":
      return <PDFPreview src={previewUrl} style={style} />;
    case "video":
      return (
        <VideoPreview
          src={previewUrl}
          style={style}
          {...videoProps}
        />
      );
    case "audio":
      return (
        <AudioPreview
          src={previewUrl}
          style={style}
          {...audioProps}
        />
      );
    case "text":
      return <TextPreview file={file} style={style} />;
    default:
      return <UnknownPreview file={file} style={style} />;
  }
}

FilePreview.propTypes = {
  file: PropTypes.instanceOf(File).isRequired,
  src: PropTypes.string,
  type: PropTypes.oneOf(["image", "pdf", "video", "audio", "text", "unknown"]),
  style: PropTypes.object,
  autoRevoke: PropTypes.bool,
  onLoad: PropTypes.func,
  onError: PropTypes.func,
  videoProps: PropTypes.object,
  audioProps: PropTypes.object,
};

/**
 * Thumbnail preview component for file lists
 * @param {Object} props
 * @param {File} props.file
 * @param {string} props.src
 * @param {number} props.size
 * @param {Object} props.style
 */
export function FileThumbnail({ file, src, size = 80, style }) {
  const previewType = getPreviewType(file);

  const containerStyle = {
    width: size,
    height: size,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#f5f5f5",
    borderRadius: "4px",
    overflow: "hidden",
    ...style,
  };

  if (previewType === "image") {
    return (
      <div style={containerStyle}>
        <img
          src={src || URL.createObjectURL(file)}
          alt={file.name}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
          }}
        />
      </div>
    );
  }

  const getIcon = () => {
    switch (previewType) {
      case "pdf":
        return (
          <svg width={size * 0.5} height={size * 0.5} viewBox="0 0 24 24" fill="#e74c3c">
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8l-6-6zM6 20V4h7v5h5v11H6z" />
            <text x="12" y="16" textAnchor="middle" fill="white" fontSize="5" fontWeight="bold">PDF</text>
          </svg>
        );
      case "video":
        return (
          <svg width={size * 0.5} height={size * 0.5} viewBox="0 0 24 24" fill="#3498db">
            <path d="M18 3H6a3 3 0 0 0-3 3v12a3 3 0 0 0 3 3h12a3 3 0 0 0 3-3V6a3 3 0 0 0-3-3zm-8 12V9l6 3-6 3z" />
          </svg>
        );
      case "audio":
        return (
          <svg width={size * 0.5} height={size * 0.5} viewBox="0 0 24 24" fill="#2ecc71">
            <path d="M12 3v10.55c-.59-.34-1.27-.55-2-.55-2.21 0-4 1.79-4 4s1.79 4 4 4 4-1.79 4-4V7h4V3h-6z" />
          </svg>
        );
      case "text":
        return (
          <svg width={size * 0.5} height={size * 0.5} viewBox="0 0 24 24" fill="#7f8c8d">
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8l-6-6zM6 20V4h7v5h5v11H6z" />
          </svg>
        );
      default:
        return (
          <svg width={size * 0.5} height={size * 0.5} viewBox="0 0 24 24" fill="#95a5a6">
            <path d="M13 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z" />
            <polyline points="13 2 13 9 20 9" stroke="white" strokeWidth="2" fill="none" />
          </svg>
        );
    }
  };

  return <div style={containerStyle}>{getIcon()}</div>;
}

FileThumbnail.propTypes = {
  file: PropTypes.instanceOf(File).isRequired,
  src: PropTypes.string,
  size: PropTypes.number,
  style: PropTypes.object,
};
