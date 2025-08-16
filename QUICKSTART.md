# VarSync Quick Start Guide

Get VarSync up and running in 5 minutes! 🚀

## Prerequisites

- **Go** (1.16+) - for the core server
- **Python 3.7+** - for the Python wrapper
- **Node.js 12+** - for the Node.js wrapper

## 1. Build Everything

```bash
./build.sh
```

This will:
- Build the Go core server
- Check for Python and Node.js availability
- Provide next steps

## 2. Start the Core Server

```bash
./core/varsync
```

You should see:
```
VarSync core server started on :8080
Waiting for connections...
```

## 3. Install Wrappers

### Python Wrapper
```bash
cd varbridge-py
pip install -e .
```

### Node.js Wrapper
```bash
cd varbridge-js
npm install
```

## 4. Test It Works

### Python Test
```bash
python3 examples/python_node_example.py
```

### Node.js Test
```bash
node varbridge-js/examples/basic.js
```

### Cross-Language Demo
```bash
python3 examples/cross_language_demo.py
```

## 5. Use in Your Code

### Python
```python
from varbridge import VarSync

vs = VarSync()
vs.set_var("my_var", "hello world")
value = vs.get_var("my_var")
print(value)  # "hello world"
```

### Node.js
```javascript
const { VarSync } = require('varbridge-js');

const vs = new VarSync();
await vs.setVar("my_var", "hello world");
const value = await vs.getVar("my_var");
console.log(value);  // "hello world"
```

## 🎉 You're Done!

Your Python and Node.js processes can now share variables in real-time!

## Troubleshooting

### "Connection refused" errors
- Make sure the Go core server is running: `./core/varsync`
- Check that port 8080 is not in use by another application

### Import errors in Python
- Make sure you installed the wrapper: `cd varbridge-py && pip install -e .`
- Check that you're using Python 3.7+

### Module not found in Node.js
- Make sure you installed dependencies: `cd varbridge-js && npm install`
- Check that you're using Node.js 12+

## Next Steps

- Read the full [README.md](README.md) for detailed documentation
- Check out the [examples/](examples/) directory for more usage patterns
- See [PROJECT_SUMMARY.md](PROJECT_SUMMARY.md) for technical details
