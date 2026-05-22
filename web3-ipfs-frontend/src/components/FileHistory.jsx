import { useState } from 'react';
import api from '../services/api';
import { getIPFSUrl } from '../services/pinata';
import toast from 'react-hot-toast';
import { QRCodeSVG } from 'qrcode.react';
import Modal from './Modal';
import {
  HiOutlineClock,
  HiOutlineExternalLink,
  HiOutlineTrash,
  HiOutlineDocumentText,
  HiOutlineRefresh,
  HiOutlinePhotograph,
  HiOutlineFilm,
  HiOutlineDocument,
  HiOutlineClipboardCopy,
  HiOutlineQrcode,
  HiOutlineEye,
  HiOutlineSearch,
  HiOutlineInformationCircle
} from 'react-icons/hi';

export default function FileHistory({ files, loading, onRefresh }) {
  const [search, setSearch] = useState('');
  const [previewFile, setPreviewFile] = useState(null);
  const [qrFile, setQrFile] = useState(null);
  const [cidFile, setCidFile] = useState(null);

  const handleDelete = async (id, filename) => {
    if (!window.confirm(`Delete "${filename}" from your history?`)) return;

    try {
      await api.delete(`/api/files/${id}`);
      toast.success('File record deleted successfully');
      onRefresh();
    } catch (err) {
      toast.error('Failed to delete file');
    }
  };

  const copyToClipboard = (text, message) => {
    navigator.clipboard.writeText(text);
    toast.success(message);
  };

  const formatDate = (dateStr) => {
    return new Date(dateStr).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const formatSize = (bytes) => {
    if (!bytes) return '—';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const truncateCid = (cid) => {
    if (!cid) return '';
    return cid.length > 16 ? `${cid.slice(0, 8)}...${cid.slice(-8)}` : cid;
  };

  const getFileIcon = (mimeType) => {
    if (!mimeType) return <HiOutlineDocument />;
    if (mimeType.startsWith('image/')) return <HiOutlinePhotograph className="file-icon text-accent" />;
    if (mimeType.startsWith('video/')) return <HiOutlineFilm className="file-icon text-secondary" />;
    if (mimeType.includes('pdf')) return <HiOutlineDocumentText className="file-icon text-danger" />;
    return <HiOutlineDocument className="file-icon text-primary" />;
  };

  const canPreview = (mimeType) => {
    if (!mimeType) return false;
    return mimeType.startsWith('image/') || mimeType.startsWith('video/') || mimeType.includes('pdf');
  };

  const filteredFiles = files.filter(f => 
    f.filename.toLowerCase().includes(search.toLowerCase()) || 
    f.cid.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="history-section">
      <div className="section-header">
        <h2 className="section-title">
          <HiOutlineClock />
          Upload History
        </h2>
        <div className="history-actions">
          <div className="search-bar">
            <HiOutlineSearch className="search-icon" />
            <input 
              type="text" 
              placeholder="Search files or CID..." 
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="search-input"
            />
          </div>
          <button className="btn btn-ghost btn-sm" onClick={() => {
            onRefresh();
            toast.success('History refreshed');
          }} id="refresh-btn">
            <HiOutlineRefresh className={loading ? 'spin' : ''} />
            Refresh
          </button>
        </div>
      </div>

      {loading ? (
        <div className="history-loading">
          <div className="spinner" />
          <p>Loading history...</p>
        </div>
      ) : files.length === 0 ? (
        <div className="history-empty">
          <HiOutlineDocumentText className="history-empty__icon" />
          <p>No files uploaded yet</p>
          <span>Upload your first file to IPFS above</span>
        </div>
      ) : filteredFiles.length === 0 ? (
        <div className="history-empty">
          <p>No files match your search</p>
        </div>
      ) : (
        <div className="history-table-wrapper">
          <table className="history-table" id="file-history-table">
            <thead>
              <tr>
                <th>File</th>
                <th>CID</th>
                <th>Size</th>
                <th>Date</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredFiles.map((file) => (
                <tr key={file.id} className="history-row">
                  <td className="history-cell--file">
                    {getFileIcon(file.mime_type)}
                    <span className="file-name" title={file.filename}>
                      {file.filename}
                    </span>
                  </td>
                  <td className="history-cell--cid">
                    <code 
                      title={file.cid} 
                      onClick={() => copyToClipboard(file.cid, 'CID copied to clipboard!')}
                      className="clickable-code"
                    >
                      {truncateCid(file.cid)}
                    </code>
                  </td>
                  <td>{formatSize(file.size)}</td>
                  <td>{formatDate(file.upload_date)}</td>
                  <td className="history-cell--actions">
                    {canPreview(file.mime_type) && (
                      <button
                        className="btn btn-ghost btn-sm"
                        onClick={() => setPreviewFile(file)}
                        title="Preview File"
                      >
                        <HiOutlineEye />
                      </button>
                    )}
                    <button
                      className="btn btn-ghost btn-sm"
                      onClick={() => setCidFile(file)}
                      title="View Full CID"
                    >
                      <HiOutlineInformationCircle />
                    </button>
                    <button
                      className="btn btn-ghost btn-sm"
                      onClick={() => copyToClipboard(getIPFSUrl(file.cid), 'Public link copied!')}
                      title="Copy Public Link"
                    >
                      <HiOutlineClipboardCopy />
                    </button>
                    <button
                      className="btn btn-ghost btn-sm"
                      onClick={() => setQrFile(file)}
                      title="Show QR Code"
                    >
                      <HiOutlineQrcode />
                    </button>
                    <a
                      href={getIPFSUrl(file.cid)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn btn-ghost btn-sm"
                      title="Open in new tab"
                    >
                      <HiOutlineExternalLink />
                    </a>
                    <button
                      className="btn btn-danger btn-sm"
                      onClick={() => handleDelete(file.id, file.filename)}
                      title="Delete record"
                    >
                      <HiOutlineTrash />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Preview Modal */}
      <Modal 
        isOpen={!!previewFile} 
        onClose={() => setPreviewFile(null)} 
        title={previewFile?.filename}
      >
        {previewFile && (
          <div className="preview-container">
            {previewFile.mime_type?.startsWith('image/') && (
              <img src={getIPFSUrl(previewFile.cid)} alt={previewFile.filename} className="preview-media" />
            )}
            {previewFile.mime_type?.startsWith('video/') && (
              <video controls src={getIPFSUrl(previewFile.cid)} className="preview-media" />
            )}
            {previewFile.mime_type?.includes('pdf') && (
              <iframe src={getIPFSUrl(previewFile.cid)} title={previewFile.filename} className="preview-media pdf-preview" />
            )}
          </div>
        )}
      </Modal>

      {/* QR Code Modal */}
      <Modal 
        isOpen={!!qrFile} 
        onClose={() => setQrFile(null)} 
        title="Scan to Open"
      >
        {qrFile && (
          <div className="qr-container">
            <p className="qr-filename">{qrFile.filename}</p>
            <div className="qr-code-wrapper">
              <QRCodeSVG 
                value={getIPFSUrl(qrFile.cid)} 
                size={200}
                level="H"
                includeMargin={true}
                className="qr-code"
              />
            </div>
            <button 
              className="btn btn-primary btn-full mt-4" 
              onClick={() => copyToClipboard(getIPFSUrl(qrFile.cid), 'Link copied!')}
            >
              <HiOutlineClipboardCopy /> Copy Link
            </button>
          </div>
        )}
      </Modal>

      {/* CID View Modal */}
      <Modal 
        isOpen={!!cidFile} 
        onClose={() => setCidFile(null)} 
        title="File CID Details"
      >
        {cidFile && (
          <div className="qr-container">
            <p className="qr-filename" style={{ marginBottom: '1rem' }}>{cidFile.filename}</p>
            <div style={{
              background: 'rgba(0,0,0,0.3)',
              padding: '1rem',
              borderRadius: '8px',
              wordBreak: 'break-all',
              fontFamily: 'monospace',
              color: 'var(--color-primary-bright)',
              border: '1px solid var(--color-border)',
              width: '100%'
            }}>
              {cidFile.cid}
            </div>
            <button 
              className="btn btn-primary btn-full mt-4" 
              onClick={() => copyToClipboard(cidFile.cid, 'CID copied to clipboard!')}
            >
              <HiOutlineClipboardCopy /> Copy CID
            </button>
          </div>
        )}
      </Modal>
    </div>
  );
}
