const server = require("./server");

async function start() {
  const testing = process.env.NODE_ENV === "test";
  // Finish fixture initialization before accepting browser-test requests.
  if (testing) {
    await require("./test/testBase").resetDatabase(require("./db-config"));
  }
  const port = testing ? 3000 : 8080;
  server.listen(port, "127.0.0.1", () => {
    console.log(`Capstone Project Backend is running on http://127.0.0.1:${port}`);
  });
}

start().catch(() => {
  console.error("Backend startup failed");
  process.exitCode = 1;
  require("./db-config").destroy();
});
