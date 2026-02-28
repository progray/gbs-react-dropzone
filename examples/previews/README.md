Starting with version 7.0.0, the `{preview}` property generation on the [File](https://developer.mozilla.org/en-US/docs/Web/API/File) objects and the `{disablePreview}` property on the `<Dropzone>` have been removed.

However, starting from the current version, you can easily enable automatic preview generation by setting the `generatePreviews` prop to `true`:

```jsx harmony
import React, {useEffect, useState} from 'react';
import {useDropzone} from 'react-dropzone';

function Previews() {
  const [files, setFiles] = useState([]);
  const {getRootProps, getInputProps} = useDropzone({
    accept: {
      'image/*': []
    },
    generatePreviews: true, // Enable automatic preview generation
    onDrop: acceptedFiles => {
      setFiles(acceptedFiles);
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
```

## Manual Preview Generation (Legacy Way)

If you prefer not to use the `generatePreviews` prop, you can still manually create previews in the `onDrop()` callback:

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


function PreviewsManual(props) {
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

<PreviewsManual />
```

## Advanced File Preview (图片、PDF、文本等)

以下是一个更高级的预览示例，支持多种文件类型的预览，包括图片、PDF、文本文件等。这个示例使用了内置的 `generatePreviews` 功能：

```jsx harmony
import React, {useEffect, useState, useCallback} from 'react';
import {useDropzone} from 'react-dropzone';

// 文件类型常量
const FILE_TYPES = {
  IMAGE: 'image',
  PDF: 'pdf',
  TEXT: 'text',
  VIDEO: 'video',
  AUDIO: 'audio',
  UNKNOWN: 'unknown'
};

// 获取文件类型
function getFileType(file) {
  const type = file.type;
  if (type.startsWith('image/')) return FILE_TYPES.IMAGE;
  if (type === 'application/pdf') return FILE_TYPES.PDF;
  if (type.startsWith('text/')) return FILE_TYPES.TEXT;
  if (type.startsWith('video/')) return FILE_TYPES.VIDEO;
  if (type.startsWith('audio/')) return FILE_TYPES.AUDIO;
  return FILE_TYPES.UNKNOWN;
}

// 样式定义
const container = {
  padding: '20px',
  maxWidth: '800px',
  margin: '0 auto'
};

const dropzone = {
  border: '2px dashed #cccccc',
  borderRadius: '4px',
  padding: '40px',
  textAlign: 'center',
  cursor: 'pointer',
  transition: 'all 0.2s',
  backgroundColor: '#fafafa'
};

const dropzoneActive = {
  borderColor: '#2196f3',
  backgroundColor: '#e3f2fd'
};

const previewContainer = {
  marginTop: '20px'
};

const fileList = {
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))',
  gap: '16px',
  marginTop: '16px'
};

const fileCard = {
  border: '1px solid #e0e0e0',
  borderRadius: '8px',
  padding: '12px',
  backgroundColor: '#fff',
  boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
};

const imagePreview = {
  width: '100%',
  height: '150px',
  objectFit: 'cover',
  borderRadius: '4px',
  backgroundColor: '#f5f5f5'
};

const pdfPreview = {
  width: '100%',
  height: '150px',
  border: 'none',
  borderRadius: '4px',
  backgroundColor: '#f5f5f5'
};

const textPreview = {
  width: '100%',
  height: '150px',
  overflow: 'auto',
  backgroundColor: '#f5f5f5',
  padding: '8px',
  borderRadius: '4px',
  fontSize: '12px',
  fontFamily: 'monospace',
  whiteSpace: 'pre-wrap',
  wordBreak: 'break-all'
};

const videoPreview = {
  width: '100%',
  maxHeight: '150px',
  borderRadius: '4px'
};

const audioPreview = {
  width: '100%',
  marginTop: '20px'
};

const fileIcon = {
  width: '100%',
  height: '150px',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  backgroundColor: '#f5f5f5',
  borderRadius: '4px',
  fontSize: '48px',
  color: '#999'
};

const fileInfo = {
  marginTop: '8px',
  fontSize: '12px',
  color: '#666',
  overflow: 'hidden',
  textOverflow: 'ellipsis',
  whiteSpace: 'nowrap'
};

