Starting with version 7.0.0, the `{preview}` property generation on the [File](https://developer.mozilla.org/en-US/docs/Web/API/File) objects and the `{disablePreview}` property on the `<Dropzone>` have been removed.

Now the library provides built-in preview utilities: `getPreviewUrl`, `revokePreviewUrls`, and `getFileType`.

## Basic Image Preview

If you need the `{preview}`, it can be easily achieved in the `onDrop()` callback:

```jsx harmony
import React, {useEffect, useState} from 'react';
import {useDropzone} from 'react-dropzone';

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


function Previews(props) {
  const [files, setFiles] = useState([]);
  const {getRootProps, getInputProps} = useDropzone({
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
          onLoad={() => { URL.revokeObjectURL(file.preview) }}
        />
      </div>
    </div>
  ));

  useEffect(() => {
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

<Previews />
```

## Using Built-in Preview Utilities

The library now provides built-in utilities for file preview:

```jsx harmony
import React, {useEffect, useState} from 'react';
import {useDropzone} from 'react-dropzone';

const thumbsContainer = {
  display: 'flex',
  flexDirection: 'row',
  flexWrap: 'wrap',
  marginTop: 16,
  gap: 16
};

const thumb = {
  display: 'inline-flex',
  borderRadius: 8,
  border: '1px solid #eaeaea',
  width: 180,
  height: 140,
  padding: 8,
  boxSizing: 'border-box',
  position: 'relative'
};

const thumbInner = {
  display: 'flex',
  flexDirection: 'column',
  minWidth: 0,
  overflow: 'hidden',
  width: '100%'
};

const img = {
  display: 'block',
  width: 'auto',
  height: '100%',
  objectFit: 'contain'
};

const pdfPreview = {
  width: '100%',
  height: '100%',
  border: 'none'
};

const fileInfo = {
  fontSize: 11,
  color: '#666',
  marginTop: 4,
  wordBreak: 'break-all',
  textAlign: 'center'
};

const fileTypeIcon = {
  fontSize: 32,
  textAlign: 'center'
};

const fileTypeIcons = {
  image: '🖼️',
  pdf: '📄',
  document: '📝',
  spreadsheet: '📊',
  presentation: '📽️',
  video: '🎬',
  audio: '🎵',
  file: '📁'
};

function FilePreviewDropzone(props) {
  const [files, setFiles] = useState([]);
  const {
    getRootProps,
    getInputProps,
    getPreviewUrl,
    revokePreviewUrls,
    getFileType,
    isDragActive
  } = useDropzone({
    accept: {
      'image/*': ['.jpeg', '.jpg', '.png', '.gif', '.webp'],
      'application/pdf': ['.pdf']
    },
    onDrop: acceptedFiles => {
      setFiles(prev => [...prev, ...acceptedFiles]);
    }
  });

  useEffect(() => {
    return () => revokePreviewUrls(files);
  }, [files]);

  const removeFile = (fileToRemove) => {
    if (fileToRemove.preview) {
      URL.revokeObjectURL(fileToRemove.preview);
    }
    setFiles(files.filter(f => f !== fileToRemove));
  };

  const thumbs = files.map((file, index) => {
    const fileType = getFileType(file);
    const previewUrl = getPreviewUrl(file);

    return (
      <div style={thumb} key={file.name + index}>
        <div style={thumbInner}>
          <div style={{flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden'}}>
            {fileType === 'image' && previewUrl && (
              <img src={previewUrl} style={img} alt={file.name} />
            )}
            {fileType === 'pdf' && previewUrl && (
              <iframe src={previewUrl} style={pdfPreview} title={file.name} />
            )}
            {fileType !== 'image' && fileType !== 'pdf' && (
              <div style={fileTypeIcon}>{fileTypeIcons[fileType] || '📁'}</div>
            )}
          </div>
          <div style={fileInfo}>
            <div style={{fontWeight: 500}}>{file.name.length > 18 ? file.name.substring(0, 15) + '...' : file.name}</div>
          </div>
        </div>
        <button
          onClick={(e) => { e.stopPropagation(); removeFile(file); }}
          style={{
            position: 'absolute',
            top: 4,
            right: 4,
            background: 'rgba(255,255,255,0.9)',
            border: '1px solid #ddd',
            borderRadius: '50%',
            width: 20,
            height: 20,
            cursor: 'pointer',
            fontSize: 12,
            lineHeight: 1
          }}
        >
          ×
        </button>
      </div>
    );
  });

  const dropzoneStyle = {
    border: '2px dashed #cccccc',
    borderRadius: 8,
    padding: 40,
    textAlign: 'center',
    cursor: 'pointer',
    backgroundColor: isDragActive ? '#f0f8ff' : '#fafafa',
    transition: 'all 0.2s ease'
  };

  return (
    <section className="container">
      <div {...getRootProps({style: dropzoneStyle})}>
        <input {...getInputProps()} />
        <p style={{margin: 0, color: '#666'}}>
          {isDragActive ? '释放文件以上传...' : '拖放文件到此处，或点击选择文件'}
        </p>
        <p style={{margin: '8px 0 0', fontSize: 12, color: '#999'}}>
          支持图片、PDF 等格式预览
        </p>
      </div>
      <aside style={thumbsContainer}>
        {thumbs}
      </aside>
    </section>
  );
}

<FilePreviewDropzone />
```

### Available Utilities

| Method | Description |
|--------|-------------|
| `getPreviewUrl(file)` | Get preview URL for a file (auto-generated for images and PDFs) |
| `revokePreviewUrls(files)` | Release preview URLs to avoid memory leaks |
| `getFileType(file)` | Get file type category: `image`, `pdf`, `document`, `spreadsheet`, `presentation`, `video`, `audio`, or `file` |
