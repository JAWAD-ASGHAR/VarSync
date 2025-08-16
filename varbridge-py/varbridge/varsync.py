import json
import socket
import time
from typing import Any, List, Optional, Union


class VarSyncError(Exception):
    """Exception raised for VarSync-related errors."""
    pass


class VarSync:
    """
    Python wrapper for VarSync cross-language variable sharing.
    
    This class provides a simple interface to communicate with the VarSync Go core
    server for sharing variables between Python and Node.js processes.
    """
    
    def __init__(self, host: str = "localhost", port: int = 8080, timeout: int = 30):
        """
        Initialize VarSync connection.
        
        Args:
            host: Host address of the VarSync core server
            port: Port number of the VarSync core server
            timeout: Connection timeout in seconds
        """
        self.host = host
        self.port = port
        self.timeout = timeout
        self.socket = None
        self.connected = False
        
    def _connect(self) -> None:
        """Establish connection to the VarSync core server."""
        if self.connected and self.socket:
            return
            
        try:
            self.socket = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
            self.socket.settimeout(self.timeout)
            self.socket.connect((self.host, self.port))
            self.connected = True
        except socket.error as e:
            raise VarSyncError(f"Failed to connect to VarSync server at {self.host}:{self.port}: {e}")
    
    def _send_request(self, cmd: str, key: str = "", value: Any = None) -> dict:
        """
        Send a request to the VarSync server and return the response.
        
        Args:
            cmd: Command to execute (SET, GET, DELETE, LIST_KEYS)
            key: Variable key (optional for LIST_KEYS)
            value: Variable value (optional for SET)
            
        Returns:
            Response dictionary from the server
        """
        self._connect()
        
        request = {
            "cmd": cmd,
            "key": key,
            "value": value
        }
        
        try:
            # Send request
            request_json = json.dumps(request) + "\n"
            self.socket.send(request_json.encode('utf-8'))
            
            # Receive response
            response_data = self.socket.recv(4096).decode('utf-8')
            response = json.loads(response_data)
            
            if response.get("status") == "error":
                raise VarSyncError(response.get("error", "Unknown error"))
                
            return response
            
        except (socket.error, json.JSONDecodeError) as e:
            self.connected = False
            raise VarSyncError(f"Communication error: {e}")
    
    def set_var(self, key: str, value: Any) -> None:
        """
        Set a variable in the shared store.
        
        Args:
            key: Variable key
            value: Variable value (will be JSON serialized)
        """
        if not key:
            raise ValueError("Key cannot be empty")
            
        self._send_request("SET", key, value)
    
    def get_var(self, key: str) -> Any:
        """
        Get a variable from the shared store.
        
        Args:
            key: Variable key
            
        Returns:
            Variable value
            
        Raises:
            VarSyncError: If key is not found
        """
        if not key:
            raise ValueError("Key cannot be empty")
            
        response = self._send_request("GET", key)
        return response.get("data")
    
    def delete_var(self, key: str) -> bool:
        """
        Delete a variable from the shared store.
        
        Args:
            key: Variable key
            
        Returns:
            True if variable was deleted, False if it didn't exist
        """
        if not key:
            raise ValueError("Key cannot be empty")
            
        try:
            self._send_request("DELETE", key)
            return True
        except VarSyncError as e:
            if "key not found" in str(e):
                return False
            raise
    
    def list_vars(self) -> List[str]:
        """
        List all variable keys in the shared store.
        
        Returns:
            List of variable keys
        """
        response = self._send_request("LIST_KEYS")
        return response.get("data", [])
    
    def close(self) -> None:
        """Close the connection to the VarSync server."""
        if self.socket:
            self.socket.close()
            self.socket = None
            self.connected = False
    
    def __enter__(self):
        """Context manager entry."""
        return self
    
    def __exit__(self, exc_type, exc_val, exc_tb):
        """Context manager exit."""
        self.close()
