# varbridge-py

Python wrapper for VarSync cross-language variable sharing system.

## Installation

```bash
pip install -e .
```

## Usage

```python
from varbridge import VarSync

# Connect to the VarSync core server
vs = VarSync()

# Set variables
vs.set_var("user_count", 42)
vs.set_var("status", "active")
vs.set_var("data", {"name": "John", "age": 30})

# Get variables
count = vs.get_var("user_count")  # 42
status = vs.get_var("status")     # "active"
data = vs.get_var("data")         # {"name": "John", "age": 30}

# List all keys
keys = vs.list_vars()  # ["user_count", "status", "data"]

# Delete a variable
vs.delete_var("status")

# Close connection
vs.close()
```

## Context Manager Usage

```python
from varbridge import VarSync

with VarSync() as vs:
    vs.set_var("temp_data", "some value")
    value = vs.get_var("temp_data")
    print(value)  # "some value"
# Connection automatically closed
```

## Error Handling

```python
from varbridge import VarSync, VarSyncError

vs = VarSync()

try:
    value = vs.get_var("nonexistent_key")
except VarSyncError as e:
    print(f"Error: {e}")  # "Error: key not found"
```

## Configuration

You can customize the connection settings:

```python
# Connect to a different host/port
vs = VarSync(host="192.168.1.100", port=9090, timeout=60)
```

## API Reference

### VarSync(host="localhost", port=8080, timeout=30)

Create a new VarSync connection.

- `host`: Host address of the VarSync core server
- `port`: Port number of the VarSync core server  
- `timeout`: Connection timeout in seconds

### set_var(key, value)

Set a variable in the shared store.

- `key`: Variable key (string)
- `value`: Variable value (any JSON-serializable type)

### get_var(key)

Get a variable from the shared store.

- `key`: Variable key (string)
- Returns: Variable value
- Raises: `VarSyncError` if key is not found

### delete_var(key)

Delete a variable from the shared store.

- `key`: Variable key (string)
- Returns: `True` if deleted, `False` if not found

### list_vars()

List all variable keys in the shared store.

- Returns: List of variable keys

### close()

Close the connection to the VarSync server.

## License

MIT License
