import { useState, useRef, useEffect } from 'react';
import { uploadToPinata } from '../services/pinata';
import api from '../services/api';
import toast from 'react-hot-toast';
import { HiOutlineCloudUpload, HiOutlineDocument, HiOutlineX } from 'react-icons/hi';

const MAX_FILE_SIZE = 50 * 1024 * 1024; // 50MB

export default function FileUpload({ onUploadSuccess }) {
  const [file, setFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [dragActive, setDragActive] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const inputRef = useRef(null);

  // Cleanup preview URL to avoid memory leaks
  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const validateAndSetFile = (selectedFile) => {
    if (!selectedFile) return;

    if (selectedFile.size > MAX_FILE_SIZE) {
      toast.error('File exceeds the 50MB limit.');
      return;
    }

    setFile(selectedFile);

    if (selectedFile.type.startsWith('image/')) {
      const url = URL.createObjectURL(selectedFile);
      setPreviewUrl(url);
    } else {
      setPreviewUrl(null);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      validateAndSetFile(e.dataTransfer.files[0]);
    }
  };

  const handleChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      validateAndSetFile(e.target.files[0]);
    }
  };

  const clearFile = () => {
    setFile(null);
    setPreviewUrl(null);
    if (inputRef.current) inputRef.current.value = '';
  };

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const handleUpload = async () => {
    if (!file) {
      toast.error('Please select a file to upload.');
      return;
    }

    setUploading(true);
    setProgress(0);

    try {
      // 1. Upload to Pinata IPFS with real-time progress
      const result = await uploadToPinata(file, (percentCompleted) => {
        // Pinata API upload progress
        // We cap it at 95% until backend metadata saves
        setProgress(Math.min(percentCompleted, 95));
      });

      // 2. Save metadata to backend
      await api.post('/api/files/upload', {
        cid: result.cid,
        filename: result.filename,
        size: result.size,
        mime_type: result.mime_type,
      });

      setProgress(100);
      toast.success('File uploaded to IPFS successfully!');
      clearFile();
      if (onUploadSuccess) onUploadSuccess();
    } catch (err) {
      console.error('Upload error:', err);
      toast.error(err.message || 'Upload failed');
    } finally {
      setUploading(false);
      setTimeout(() => setProgress(0), 1000);
    }
  };

  return (
    <div className="upload-section">
      <h2 className="section-title">
        <HiOutlineCloudUpload />
        Upload to IPFS
      </h2>

      <div
        className={`drop-zone ${dragActive ? 'drop-zone--active' : ''} ${file ? 'drop-zone--has-file' : ''}`}
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
        onClick={() => !file && inputRef.current?.click()}
        id="drop-zone"
      >
        <input
          ref={inputRef}
          type="file"
          className="drop-zone__input"
          onChange={handleChange}
          id="file-input"
        />

        {file ? (
          <div className="drop-zone__file-info">
            {previewUrl ? (
              <img src={previewUrl} alt="Preview" className="drop-zone__preview-img" />
            ) : (
              <HiOutlineDocument className="drop-zone__file-icon" />
            )}
            <div className="drop-zone__file-details">
              <span className="drop-zone__file-name" title={file.name}>{file.name}</span>
              <span className="drop-zone__file-size">{formatFileSize(file.size)}</span>
            </div>
            <button 
              className="drop-zone__clear" 
              onClick={(e) => { e.stopPropagation(); clearFile(); }}
              disabled={uploading}
            >
              <HiOutlineX />
            </button>
          </div>
        ) : (
          <div className="drop-zone__prompt">
            <HiOutlineCloudUpload className="drop-zone__icon" />
            <p className="drop-zone__text">Drag & drop your file here</p>
            <p className="drop-zone__subtext">or click to browse (Max 50MB)</p>
          </div>
        )}
      </div>

      {uploading && (
        <div className="upload-progress">
          <div className="upload-progress__bar">
            <div
              className="upload-progress__fill"
              style={{ width: `${Math.min(progress, 100)}%` }}
            />
          </div>
          <span className="upload-progress__text">{Math.round(progress)}%</span>
        </div>
      )}

      <button
        className="btn btn-primary btn-upload"
        onClick={handleUpload}
        disabled={!file || uploading}
        id="upload-btn"
      >
        {uploading ? (
          <>
             <div className="spinner-small" /> Uploading to IPFS...
          </>
        ) : 'Upload to IPFS'}
      </button>
    </div>
  );
}
