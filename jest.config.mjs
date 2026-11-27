import nextJest from "next/jest.js";

const createJestConfig = nextJest({
  // Next.js アプリのパスを指定
  dir: "./",
});

/** @type {import('jest').Config} */
const config = {
  coverageProvider: "v8",
  testEnvironment: "jsdom",
  setupFilesAfterEnv: ["<rootDir>/jest.setup.js"],
};

export default createJestConfig(config);
