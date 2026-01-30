/**
 * Media Manager
 * Handles media upload, delete, and configuration management
 */

class MediaManager {
  constructor(githubAPI) {
    this.githubAPI = githubAPI;
    this.configPath = 'config/media-config.json';
    this.mediaBasePath = 'assets/media/backgrounds';
    this.maxMediaCount = 5;
    this.config = null;
  }

  /**
   * Load media configuration from GitHub
   * @returns {Promise<Object>} Media configuration
   */
  async loadConfig() {
    try {
      const fileData = await this.githubAPI.getFile(this.configPath);

      if (!fileData) {
        // Config doesn't exist, create default
        this.config = this.createDefaultConfig();
        await this.saveConfig('Initialize media config');
        return this.config;
      }

      this.config = JSON.parse(fileData.decodedContent);
      return this.config;
    } catch (error) {
      console.error('Error loading config:', error);
      throw error;
    }
  }

  /**
   * Create default configuration
   * @returns {Object} Default config object
   */
  createDefaultConfig() {
    return {
      version: '1.0',
      lastUpdated: new Date().toISOString(),
      backgrounds: [],
      maxMedia: this.maxMediaCount,
      settings: {
        autoRotate: true,
        rotationInterval: 30000
      }
    };
  }

  /**
   * Save media configuration to GitHub
   * @param {string} commitMessage - Git commit message
   * @returns {Promise<Object>} Response from GitHub API
   */
  async saveConfig(commitMessage = 'Update media config') {
    try {
      // Update timestamp
      this.config.lastUpdated = new Date().toISOString();

      // Get current file SHA
      const fileData = await this.githubAPI.getFile(this.configPath);
      const sha = fileData ? fileData.sha : null;

      // Convert config to base64
      const content = btoa(JSON.stringify(this.config, null, 2));

      // Upload to GitHub
      return await this.githubAPI.uploadFile(
        this.configPath,
        content,
        commitMessage,
        sha
      );
    } catch (error) {
      console.error('Error saving config:', error);
      throw error;
    }
  }

  /**
   * Compress image file
   * @param {File} file - Image file to compress
   * @param {number} maxWidth - Maximum width (default: 1920)
   * @param {number} maxHeight - Maximum height (default: 1080)
   * @param {number} quality - JPEG quality 0-1 (default: 0.85)
   * @returns {Promise<Blob>} Compressed image blob
   */
  async compressImage(file, maxWidth = 1920, maxHeight = 1080, quality = 0.85) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();

      reader.onerror = () => reject(new Error('Failed to read file'));

      reader.onload = (e) => {
        const img = new Image();

        img.onerror = () => reject(new Error('Failed to load image'));

        img.onload = () => {
          const canvas = document.createElement('canvas');
          const ctx = canvas.getContext('2d');

          let width = img.width;
          let height = img.height;

          // Calculate new dimensions
          if (width > maxWidth || height > maxHeight) {
            const ratio = Math.min(maxWidth / width, maxHeight / height);
            width *= ratio;
            height *= ratio;
          }

          canvas.width = width;
          canvas.height = height;

          // Draw image
          ctx.drawImage(img, 0, 0, width, height);

          // Convert to blob
          canvas.toBlob(
            (blob) => {
              if (blob) {
                resolve(blob);
              } else {
                reject(new Error('Failed to create blob'));
              }
            },
            'image/jpeg',
            quality
          );
        };

        img.src = e.target.result;
      };

