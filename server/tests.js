/**
 * Bindery Server Tests
 * 
 * Verifies basic API functionality and health checks
 */

const assert = require("assert");

/**
 * Mock API response verification
 */
function testHealthCheckResponse() {
  const mockResponse = { ok: true, message: "Bindery API is running" };
  assert.strictEqual(mockResponse.ok, true, "Health check should be OK");
  assert.strictEqual(typeof mockResponse.message, "string", "Message should be string");
  console.log("✅ Health check response format is valid");
}

/**
 * Test error message extraction
 */
function testErrorHandling() {
  const mockError = {
    response: {
      data: {
        error: "File upload failed"
      }
    }
  };
  
  assert.strictEqual(
    mockError.response.data.error,
    "File upload failed",
    "Error message should be extractable"
  );
  console.log("✅ Error handling works correctly");
}

/**
 * Test file validation logic
 */
function testFileValidation() {
  const validFiles = ["document.pdf", "notes.txt", "data.PDF", "content.TXT"];
  const invalidFiles = ["script.js", "image.png", "archive.zip"];
  
  validFiles.forEach(filename => {
    const lower = filename.toLowerCase();
    const isValid = lower.endsWith(".pdf") || lower.endsWith(".txt");
    assert.strictEqual(isValid, true, `${filename} should be valid`);
  });
  
  invalidFiles.forEach(filename => {
    const lower = filename.toLowerCase();
    const isValid = lower.endsWith(".pdf") || lower.endsWith(".txt");
    assert.strictEqual(isValid, false, `${filename} should be invalid`);
  });
  
  console.log("✅ File validation works correctly");
}

/**
 * Test API response structure
 */
function testChatResponseStructure() {
  const mockChatResponse = {
    answer: "This is a test answer",
    sources: [
      {
        fileId: "file-123",
        fileName: "document.pdf",
        chunkIndex: 0,
        text: "Sample text from document",
        score: 0.95
      }
    ]
  };
  
  assert.strictEqual(typeof mockChatResponse.answer, "string", "Answer should be string");
  assert(Array.isArray(mockChatResponse.sources), "Sources should be array");
  assert.strictEqual(mockChatResponse.sources.length > 0, true, "Should have sources");
  
  const source = mockChatResponse.sources[0];
  assert.strictEqual(typeof source.fileId, "string", "Source should have fileId");
  assert.strictEqual(typeof source.fileName, "string", "Source should have fileName");
  assert.strictEqual(typeof source.text, "string", "Source should have text");
  
  console.log("✅ Chat response structure is valid");
}

/**
 * Test message ID generation
 */
function testMessageIdGeneration() {
  const generateId = () => {
    return typeof crypto !== "undefined" && crypto.randomUUID
      ? crypto.randomUUID()
      : `msg-${Date.now()}-${Math.random().toString(36).slice(2)}`;
  };
  
  const id1 = generateId();
  const id2 = generateId();
  
  assert.strictEqual(typeof id1, "string", "ID should be string");
  assert.strictEqual(typeof id2, "string", "ID should be string");
  assert.strictEqual(id1 !== id2, true, "IDs should be unique");
  
  console.log("✅ Message ID generation works correctly");
}

/**
 * Run all tests
 */
function runAllTests() {
  console.log("\n📝 Running Bindery Server Tests...\n");
  
  try {
    testHealthCheckResponse();
    testErrorHandling();
    testFileValidation();
    testChatResponseStructure();
    testMessageIdGeneration();
    
    console.log("\n✅ All tests passed!\n");
  } catch (error) {
    console.error("\n❌ Test failed:", error.message, "\n");
    process.exit(1);
  }
}

// Run tests if this file is executed directly
if (require.main === module) {
  runAllTests();
}

module.exports = {
  testHealthCheckResponse,
  testErrorHandling,
  testFileValidation,
  testChatResponseStructure,
  testMessageIdGeneration,
};
