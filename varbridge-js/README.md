# varbridge-js

Node.js wrapper for VarSync cross-language variable sharing system.

## Installation

```bash
npm install
```

## Usage

```javascript
const { VarSync } = require('varbridge-js');

// Connect to the VarSync core server
const vs = new VarSync();

// Set variables
await vs.setVar("user_count", 42);
await vs.setVar("status", "active");
await vs.setVar("data", {name: "John", age: 30});

// Get variables
const count = await vs.getVar("user_count");  // 42
const status = await vs.getVar("status");     // "active"
const data = await vs.getVar("data");         // {name: "John", age: 30}

// List all keys
const keys = await vs.listVars();  // ["user_count", "status", "data"]

// Delete a variable
await vs.deleteVar("status");

// Close connection
vs.close();
```

## Error Handling

```javascript
const { VarSync, VarSyncError } = require('varbridge-js');

const vs = new VarSync();

try {
    const value = await vs.getVar("nonexistent_key");
} catch (error) {
    if (error instanceof VarSyncError) {
        console.log(`VarSync error: ${error.message}`);
    } else {
        console.log(`Unexpected error: ${error.message}`);
    }
}
```

## Configuration

You can customize the connection settings:

```javascript
// Connect to a different host/port with custom timeout
const vs = new VarSync("192.168.1.100", 9090, 60000); // host, port, timeout_ms
```

## API Reference

### new VarSync(host="localhost", port=8080, timeout=30000)

Create a new VarSync connection.

- `host`: Host address of the VarSync core server
- `port`: Port number of the VarSync core server  
- `timeout`: Connection timeout in milliseconds

### async setVar(key, value)

Set a variable in the shared store.

- `key`: Variable key (string)
- `value`: Variable value (any JSON-serializable type)

### async getVar(key)

Get a variable from the shared store.

- `key`: Variable key (string)
- Returns: Promise resolving to variable value
- Throws: `VarSyncError` if key is not found

### async deleteVar(key)

Delete a variable from the shared store.

- `key`: Variable key (string)
- Returns: Promise resolving to `true` if deleted, `false` if not found

### async listVars()

List all variable keys in the shared store.

- Returns: Promise resolving to array of variable keys

### close()

Close the connection to the VarSync server.

## Examples

See the `examples/` directory for complete working examples:

- `examples/basic.js` - Basic usage example
- `examples/error-handling.js` - Error handling example
- `examples/cross-language.js` - Cross-language demonstration

## Testing

```bash
npm test
```

## License

MIT License
