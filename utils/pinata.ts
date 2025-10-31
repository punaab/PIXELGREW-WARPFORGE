import axios from 'axios';
import FormData from 'form-data';

const PINATA_API_KEY = process.env.PINATA_API_KEY;
const PINATA_SECRET_KEY = process.env.PINATA_SECRET_KEY;

/**
 * Upload a file to IPFS via Pinata REST API
 * @param fileUrl - URL of the file to upload (Meshy returns URLs)
 * @param fileName - Name for the file in IPFS
 * @returns IPFS hash and gateway URL
 */
export async function uploadToPinata(
  fileUrl: string,
  fileName: string = 'model.glb'
): Promise<{ ipfsHash: string; ipfsUrl: string }> {
  try {
    if (!PINATA_API_KEY || !PINATA_SECRET_KEY) {
      throw new Error('Pinata API keys are not configured');
    }

    // Fetch the file from Meshy URL
    const response = await fetch(fileUrl);
    if (!response.ok) {
      throw new Error(`Failed to fetch file from ${fileUrl}: ${response.statusText}`);
    }

    const fileBuffer = await response.arrayBuffer();
    const buffer = Buffer.from(fileBuffer);

    // Create form data for Pinata
    const formData = new FormData();
    formData.append('file', buffer, {
      filename: fileName,
      contentType: 'model/gltf-binary',
    });

    // Pinata metadata
    const metadata = JSON.stringify({
      name: fileName,
    });
    formData.append('pinataMetadata', metadata);

    // Pinata options
    const pinataOptions = JSON.stringify({
      cidVersion: 1,
    });
    formData.append('pinataOptions', pinataOptions);

    // Upload to Pinata
    const uploadResponse = await axios.post(
      'https://api.pinata.cloud/pinning/pinFileToIPFS',
      formData,
      {
        maxBodyLength: Infinity,
        headers: {
          ...formData.getHeaders(),
          pinata_api_key: PINATA_API_KEY,
          pinata_secret_api_key: PINATA_SECRET_KEY,
        },
      }
    );

    const ipfsHash = uploadResponse.data.IpfsHash;
    const ipfsUrl = `https://gateway.pinata.cloud/ipfs/${ipfsHash}`;

    return { ipfsHash, ipfsUrl };
  } catch (error) {
    console.error('Error uploading to Pinata:', error);
    throw new Error(`Failed to upload to IPFS: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

/**
 * Upload a buffer directly to Pinata
 * @param buffer - File buffer
 * @param fileName - Name for the file
 * @returns IPFS hash and gateway URL
 */
export async function uploadBufferToPinata(
  buffer: Buffer,
  fileName: string = 'model.glb'
): Promise<{ ipfsHash: string; ipfsUrl: string }> {
  try {
    if (!PINATA_API_KEY || !PINATA_SECRET_KEY) {
      throw new Error('Pinata API keys are not configured');
    }

    // Create form data for Pinata
    const formData = new FormData();
    formData.append('file', buffer, {
      filename: fileName,
      contentType: 'model/gltf-binary',
    });

    const metadata = JSON.stringify({
      name: fileName,
    });
    formData.append('pinataMetadata', metadata);

    const pinataOptions = JSON.stringify({
      cidVersion: 1,
    });
    formData.append('pinataOptions', pinataOptions);

    const uploadResponse = await axios.post(
      'https://api.pinata.cloud/pinning/pinFileToIPFS',
      formData,
      {
        maxBodyLength: Infinity,
        headers: {
          ...formData.getHeaders(),
          pinata_api_key: PINATA_API_KEY,
          pinata_secret_api_key: PINATA_SECRET_KEY,
        },
      }
    );

    const ipfsHash = uploadResponse.data.IpfsHash;
    const ipfsUrl = `https://gateway.pinata.cloud/ipfs/${ipfsHash}`;

    return { ipfsHash, ipfsUrl };
  } catch (error) {
    console.error('Error uploading buffer to Pinata:', error);
    throw new Error(`Failed to upload to IPFS: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

