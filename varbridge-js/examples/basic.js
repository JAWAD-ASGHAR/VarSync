const { VarSync } = require('../index');

async function main() {
    console.log("🟢 Basic Node.js VarSync Example");
    
    const vs = new VarSync();
    
    try {
        // Set variables
        console.log("\n📝 Setting variables...");
        await vs.setVar("greeting", "Hello, World!");
        await vs.setVar("count", 42);
        await vs.setVar("isActive", true);
        await vs.setVar("data", {name: "John", age: 30});
        
        console.log("✅ Variables set successfully!");
        
        // Get variables
        console.log("\n📖 Reading variables...");
        const greeting = await vs.getVar("greeting");
        const count = await vs.getVar("count");
        const isActive = await vs.getVar("isActive");
        const data = await vs.getVar("data");
        
        console.log(`greeting: ${greeting}`);
        console.log(`count: ${count}`);
        console.log(`isActive: ${isActive}`);
        console.log(`data:`, data);
        
        // List all variables
        console.log("\n📋 All variables:");
        const keys = await vs.listVars();
        console.log(keys);
        
        // Delete a variable
        console.log("\n🗑️  Deleting 'greeting'...");
        const deleted = await vs.deleteVar("greeting");
        console.log(`Deleted: ${deleted}`);
        
        // Try to get deleted variable
        try {
            await vs.getVar("greeting");
        } catch (error) {
            console.log(`Expected error for deleted key: ${error.message}`);
        }
        
        console.log("\n✅ Basic example completed!");
        
    } catch (error) {
        console.error("❌ Error:", error.message);
    } finally {
        vs.close();
    }
}

main();
