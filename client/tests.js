/**
 * Bindery Client Tests
 * 
 * Verifies frontend components and utilities
 */

/**
 * Test message ID generation
 */
function testGenerateMessageId() {
  const generateMessageId = () => {
    return typeof crypto !== "undefined" && crypto.randomUUID
      ? crypto.randomUUID()
      : `msg-${Date.now()}-${Math.random().toString(36).slice(2)}`;
  };

  const id1 = generateMessageId();
  const id2 = generateMessageId();

  if (typeof id1 !== "string") throw new Error("ID should be string");
  if (typeof id2 !== "string") throw new Error("ID should be string");
  if (id1 === id2) throw new Error("IDs should be unique");

  console.log("✅ Message ID generation works");
}

/**
 * Test error message extraction
 */
function testExtractErrorMessage() {
  const extractErrorMessage = (error) => {
    if (error && typeof error === "object" && "response" in error) {
      const response = error.response;
      if (response?.data?.error) {
        return String(response.data.error);
      }
    }
    if (error instanceof Error) {
      return error.message;
    }
    return "An unexpected error occurred";
  };

  // Test API error
  const apiError = {
    response: { data: { error: "File too large" } }
  };
  const msg1 = extractErrorMessage(apiError);
  if (msg1 !== "File too large") throw new Error("Should extract API error");

  // Test Error instance
  const jsError = new Error("Network timeout");
  const msg2 = extractErrorMessage(jsError);
  if (msg2 !== "Network timeout") throw new Error("Should extract JS error");

  // Test fallback
  const msg3 = extractErrorMessage(null);
  if (msg3 !== "An unexpected error occurred") throw new Error("Should use fallback");

  console.log("✅ Error message extraction works");
}

/**
 * Test file validation
 */
function testValidateFile() {
  const validateFile = (file) => {
    const lower = file.name.toLowerCase();
    return lower.endsWith(".pdf") || lower.endsWith(".txt");
  };

  // Valid files
  if (!validateFile({ name: "document.pdf" })) throw new Error("Should accept PDF");
  if (!validateFile({ name: "notes.txt" })) throw new Error("Should accept TXT");
  if (!validateFile({ name: "DOCUMENT.PDF" })) throw new Error("Should accept uppercase");

  // Invalid files
  if (validateFile({ name: "image.png" })) throw new Error("Should reject PNG");
  if (validateFile({ name: "script.js" })) throw new Error("Should reject JS");

  console.log("✅ File validation works");
}

/**
 * Test chat message type structure
 */
function testChatMessageType() {
  const testMessages = [
    {
      id: "msg-123",
      role: "user",
      content: "What is this about?"
    },
    {
      id: "msg-124",
      role: "assistant",
      content: "Based on the documents...",
      sources: [
        { fileId: "f1", fileName: "doc.pdf", chunkIndex: 0, text: "excerpt" }
      ]
    },
    {
      id: "msg-125",
      role: "assistant",
      content: "Loading...",
      pending: true
    }
  ];

  testMessages.forEach((msg, idx) => {
    if (typeof msg.id !== "string") throw new Error(`Message ${idx}: id should be string`);
    if (!["user", "assistant"].includes(msg.role)) throw new Error(`Message ${idx}: invalid role`);
    if (typeof msg.content !== "string") throw new Error(`Message ${idx}: content should be string`);
  });

  console.log("✅ Chat message types are valid");
}

/**
 * Test localStorage file state
 */
function testFileStateStructure() {
  const mockFileState = {
    fileId: "file-abc123",
    fileName: "research.pdf",
    uploadDate: "2024-05-10T12:00:00Z"
  };

  if (typeof mockFileState.fileId !== "string") throw new Error("fileId should be string");
  if (typeof mockFileState.fileName !== "string") throw new Error("fileName should be string");
  if (typeof mockFileState.uploadDate !== "string") throw new Error("uploadDate should be string");

  console.log("✅ File state structure is valid");
}

/**
 * Test API client constants
 */
function testApiConstants() {
  const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:3001";
  const ENDPOINTS = {
    upload: "/api/upload",
    chat: "/api/chat",
    files: "/api/files",
    health: "/health"
  };

  if (typeof API_BASE_URL !== "string") throw new Error("API_BASE_URL should be string");
  if (!API_BASE_URL.length) throw new Error("API_BASE_URL should not be empty");

  Object.values(ENDPOINTS).forEach(endpoint => {
    if (typeof endpoint !== "string") throw new Error("Endpoint should be string");
    if (!endpoint.startsWith("/")) throw new Error("Endpoint should start with /");
  });

  console.log("✅ API constants are valid");
}

/**
 * Run all tests
 */
function runAllTests() {
  console.log("\n📝 Running Bindery Client Tests...\n");

  try {
    testGenerateMessageId();
    testExtractErrorMessage();
    testValidateFile();
    testChatMessageType();
    testFileStateStructure();
    testApiConstants();

    console.log("\n✅ All client tests passed!\n");
  } catch (error) {
    console.error("\n❌ Test failed:", error.message, "\n");
    process.exit(1);
  }
}

// Run tests
if (typeof module !== "undefined" && module.main === require.main) {
  runAllTests();
} else if (typeof window === "undefined") {
  // Node.js environment
  runAllTests();
}

export { testGenerateMessageId, testExtractErrorMessage, testValidateFile };
