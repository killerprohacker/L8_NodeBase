const os = require('node:os');
function printInfo() {
  console.log({
    platform: os.platform(), name: os.type(), host: os.hostname(),
    home: os.homedir(), freeBytes: os.freemem(), interfaces: os.networkInterfaces()
  });
}
function hasEnoughMemory() { return os.freemem() > 4 * 1024 ** 3; }
function showIfAllowed(mode = process.env.ACCESS_MODE) {
  if (mode !== 'admin') return false;
  printInfo();
  return true;
}
module.exports = { printInfo, hasEnoughMemory, showIfAllowed };
