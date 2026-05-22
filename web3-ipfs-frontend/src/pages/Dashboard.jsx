import { useState, useEffect } from 'react';
import FileUpload from '../components/FileUpload';
import FileHistory from '../components/FileHistory';
import api from '../services/api';
import toast from 'react-hot-toast';
import { HiOutlineCloudUpload, HiOutlineDatabase, HiOutlineCalendar } from 'react-icons/hi';

export default function Dashboard() {
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchFiles = async () => {
    setLoading(true);
    try {
      const res = await api.get('/api/files/history');
      setFiles(res.data);
    } catch (err) {
      toast.error('Failed to load file history');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFiles();
  }, []);

  const handleUploadSuccess = () => {
    fetchFiles();
  };

  // Calculate Statistics
  const totalUploads = files.length;
  const totalStorage = files.reduce((acc, file) => acc + (Number(file.size) || 0), 0);
  const latestUpload = files.length > 0 ? new Date(files[0].upload_date).toLocaleDateString() : '—';

  const formatSize = (bytes) => {
    if (!bytes) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  return (
    <div className="dashboard" id="dashboard-page">
      <div className="dashboard__header">
        <h1 className="dashboard__title">IPFS Dashboard</h1>
        <p className="dashboard__subtitle">
          Upload files to the decentralized web via Pinata IPFS
        </p>
      </div>

      <div className="dashboard__stats">
        <div className="stat-card">
          <div className="stat-card__icon"><HiOutlineCloudUpload /></div>
          <div className="stat-card__info">
            <span className="stat-card__label">Total Uploads</span>
            <span className="stat-card__value">{totalUploads}</span>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-card__icon"><HiOutlineDatabase /></div>
          <div className="stat-card__info">
            <span className="stat-card__label">Storage Used</span>
            <span className="stat-card__value">{formatSize(totalStorage)}</span>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-card__icon"><HiOutlineCalendar /></div>
          <div className="stat-card__info">
            <span className="stat-card__label">Latest Upload</span>
            <span className="stat-card__value">{latestUpload}</span>
          </div>
        </div>
      </div>

      <div className="dashboard__content">
        <FileUpload onUploadSuccess={handleUploadSuccess} />
        <FileHistory 
          files={files} 
          loading={loading} 
          onRefresh={fetchFiles} 
        />
      </div>
    </div>
  );
}