const removeButton = {
  marginTop: '8px',
  padding: '4px 12px',
  fontSize: '12px',
  backgroundColor: '#ff4444',
  color: 'white',
  border: 'none',
  borderRadius: '4px',
  cursor: 'pointer'
};

const fileTypeBadge = {
  display: 'inline-block',
  padding: '2px 8px',
  fontSize: '10px',
  backgroundColor: '#2196f3',
  color: 'white',
  borderRadius: '12px',
  marginBottom: '8px',
  textTransform: 'uppercase'
};

// 图片预览组件
function ImagePreview({file, onRemove}) {
  return (
    <div style={fileCard}>
      <span style={fileTypeBadge}>图片</span>
      <img
        src={file.preview}
        alt={file.name}
        style={imagePreview}
        onLoad={() => URL.revokeObjectURL(file.preview)}
      />
      <div style={fileInfo} title={file.name}>
        {file.name} ({(file.size / 1024).toFixed(1)} KB)
      </div>
      <button style={removeButton} onClick={onRemove}>
        删除
      </button>
    </div>
  );
}

// PDF预览组件
function PdfPreview({file, onRemove}) {
  return (
    <div style={fileCard}>
      <span style={{...fileTypeBadge, backgroundColor: '#f44336'}}>PDF</span>
      <iframe
        src={file.preview}
        title={file.name}
        style={pdfPreview}
      />
      <div style={fileInfo} title={file.name}>
        {file.name} ({(file.size / 1024).toFixed(1)} KB)
      </div>
      <button style={removeButton} onClick={onRemove}>
        删除
      </button>
    </div>
  );
}

// 文本预览组件
function TextPreview({file, onRemove}) {
  const [content, setContent] = useState('加载中...');

  useEffect(() => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const text = e.target.result;
      setContent(text.length > 500 ? text.substring(0, 500) + '...' : text);
    };
    reader.readAsText(file);
  }, [file]);

  return (
    <div style={fileCard}>
      <span style={{...fileTypeBadge, backgroundColor: '#4caf50'}}>文本</span>
      <div style={textPreview}>
        {content}
      </div>
      <div style={fileInfo} title={file.name}>
        {file.name} ({(file.size / 1024).toFixed(1)} KB)
      </div>
      <button style={removeButton} onClick={onRemove}>
        删除
      </button>
    </div>
  );
}

// 视频预览组件
function VideoPreview({file, onRemove}) {
  return (
    <div style={fileCard}>
      <span style={{...fileTypeBadge, backgroundColor: '#9c27b0'}}>视频</span>
      <video
        src={file.preview}
        controls
        style={videoPreview}
        onLoadedData={() => URL.revokeObjectURL(file.preview)}
      />
      <div style={fileInfo} title={file.name}>
        {file.name} ({(file.size / 1024 / 1024).toFixed(2)} MB)
      </div>
      <button style={removeButton} onClick={onRemove}>
        删除
      </button>
    </div>
  );
}

// 音频预览组件
function AudioPreview({file, onRemove}) {
  return (
    <div style={fileCard}>
      <span style={{...fileTypeBadge, backgroundColor: '#ff9800'}}>音频</span>
      <div style={fileIcon}>🎵</div>
      <audio
        src={file.preview}
        controls
        style={audioPreview}
        onLoadedData={() => URL.revokeObjectURL(file.preview)}
      />
      <div style={fileInfo} title={file.name}>
        {file.name} ({(file.size / 1024 / 1024).toFixed(2)} MB)
      </div>
      <button style={removeButton} onClick={onRemove}>
        删除
      </button>
    </div>
  );
}

// 未知文件类型预览组件
function UnknownPreview({file, onRemove}) {
  return (
    <div style={fileCard}>
      <span style={{...fileTypeBadge, backgroundColor: '#999'}}>文件</span>
      <div style={fileIcon}>📄</div>
      <div style={fileInfo} title={file.name}>
        {file.name} ({(file.size / 1024).toFixed(1)} KB)
      </div>
      <button style={removeButton} onClick={onRemove}>
        删除
      </button>
    </div>
  );
}

