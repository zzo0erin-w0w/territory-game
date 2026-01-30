/**
 * GitHub API Wrapper
 * Handles file operations via GitHub Contents API
 */

class GitHubAPI {
  constructor(token, owner, repo) {
    this.token = token;
    this.owner = owner;
    this.repo = repo;
    this.baseURL = 'https://api.github.com';
  }

  /**
   * Get file content and metadata
   * @param {string} path - File path in repository
   * @returns {Promise<Object>} File data including content and SHA
   */
  async getFile(path) {
    try {
      const response = await fetch(
        `${this.baseURL}/repos/${this.owner}/${this.repo}/contents/${path}`,
        {
          method: 'GET',
          headers: {
            'Authorization': `token ${this.token}`,
            'Accept': 'application/vnd.github.v3+json'
          }
        }
      );

      if (!response.ok) {
        if (response.status === 404) {
          return null; // File doesn't exist
        }
        throw new Error(`GitHub API error: ${response.status}`);
      }

      const data = await response.json();

      // Decode base64 content
      if (data.content) {
        data.decodedContent = atob(data.content.replace(/\n/g, ''));
      }

      return data;
    } catch (error) {
      console.error('Error getting file:', error);
      throw error;
    }
  }

  /**
   * Upload new file or update existing file
   * @param {string} path - File path in repository
   * @param {string} content - File content (base64 encoded)
   * @param {string} message - Commit message
   * @param {string} sha - SHA of existing file (for updates)
   * @returns {Promise<Object>} Response from GitHub API
   */
  async uploadFile(path, content, message, sha = null) {
    try {
      const body = {
        message,
        content, // Should be base64 encoded
        branch: 'main'
      };

      if (sha) {
        body.sha = sha; // Required for updating existing files
      }

      const response = await fetch(
        `${this.baseURL}/repos/${this.owner}/${this.repo}/contents/${path}`,
        {
          method: 'PUT',
          headers: {
            'Authorization': `token ${this.token}`,
            'Content-Type': 'application/json',
            'Accept': 'application/vnd.github.v3+json'
          },
          body: JSON.stringify(body)
        }
      );

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(`GitHub API error: ${response.status} - ${errorData.message}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Error uploading file:', error);
      throw error;
    }
  }

  /**
   * Delete file from repository
   * @param {string} path - File path in repository
   * @param {string} message - Commit message
   * @param {string} sha - SHA of file to delete (required)
   * @returns {Promise<Object>} Response from GitHub API
   */
  async deleteFile(path, message, sha) {
    try {
      if (!sha) {
        throw new Error('SHA is required to delete a file');
      }

      const response = await fetch(
        `${this.baseURL}/repos/${this.owner}/${this.repo}/contents/${path}`,
        {
          method: 'DELETE',
          headers: {
            'Authorization': `token ${this.token}`,
            'Content-Type': 'application/json',
            'Accept': 'application/vnd.github.v3+json'
          },
          body: JSON.stringify({
            message,
            sha,
            branch: 'main'
          })
        }
      );

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(`GitHub API error: ${response.status} - ${errorData.message}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Error deleting file:', error);
      throw error;
    }
  }

  /**
   * Verify that the token is valid
   * @returns {Promise<boolean>} True if token is valid
   */
  async verifyToken() {
    try {
      const response = await fetch(`${this.baseURL}/user`, {
        headers: {
          'Authorization': `token ${this.token}`,
          'Accept': 'application/vnd.github.v3+json'
        }
      });

      return response.ok;
    } catch (error) {
      console.error('Error verifying token:', error);
      return false;
    }
  }

  /**
   * Get authenticated user info
   * @returns {Promise<Object>} User data
   */
  async getUser() {
    try {
      const response = await fetch(`${this.baseURL}/user`, {
        headers: {
          'Authorization': `token ${this.token}`,
          'Accept': 'application/vnd.github.v3+json'
        }
      });

      if (!response.ok) {
        throw new Error(`GitHub API error: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Error getting user:', error);
      throw error;
    }
  }

  /**
   * Get repository information
   * @returns {Promise<Object>} Repository data
   */
  async getRepo() {
    try {
      const response = await fetch(
        `${this.baseURL}/repos/${this.owner}/${this.repo}`,
        {
          headers: {
            'Authorization': `token ${this.token}`,
            'Accept': 'application/vnd.github.v3+json'
          }
        }
      );

      if (!response.ok) {
        throw new Error(`GitHub API error: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Error getting repo:', error);
      throw error;
    }
  }
}

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
  module.exports = GitHubAPI;
}
