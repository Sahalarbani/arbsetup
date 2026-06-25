const colors = {
  reset: "\x1b[0m",
  dim: "\x1b[2m",
  red: "\x1b[31m",
  green: "\x1b[32m",
  yellow: "\x1b[33m",
  cyan: "\x1b[36m",
  magenta: "\x1b[35m",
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

class Spinner {
  constructor(message) {
    this.message = message;
    this.frames = ["⠋", "⠙", "⠹", "⠸", "⠼", "⠴", "⠦", "⠧", "⠇", "⠏"];
    this.interval = null;
    this.frameIndex = 0;
  }
  
  start() {
    if (this.interval) return;
    process.stdout.write(`\x1b[?25l`); // Hide cursor
    this.interval = setInterval(() => {
      process.stdout.write(`\r${colors.magenta}${this.frames[this.frameIndex]}${colors.reset} ${this.message}`);
      this.frameIndex = (this.frameIndex + 1) % this.frames.length;
    }, 80);
  }

  stop(successMsg, type = 'success') {
    if (this.interval) {
      clearInterval(this.interval);
      this.interval = null;
      process.stdout.write(`\r\x1b[K\x1b[?25h`); // Clear line and show cursor
      if (successMsg) {
        if (type === 'success') success(successMsg);
        else if (type === 'error') error(successMsg);
        else if (type === 'warn') warn(successMsg);
      }
    }
  }
}

module.exports = {
  colors,
  error,
  info,
  step,
  success,
  warn,
  Spinner,
};
