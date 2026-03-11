// https://www.npmjs.com/package/jest-dom
require("@testing-library/jest-dom/extend-expect");

Object.defineProperty(global, "isSecureContext", {
  value: true,
  writable: true,
  enumerable: true,
});

// Mock URL.createObjectURL and URL.revokeObjectURL for JSDOM environment
if (typeof URL.createObjectURL !== "function") {
  URL.createObjectURL = jest.fn(() => "blob:mock-url");
}

if (typeof URL.revokeObjectURL !== "function") {
  URL.revokeObjectURL = jest.fn();
}
