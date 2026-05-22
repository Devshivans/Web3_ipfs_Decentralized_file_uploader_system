import axios from 'axios';

const PINATA_JWT = import.meta.env.VITE_PINATA_JWT;

export async function uploadToPinata(file, onProgress) {
  const formData = new FormData();
  formData.append('file', file);

  const metadata = JSON.stringify({ name: file.name });
  formData.append('pinataMetadata', metadata);

  const options = JSON.stringify({ cidVersion: 1 });
  formData.append('pinataOptions', options);

  try {
    const response = await axios.post('https://api.pinata.cloud/pinning/pinFileToIPFS', formData, {
      headers: {
        Authorization: `Bearer ${PINATA_JWT}`,
      },
      onUploadProgress: (progressEvent) => {
        if (onProgress && progressEvent.total) {
          const percentCompleted = Math.round((progressEvent.loaded * 100) / progressEvent.total);
          onProgress(percentCompleted);
        }
      },
    });

    const data = response.data;
    return {
      cid: data.IpfsHash,
      filename: file.name,
      size: file.size,
      mime_type: file.type,
    };
  } catch (error) {
    const errorMsg = error.response?.data?.error?.details || 'Failed to upload to IPFS';
    throw new Error(errorMsg);
  }
}

export function getIPFSUrl(cid) {
  return `https://gateway.pinata.cloud/ipfs/${cid}`;
}
