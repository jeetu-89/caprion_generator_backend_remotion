// test-ports.js
const net = require("net");

(async function () {
  console.log("Testing bind on ports 3000..3100 (will be quick)...");
  for (let port = 3000; port <= 3100; port++) {
    await new Promise((resolve) => {
      const srv = net.createServer();
      let done = false;
      srv.once("error", (err) => {
        if (!done) {
          console.log(`${port} - ERR - ${err.code || err.message}`);
          done = true;
          resolve();
        }
      });
      srv.once("listening", () => {
        console.log(`${port} - OK`);
        srv.close(() => resolve());
      });
      // try to listen on the port
      try {
        srv.listen(port, "0.0.0.0");
      } catch (e) {
        if (!done) {
          console.log(`${port} - EXC - ${e.code || e.message}`);
          done = true;
          resolve();
        }
      }
    });
  }
  console.log("DONE");
})();
