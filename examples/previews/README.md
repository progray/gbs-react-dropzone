# File Previews

Starting with version 7.0.0, the `{preview}` property generation on the [File](https://developer.mozilla.org/en-US/docs/Web/API/File) objects and the `{disablePreview}` property on the `<Dropzone>` have been removed.

## Automatic Preview Generation

### Using `autoGeneratePreview` Option

You can now enable automatic preview generation by setting the `autoGeneratePreview` option to `true`:

```jsx harmony
import React, { useState } from 'react';
import { useDropzone } from 'react-dropzone';
import { FilePreview, FileThumbnail } from 'react-dropzone/components/FilePreview';

const container = {
  display: 'flex',
  flexDirection: 'column',
  gap: '16px'
};

const filesContainer = {
  display: 'flex',
  flexDirection: 'column',
  gap: '16px'
};

const fileItem = {
  display: 'flex',
  gap: '16px',
  padding: '16px',
  border: '1px solid #eaeaea',
  borderRadius: '8px'
};

const fileInfo = {
  flex: 1,
  display: 'flex',
  flexDirection: 'column',
  gap: '8px'
};

const previewContainer = {
  width: '200px',
  height: '200px',
  border: '1px solid #eaeaea',
  borderRadius: '4px',
  overflow: 'hidden'
};

function AutoPreviewExample() {
  const [files, setFiles] = useState([]);
  const { getRootProps, getInputProps, revokePreviews } = useDropzone({
    accept: {
      'image/*': [],
      'application/pdf': [],
      'video/*': [],
      'audio/*': [],
      'text/*': []
    },
    multiple: true,
    autoGeneratePreview: true,
    onDrop: (acceptedFiles) => {
      setFiles(acceptedFiles);
    }
  });

  return (
    <div style={container}>
      <div {...getRootProps({ className: 'dropzone' })}>
        <input {...getInputProps()} />
        <p>Drag 'n' drop files here, or click to select files</p>
        <p>Supports images, PDFs, videos, audio, and text files</p>
      </div>
      
      {files.length > 0 && (
        <div style={filesContainer}>
          <h3>Preview Files ({files.length})</h3>
          {files.map((file) => (
            <div key={file.name} style={fileItem}>
              <div style={previewContainer}>
                <FilePreview file={file} />
              </div>
              <div style={fileInfo}>
                <h4>{file.name}</h4>
                <p>Type: {file.type || 'Unknown'}</p>
                <p>Size: {(file.size / 1024).toFixed(2)} KB</p>
                {file.preview && <p>Preview URL: {file.preview}</p>}
              </div>
            </div>
          ))}
          <button onClick={revokePreviews}>
            Revoke All Previews
          </button>
        </div>
      )}
    </div>
  );
}

<AutoPreviewExample />
```

## Manual Preview Generation

If you prefer to generate previews manually, you can still do so in the `onDrop()` callback:

```jsx harmony
import React, { useEffect, useState } from 'react';
import { useDropzone } from 'react-dropzone';

const thumbsContainer = {
  display: 'flex',
  flexDirection: 'row',
  flexWrap: 'wrap',
  marginTop: 16
};

const thumb = {
  display: 'inline-flex',
  borderRadius: 2,
  border: '1px solid #eaeaea',
  marginBottom: 8,
  marginRight: 8,
  width: 100,
  height: 100,
  padding: 4,
  boxSizing: 'border-box'
};

const thumbInner = {
  display: 'flex',
  minWidth: 0,
  overflow: 'hidden'
};

const img = {
  display: 'block',
  width: 'auto',
  height: '100%'
};

function ManualPreviewExample() {
  const [files, setFiles] = useState([]);
  const { getRootProps, getInputProps } = useDropzone({
    accept: {
      'image/*': []
    },
    onDrop: acceptedFiles => {
      setFiles(acceptedFiles.map(file => Object.assign(file, {
        preview: URL.createObjectURL(file)
      })));
    }
  });
  
  const thumbs = files.map(file => (
    <div style={thumb} key={file.name}>
      <div style={thumbInner}>
        <img
          src={file.preview}
          style={img}
          // Revoke data uri after image is loaded
          onLoad={() => { URL.revokeObjectURL(file.preview) }}
        />
      </div>
    </div>
  ));

  useEffect(() => {
    // Make sure to revoke the data uris to avoid memory leaks, will run on unmount
    return () => files.forEach(file => URL.revokeObjectURL(file.preview));
  }, [files]);

  return (
    <section className="container">
      <div {...getRootProps({className: 'dropzone'})}>
        <input {...getInputProps()} />
        <p>Drag 'n' drop some files here, or click to select files</p>
      </div>
      <aside style={thumbsContainer}>
        {thumbs}
      </aside>
    </section>
  );
}

<ManualPreviewExample />
```

## Using Custom Preview Hook

You can also use the provided `useFilePreview` hook for more control over preview generation:

```jsx harmony
import React, { useState } from 'react';
import { useDropzone } from 'react-dropzone';
import { useFilePreview } from 'react-dropzone/hooks/useFilePreview';
import { FilePreview } from 'react-dropzone/components/FilePreview';

const container = {
  display: 'flex',
  flexDirection: 'column',
  gap: '16px'
};

const previewsContainer = {
  display: 'flex',
  flexDirection: 'column',
  gap: '16px'
};

const previewItem = {
  display: 'flex',
  gap: '16px',
  padding: '16px',
  border: '1px solid #eaeaea',
  borderRadius: '8px'
};

const previewContent = {
  width: '300px',
  height: '200px',
  border: '1px solid #eaeaea',
  borderRadius: '4px',
  overflow: 'hidden'
};

function CustomHookExample() {
  const [files, setFiles] = useState([]);
  const { getRootProps, getInputProps } = useDropzone({
    accept: {
      'image/*': [],
      'application/pdf': [],
      'video/*': [],
      'audio/*': []
    },
    multiple: true,
    onDrop: (acceptedFiles) => {
      setFiles(acceptedFiles);
    }
  });

  // Use the custom hook to generate previews
  const { previews, revokeAllPreviews } = useFilePreview(files);

  return (
    <div style={container}>
      <div {...getRootProps({ className: 'dropzone' })}>
        <input {...getInputProps()} />
        <p>Drag 'n' drop files here, or click to select files</p>
      </div>
      
      {previews.length > 0 && (
        <div style={previewsContainer}>
          <h3>Previews ({previews.length})</h3>
          {previews.map(({ file, preview, type }) => (
            <div key={file.name} style={previewItem}>
              <div style={previewContent}>
                <FilePreview file={file} src={preview} type={type} />
              </div>
              <div>
                <h4>{file.name}</h4>
                <p>Type: {type}</p>
                <p>Size: {(file.size / 1024).toFixed(2)} KB</p>
              </div>
            </div>
          ))}
          <button onClick={revokeAllPreviews}>
            Revoke All Previews
          </button>
        </div>
      )}
    </div>
  );
}

<CustomHookExample />
```

## FileThumbnail Component

For generating file thumbnails in lists or grids:

```jsx harmony
import React, { useState } from 'react';
import { useDropzone } from 'react-dropzone';
import { FileThumbnail } from 'react-dropzone/components/FilePreview';

const grid = {
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fill, minmax(100px, 1fr))',
  gap: '16px',
  marginTop: '16px'
};

const fileCard = {
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  gap: '8px'
};

const fileName = {
  fontSize: '12px',
  textAlign: 'center',
  wordBreak: 'break-all'
};

function ThumbnailExample() {
  const [files, setFiles] = useState([]);
  const { getRootProps, getInputProps } = useDropzone({
    accept: {
      'image/*': [],
      'application/pdf': [],
      'video/*': [],
      'audio/*': [],
      'text/*': []
    },
    multiple: true,
    autoGeneratePreview: true,
    onDrop: (acceptedFiles) => {
      setFiles(acceptedFiles);
    }
  });

  return (
    <div>
      <div {...getRootProps({ className: 'dropzone' })}>
        <input {...getInputProps()} />
        <p>Drag 'n' drop files here, or click to select files</p>
      </div>
      
      {files.length > 0 && (
        <div style={grid}>
          {files.map((file) => (
            <div key={file.name} style={fileCard}>
              <FileThumbnail file={file} src={file.preview} size={80} />
              <span style={fileName}>{file.name}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

<ThumbnailExample />
```
