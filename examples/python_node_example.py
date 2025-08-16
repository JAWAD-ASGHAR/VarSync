#!/usr/bin/env python3
"""
Python example for VarSync - demonstrates setting variables that can be read by Node.js
"""

import time
import sys
import os

# Add the Python wrapper to the path
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..', 'varbridge-py'))

from varbridge import VarSync

def main():
    print("🐍 Python VarSync Example")
    print("Setting variables that can be read by Node.js...")
    
    # Connect to VarSync
    vs = VarSync()
    
    try:
        # Set some variables
        print("\n📝 Setting variables...")
        vs.set_var("python_message", "Hello from Python!")
        vs.set_var("python_number", 42)
        vs.set_var("python_list", [1, 2, 3, "python"])
        vs.set_var("python_dict", {"language": "Python", "version": "3.x"})
        vs.set_var("timestamp", time.time())
        
        print("✅ Variables set successfully!")
        
        # List all variables
        print("\n📋 Current variables:")
        keys = vs.list_vars()
        for key in keys:
            value = vs.get_var(key)
            print(f"  {key}: {value}")
        
        # Keep the connection alive for Node.js to read
        print("\n⏳ Keeping connection alive for 30 seconds...")
        print("Run the Node.js example in another terminal to read these variables!")
        
        for i in range(30):
            time.sleep(1)
            if i % 5 == 0:
                print(f"  {30-i} seconds remaining...")
        
        print("\n✅ Example completed!")
        
    except Exception as e:
        print(f"❌ Error: {e}")
    finally:
        vs.close()

if __name__ == "__main__":
    main()
