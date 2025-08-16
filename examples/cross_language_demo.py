#!/usr/bin/env python3
"""
Cross-language demonstration for VarSync
Shows Python and Node.js working together to share variables
"""

import time
import sys
import os
import subprocess
import threading

# Add the Python wrapper to the path
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..', 'varbridge-py'))

from varbridge import VarSync

def run_node_example():
    """Run the Node.js example in a separate process"""
    node_script = os.path.join(os.path.dirname(__file__), 'node_python_example.js')
    subprocess.run(['node', node_script], cwd=os.path.dirname(__file__))

def main():
    print("🔄 VarSync Cross-Language Demonstration")
    print("=" * 50)
    
    # Start Node.js example in background
    print("🚀 Starting Node.js example in background...")
    node_thread = threading.Thread(target=run_node_example)
    node_thread.daemon = True
    node_thread.start()
    
    # Give Node.js time to start
    time.sleep(2)
    
    # Connect to VarSync
    vs = VarSync()
    
    try:
        print("\n🐍 Python: Setting variables...")
        
        # Set variables from Python
        vs.set_var("python_counter", 0)
        vs.set_var("python_data", {"source": "Python", "type": "dict"})
        vs.set_var("shared_flag", "python_set")
        
        print("✅ Python variables set!")
        
        # Monitor for Node.js variables
        print("\n👀 Monitoring for Node.js variables...")
        last_keys = set()
        
        for i in range(20):  # Monitor for 20 seconds
            time.sleep(1)
            
            try:
                current_keys = set(vs.list_vars())
                
                # Check for new keys
                new_keys = current_keys - last_keys
                if new_keys:
                    print(f"\n🆕 New variables detected: {new_keys}")
                    for key in new_keys:
                        value = vs.get_var(key)
                        print(f"  📥 {key}: {value}")
                
                # Update Python counter
                vs.set_var("python_counter", i)
                
                # Check if Node.js has set the flag
                try:
                    flag = vs.get_var("shared_flag")
                    if flag == "node_set":
                        print(f"\n🎉 Node.js has updated the shared flag!")
                        vs.set_var("shared_flag", "both_set")
                except:
                    pass
                
                last_keys = current_keys
                
            except Exception as e:
                print(f"⚠️  Error reading variables: {e}")
        
        # Final state
        print("\n📊 Final variable state:")
        final_keys = vs.list_vars()
        for key in sorted(final_keys):
            value = vs.get_var(key)
            print(f"  {key}: {value}")
        
        print("\n✅ Cross-language demonstration completed!")
        
    except Exception as e:
        print(f"❌ Error: {e}")
    finally:
        vs.close()

if __name__ == "__main__":
    main()
