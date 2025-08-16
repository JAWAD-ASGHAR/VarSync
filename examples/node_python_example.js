#!/usr/bin/env node
/**
 * Node.js example for VarSync - demonstrates setting variables that can be read by Python
 */

const path = require('path');
const { VarSync } = require('../varbridge-js');

async function main() {
    console.log("🟢 Node.js VarSync Example");
    console.log("Setting variables that can be read by Python...");
    
    // Connect to VarSync
    const vs = new VarSync();
    
    try {
        // Set some variables
        console.log("\n📝 Setting variables...");
        await vs.setVar("node_message", "Hello from Node.js!");
        await vs.setVar("node_number", 123);
        await vs.setVar("node_array", [1, 2, 3, "node"]);
        await vs.setVar("node_object", {language: "JavaScript", runtime: "Node.js"});
        await vs.setVar("node_timestamp", Date.now());
        
        console.log("✅ Variables set successfully!");
        
        // List all variables
        console.log("\n📋 Current variables:");
        const keys = await vs.listVars();
        for (const key of keys) {
            const value = await vs.getVar(key);
            console.log(`  ${key}:`, value);
        }
        
        // Keep the connection alive for Python to read
        console.log("\n⏳ Keeping connection alive for 30 seconds...");
        console.log("Run the Python example in another terminal to read these variables!");
        
        for (let i = 0; i < 30; i++) {
            await new Promise(resolve => setTimeout(resolve, 1000));
            if (i % 5 === 0) {
                console.log(`  ${30-i} seconds remaining...`);
            }
        }
        
        console.log("\n✅ Example completed!");
        
    } catch (error) {
        console.error("❌ Error:", error.message);
    } finally {
        vs.close();
    }
}

main();
