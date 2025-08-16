const { VarSync, VarSyncError } = require('../index');

// Simple test framework
function test(name, fn) {
    console.log(`\n🧪 Testing: ${name}`);
    try {
        fn();
        console.log(`✅ ${name} - PASSED`);
    } catch (error) {
        console.log(`❌ ${name} - FAILED: ${error.message}`);
    }
}

async function runTests() {
    console.log("🧪 Running VarSync Node.js Tests");
    console.log("=" * 40);
    
    const vs = new VarSync();
    
    try {
        // Test 1: Basic set and get
        test("Basic set and get", async () => {
            await vs.setVar("test_key", "test_value");
            const value = await vs.getVar("test_key");
            if (value !== "test_value") {
                throw new Error(`Expected "test_value", got "${value}"`);
            }
        });
        
        // Test 2: Different data types
        test("Different data types", async () => {
            await vs.setVar("string", "hello");
            await vs.setVar("number", 42);
            await vs.setVar("boolean", true);
            await vs.setVar("object", {a: 1, b: 2});
            await vs.setVar("array", [1, 2, 3]);
            
            const stringVal = await vs.getVar("string");
            const numberVal = await vs.getVar("number");
            const booleanVal = await vs.getVar("boolean");
            const objectVal = await vs.getVar("object");
            const arrayVal = await vs.getVar("array");
            
            if (stringVal !== "hello") throw new Error("String test failed");
            if (numberVal !== 42) throw new Error("Number test failed");
            if (booleanVal !== true) throw new Error("Boolean test failed");
            if (objectVal.a !== 1 || objectVal.b !== 2) throw new Error("Object test failed");
            if (arrayVal[0] !== 1 || arrayVal[1] !== 2 || arrayVal[2] !== 3) throw new Error("Array test failed");
        });
        
        // Test 3: List variables
        test("List variables", async () => {
            const keys = await vs.listVars();
            const expectedKeys = ["test_key", "string", "number", "boolean", "object", "array"];
            
            for (const expectedKey of expectedKeys) {
                if (!keys.includes(expectedKey)) {
                    throw new Error(`Expected key "${expectedKey}" not found in ${keys}`);
                }
            }
        });
        
        // Test 4: Delete variable
        test("Delete variable", async () => {
            const deleted = await vs.deleteVar("test_key");
            if (!deleted) throw new Error("Delete should return true for existing key");
            
            // Try to get deleted key
            try {
                await vs.getVar("test_key");
                throw new Error("Should have thrown error for deleted key");
            } catch (error) {
                if (!(error instanceof VarSyncError)) {
                    throw new Error("Should throw VarSyncError for deleted key");
                }
            }
        });
        
        // Test 5: Delete non-existent key
        test("Delete non-existent key", async () => {
            const deleted = await vs.deleteVar("nonexistent");
            if (deleted) throw new Error("Delete should return false for non-existent key");
        });
        
        // Test 6: Get non-existent key
        test("Get non-existent key", async () => {
            try {
                await vs.getVar("nonexistent");
                throw new Error("Should have thrown error for non-existent key");
            } catch (error) {
                if (!(error instanceof VarSyncError)) {
                    throw new Error("Should throw VarSyncError for non-existent key");
                }
            }
        });
        
        // Test 7: Empty key validation
        test("Empty key validation", async () => {
            try {
                await vs.setVar("", "value");
                throw new Error("Should have thrown error for empty key");
            } catch (error) {
                if (error.message !== "Key cannot be empty") {
                    throw new Error("Should throw error for empty key");
                }
            }
        });
        
        console.log("\n🎉 All tests completed!");
        
    } catch (error) {
        console.error("❌ Test suite error:", error.message);
    } finally {
        vs.close();
    }
}

// Only run tests if this file is executed directly
if (require.main === module) {
    runTests();
}

module.exports = { runTests };
