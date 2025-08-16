const { VarSync, VarSyncError } = require('../index');

async function main() {
    console.log("🟢 Error Handling Example");
    
    const vs = new VarSync();
    
    try {
        // Test getting non-existent key
        console.log("\n🔍 Testing non-existent key...");
        try {
            await vs.getVar("nonexistent");
        } catch (error) {
            if (error instanceof VarSyncError) {
                console.log(`✅ Caught VarSyncError: ${error.message}`);
            } else {
                console.log(`❌ Unexpected error type: ${error.constructor.name}`);
            }
        }
        
        // Test deleting non-existent key
        console.log("\n🗑️  Testing delete non-existent key...");
        const deleted = await vs.deleteVar("nonexistent");
        console.log(`✅ Delete returned: ${deleted} (expected false)`);
        
        // Test empty key
        console.log("\n🔑 Testing empty key...");
        try {
            await vs.setVar("", "value");
        } catch (error) {
            console.log(`✅ Caught error for empty key: ${error.message}`);
        }
        
        // Test invalid connection
        console.log("\n🔌 Testing invalid connection...");
        const badVs = new VarSync("invalid-host", 9999, 1000);
        try {
            await badVs.setVar("test", "value");
        } catch (error) {
            if (error instanceof VarSyncError) {
                console.log(`✅ Caught VarSyncError for invalid connection: ${error.message}`);
            } else {
                console.log(`❌ Unexpected error type: ${error.constructor.name}`);
            }
        } finally {
            badVs.close();
        }
        
        console.log("\n✅ Error handling example completed!");
        
    } catch (error) {
        console.error("❌ Unexpected error:", error.message);
    } finally {
        vs.close();
    }
}

main();