// 根据文件类型渲染对应的预览组件
function FilePreview({file, onRemove}) {
  const fileType = getFileType(file);

  switch (fileType) {
    case FILE_TYPES.IMAGE:
      return <ImagePreview file={file} onRemove={onRemove} />;
    case FILE_TYPES.PDF:
      return <PdfPreview file={file} onRemove={onRemove} />;
    case FILE_TYPES.TEXT:
      return <TextPreview file={file} onRemove={onRemove} />;
    case FILE_TYPES.VIDEO:
      return <VideoPreview file={file} onRemove={onRemove} />;
    case FILE_TYPES.AUDIO:
      return <AudioPreview file={file} onRemove={onRemove} />;
    default:
      return <UnknownPreview file={file} onRemove={onRemove} />;
  }
}

// 主组件
function AdvancedPreviews() {
  const [files, setFiles] = useState([]);

  const onDrop = useCallback(acceptedFiles => {
    setFiles(prevFiles => [...prevFiles, ...acceptedFiles.map(file => ({
      ...file,
      id: Math.random().toString(36).substring(7)
    }))]);
  }, []);

  const removeFile = useCallback((fileToRemove) => {
    setFiles(prevFiles => {
      const newFiles = prevFiles.filter(file => file.id !== fileToRemove.id);
      URL.revokeObjectURL(fileToRemove.preview);
      return newFiles;
    });
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    generatePreviews: true, // Enable automatic preview generation
    accept: {
      'image/*': [],
      'application/pdf': [],
      'text/*': [],
      'video/*': [],
      'audio/*': []
    }
  });

  // 清理所有预览URL
  useEffect(() => {
    return () => {
      files.forEach(file => URL.revokeObjectURL(file.preview));
    };
  }, [files]);

  return (
    <div style={container}>
      <div
        {...getRootProps({
          style: {
            ...dropzone,
            ...(isDragActive ? dropzoneActive : {})
          }
        })}
      >
        <input {...getInputProps()} />
        {isDragActive ? (
          <p>释放文件以上传...</p>
        ) : (
          <div>
            <p style={{fontSize: '18px', marginBottom: '8px'}}>
              📁 拖拽文件到此处，或点击选择文件
            </p>
            <p style={{fontSize: '14px', color: '#666'}}>
              支持图片、PDF、文本、视频、音频等多种格式
            </p>
          </div>
        )}
      </div>

      {files.length > 0 && (
        <div style={previewContainer}>
          <h3>已选择的文件 ({files.length})</h3>
          <div style={fileList}>
            {files.map(file => (
              <FilePreview
                key={file.id}
                file={file}
                onRemove={() => removeFile(file)}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

<AdvancedPreviews />
```

## API 说明

### `generatePreviews` 属性

- **类型**: `boolean`
- **默认值**: `false`
- **说明**: 设置为 `true` 时，会自动为每个接受的文件生成预览 URL，存储在 `file.preview` 属性中

### 使用注意事项

1. **内存管理**: 预览 URL 使用 `URL.createObjectURL()` 创建，使用完毕后需要调用 `URL.revokeObjectURL(file.preview)` 释放内存
2. **文件类型**: 预览 URL 适用于图片、PDF、视频、音频等任何浏览器支持的文件类型
3. **性能考虑**: 对于大文件或大量文件，建议谨慎使用预览功能

### 文件对象扩展

当启用 `generatePreviews` 时，接受的文件对象会包含以下额外属性：

```typescript
interface FileWithPreview extends File {
  preview: string; // blob URL for preview
}
```

这个高级预览示例包含以下特性：

1. **多类型文件支持**：支持图片、PDF、文本、视频、音频等多种文件类型的预览
2. **图片预览**：直接显示图片缩略图
3. **PDF预览**：使用 iframe 嵌入显示 PDF 内容
4. **文本预览**：读取并显示文本文件内容（限制500字符）
5. **视频/音频预览**：提供播放控件
6. **文件类型标识**：每个预览卡片显示文件类型标签
7. **文件信息**：显示文件名和大小
8. **删除功能**：可以单独删除已选择的文件
9. **内存管理**：使用 `URL.revokeObjectURL` 清理预览URL，避免内存泄漏
10. **响应式布局**：使用 CSS Grid 实现自适应的文件列表布局
