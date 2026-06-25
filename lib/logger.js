const colors = {
  reset: "\x1b[0m",
  dim: "\x1b[2m",
  red: "\x1b[31m",
  green: "\x1b[32m",
  yellow: "\x1b[33m",
  cyan: "\x1b[36m",
};

function log(message) {
  console.log(message);
}

function info(message) {
  log(`${colors.cyan}info${colors.reset} ${message}`);
}

function success(message) {
  log(`${colors.green}ok${colors.reset} ${message}`);
}

function warn(message) {
  log(`${colors.yellow}warn${colors.reset} ${message}`);
}

function error(message) {
  log(`${colors.red}error${colors.reset} ${message}`);
}

function step(message) {
  log(`\n${colors.dim}==>${colors.reset} ${message}`);
}

module.exports = {
  error,
  info,
  step,
  success,
  warn,
};
