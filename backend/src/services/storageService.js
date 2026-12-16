import mongoose from 'mongoose';
import { Readable } from 'stream';

let gfsBucket;

function getBucket() {
  if (!gfsBucket && mongoose.connection.readyState === 1 && mongoose.connection.db) {
    gfsBucket = new mongoose.mongo.GridFSBucket(mongoose.connection.db, {
      bucketName: 'uploads'
    });
  }
  return gfsBucket;
}

mongoose.connection.once('open', () => {
  getBucket();
  console.log('GridFS initialized');
});

/**
 * Storage Service Abstraction
 * This can easily be swapped with an S3 implementation in the future.
 */
export const StorageService = {
  uploadFile: async (file) => {
    return new Promise((resolve, reject) => {
      const bucket = getBucket();
      if (!bucket) {
        return reject(new Error('GridFS is not initialized yet.'));
      }
      
      // Ensure unique filename
      const filename = `${Date.now()}-${Math.round(Math.random() * 1E9)}-${file.originalname.replace(/[^a-zA-Z0-9.]/g, '')}`;
      
      const uploadStream = bucket.openUploadStream(filename, {
        contentType: file.mimetype
      });
      
      const readableStream = new Readable();
      readableStream.push(file.buffer);
      readableStream.push(null);
      
      readableStream.pipe(uploadStream)
        .on('error', (err) => reject(err))
        .on('finish', () => resolve({
          id: uploadStream.id.toString(),
          filename: filename,
          url: `/api/v2/images/${uploadStream.id.toString()}` // Frontend resolves relative path via API_ORIGIN
        }));
    });
  },
  
  getFileStream: (id) => {
    const bucket = getBucket();
    if (!bucket) {
      throw new Error('GridFS is not initialized yet.');
    }
    const objectId = new mongoose.Types.ObjectId(id);
    return bucket.openDownloadStream(objectId);
  },

  getFileInfo: async (id) => {
    const bucket = getBucket();
    if (!bucket) {
      throw new Error('GridFS is not initialized yet.');
    }
    const objectId = new mongoose.Types.ObjectId(id);
    const files = await bucket.find({ _id: objectId }).toArray();
    if (!files || files.length === 0) return null;
    return files[0];
  }
};
