const net = require('net');

class VarSyncError extends Error {
    constructor(message) {
        super(message);
        this.name = 'VarSyncError';
    }
}

class VarSync {
    /**
     * Node.js wrapper for VarSync cross-language variable sharing.
     * 
     * This class provides a simple interface to communicate with the VarSync Go core
     * server for sharing variables between Python and Node.js processes.
     */
    
    constructor(host = 'localhost', port = 8080, timeout = 30000) {
        /**
         * Initialize VarSync connection.
         * 
         * @param {string} host - Host address of the VarSync core server
         * @param {number} port - Port number of the VarSync core server
         * @param {number} timeout - Connection timeout in milliseconds
         */
        this.host = host;
        this.port = port;
        this.timeout = timeout;
        this.socket = null;
        this.connected = false;
        this.pendingRequests = new Map();
        this.requestId = 0;
    }
    
    _connect() {
        return new Promise((resolve, reject) => {
            if (this.connected && this.socket) {
                resolve();
                return;
            }
            
            this.socket = new net.Socket();
            this.socket.setTimeout(this.timeout);
            this.socket.setMaxListeners(20); // Increase max listeners to avoid warnings
            
            this.socket.on('connect', () => {
                this.connected = true;
                resolve();
            });
            
            this.socket.on('error', (err) => {
                this.connected = false;
                reject(new VarSyncError(`Failed to connect to VarSync server at ${this.host}:${this.port}: ${err.message}`));
            });
            
            this.socket.on('timeout', () => {
                this.connected = false;
                reject(new VarSyncError('Connection timeout'));
            });
            
            // Remove the global data handler - we'll use per-request handlers
            
            this.socket.connect(this.port, this.host);
        });
    }
    
    _handleResponse(data) {
        try {
            const response = JSON.parse(data.toString());
            
            if (response.status === 'error') {
                throw new VarSyncError(response.error || 'Unknown error');
            }
            
            return response;
        } catch (err) {
            if (err instanceof VarSyncError) {
                throw err;
            }
            throw new VarSyncError(`Invalid response format: ${err.message}`);
        }
    }
    
    async _sendRequest(cmd, key = '', value = null) {
        /**
         * Send a request to the VarSync server and return the response.
         * 
         * @param {string} cmd - Command to execute (SET, GET, DELETE, LIST_KEYS)
         * @param {string} key - Variable key (optional for LIST_KEYS)
         * @param {any} value - Variable value (optional for SET)
         * @returns {Promise<object>} Response object from the server
         */
        await this._connect();
        
        const request = {
            cmd: cmd,
            key: key,
            value: value
        };
        
        return new Promise((resolve, reject) => {
            try {
                const requestJson = JSON.stringify(request) + '\n';
                this.socket.write(requestJson, 'utf8');
                
                // Set up one-time response handler
                const responseHandler = (data) => {
                    try {
                        const response = this._handleResponse(data);
                        resolve(response);
                    } catch (err) {
                        reject(err);
                    }
                };
                
                this.socket.once('data', responseHandler);
                
                // Handle socket errors during request
                const errorHandler = (err) => {
                    this.connected = false;
                    reject(new VarSyncError(`Communication error: ${err.message}`));
                };
                
                this.socket.once('error', errorHandler);
                
            } catch (err) {
                this.connected = false;
                reject(new VarSyncError(`Communication error: ${err.message}`));
            }
        });
    }
    
    async setVar(key, value) {
        /**
         * Set a variable in the shared store.
         * 
         * @param {string} key - Variable key
         * @param {any} value - Variable value (will be JSON serialized)
         */
        if (!key) {
            throw new Error('Key cannot be empty');
        }
        
        await this._sendRequest('SET', key, value);
    }
    
    async getVar(key) {
        /**
         * Get a variable from the shared store.
         * 
         * @param {string} key - Variable key
         * @returns {Promise<any>} Variable value
         * @throws {VarSyncError} If key is not found
         */
        if (!key) {
            throw new Error('Key cannot be empty');
        }
        
        const response = await this._sendRequest('GET', key);
        return response.data;
    }
    
    async deleteVar(key) {
        /**
         * Delete a variable from the shared store.
         * 
         * @param {string} key - Variable key
         * @returns {Promise<boolean>} True if variable was deleted, false if it didn't exist
         */
        if (!key) {
            throw new Error('Key cannot be empty');
        }
        
        try {
            await this._sendRequest('DELETE', key);
            return true;
        } catch (err) {
            if (err.message.includes('key not found')) {
                return false;
            }
            throw err;
        }
    }
    
    async listVars() {
        /**
         * List all variable keys in the shared store.
         * 
         * @returns {Promise<string[]>} List of variable keys
         */
        const response = await this._sendRequest('LIST_KEYS');
        return response.data || [];
    }
    
    close() {
        /**
         * Close the connection to the VarSync server.
         */
        if (this.socket) {
            this.socket.destroy();
            this.socket = null;
            this.connected = false;
        }
    }
}

module.exports = { VarSync, VarSyncError };