      reader.readAsDataURL(file);
    });
  }

  /**
   * Convert file to base64
   * @param {File|Blob} file - File to convert
   * @returns {Promise<string>} Base64 encoded string
   */
  async fileToBase64(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();

      reader.onerror = () => reject(new Error('Failed to read file'));

      reader.onload = () => {
        // Remove data URL prefix (data:image/jpeg;base64,)
        const base64 = reader.result.split(',')[1];
        resolve(base64);
      };

      reader.readAsDataURL(file);
    });
  }

  /**
   * Upload media file
   * @param {File} file - File to upload
   * @param {Function} progressCallback - Progress callback (0-100)
   * @returns {Promise<Object>} Uploaded media info
   */
  async uploadMedia(file, progressCallback = null) {
    try {
      // Check media count
      if (!this.config) {
        await this.loadConfig();
      }

      if (this.config.backgrounds.length >= this.maxMediaCount) {
        throw new Error(`Maximum ${this.maxMediaCount} media files allowed`);
      }

      // Validate file type
      const isImage = file.type.startsWith('image/');
      const isVideo = file.type.startsWith('video/');

      if (!isImage && !isVideo) {
        throw new Error('Only image and video files are allowed');
      }

      if (progressCallback) progressCallback(10);

      // Compress if image
      let fileToUpload = file;
      if (isImage) {
        fileToUpload = await this.compressImage(file);
      }

      if (progressCallback) progressCallback(30);

      // Check file size (GitHub limit: 100MB, practical limit: 25MB)
      const maxSize = 25 * 1024 * 1024; // 25MB
      if (fileToUpload.size > maxSize) {
        throw new Error(`File size exceeds ${maxSize / 1024 / 1024}MB limit`);
      }

      // Generate unique filename
      const timestamp = Date.now();
      const extension = isImage ? 'jpg' : file.name.split('.').pop();
      const filename = `${timestamp}-${this.sanitizeFilename(file.name.split('.')[0])}.${extension}`;
      const path = `${this.mediaBasePath}/${filename}`;

      if (progressCallback) progressCallback(40);

      // Convert to base64
      const base64Content = await this.fileToBase64(fileToUpload);

      if (progressCallback) progressCallback(60);

      // Upload to GitHub
      const uploadResponse = await this.githubAPI.uploadFile(
        path,
        base64Content,
        `Add media: ${filename}`
      );

      if (progressCallback) progressCallback(80);

      // Create media entry
      const mediaEntry = {
        id: `bg-${timestamp}`,
        filename: filename,
        type: isImage ? 'image' : 'video',
        path: path,
        uploadedAt: new Date().toISOString(),
        order: this.config.backgrounds.length + 1,
        active: true,
        metadata: {
          originalName: file.name,
          size: fileToUpload.size,
          mimeType: file.type
        }
      };

      // Add to config
      this.config.backgrounds.push(mediaEntry);

      // Save config
      await this.saveConfig(`Add media to config: ${filename}`);

      if (progressCallback) progressCallback(100);

      return mediaEntry;
    } catch (error) {
      console.error('Error uploading media:', error);
      throw error;
    }
  }

  /**
   * Delete media file
   * @param {string} mediaId - ID of media to delete
   * @returns {Promise<void>}
   */
  async deleteMedia(mediaId) {
    try {
      if (!this.config) {
        await this.loadConfig();
      }

      // Find media entry
      const mediaIndex = this.config.backgrounds.findIndex(bg => bg.id === mediaId);

      if (mediaIndex === -1) {
        throw new Error('Media not found');
      }

      const media = this.config.backgrounds[mediaIndex];

      // Get file SHA
      const fileData = await this.githubAPI.getFile(media.path);

      if (!fileData) {
        throw new Error('Media file not found in repository');
      }

      // Delete file from GitHub
      await this.githubAPI.deleteFile(
        media.path,
        `Delete media: ${media.filename}`,
        fileData.sha
      );

      // Remove from config
      this.config.backgrounds.splice(mediaIndex, 1);

      // Reorder remaining items
      this.config.backgrounds.forEach((bg, index) => {
        bg.order = index + 1;
      });

      // Save config
      await this.saveConfig(`Remove media from config: ${media.filename}`);

      return media;
    } catch (error) {
      console.error('Error deleting media:', error);
      throw error;
    }
  }

  /**
   * Reorder media
   * @param {string} mediaId - ID of media to move
   * @param {number} newOrder - New order position (1-based)
   * @returns {Promise<void>}
   */
  async reorderMedia(mediaId, newOrder) {
    try {
      if (!this.config) {
        await this.loadConfig();
      }

      const mediaIndex = this.config.backgrounds.findIndex(bg => bg.id === mediaId);

      if (mediaIndex === -1) {
        throw new Error('Media not found');
      }

      // Validate new order
      if (newOrder < 1 || newOrder > this.config.backgrounds.length) {
        throw new Error('Invalid order position');
      }

      // Remove from current position
      const [media] = this.config.backgrounds.splice(mediaIndex, 1);

      // Insert at new position (convert to 0-based index)
      this.config.backgrounds.splice(newOrder - 1, 0, media);

      // Update order values
      this.config.backgrounds.forEach((bg, index) => {
        bg.order = index + 1;
      });

      // Save config
      await this.saveConfig('Reorder media');

      return this.config.backgrounds;
    } catch (error) {
      console.error('Error reordering media:', error);
      throw error;
    }
  }

  /**
   * Get all active media URLs
   * @returns {Array<string>} Array of media paths
   */
  getActiveMediaPaths() {
    if (!this.config) {
      return [];
    }

    return this.config.backgrounds
      .filter(bg => bg.active)
      .sort((a, b) => a.order - b.order)
      .map(bg => bg.path);
  }

  /**
   * Sanitize filename
   * @param {string} filename - Original filename
   * @returns {string} Sanitized filename
   */
  sanitizeFilename(filename) {
    return filename
      .replace(/[^a-z0-9-_]/gi, '-')
      .replace(/-+/g, '-')
      .toLowerCase();
  }
}

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
  module.exports = MediaManager;
}
