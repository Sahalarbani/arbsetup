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

class ProgressBar {
  constructor(message, totalSteps = 100) {
    this.message = message;
    this.totalSteps = totalSteps;
    this.currentStep = 0;
    this.barLength = 20;
    this.isDone = false;
  }
  
  start() {
    process.stdout.write(`\x1b[?25l`); // Hide cursor
    this.update(0);
  }

  update(stepValue) {
    if (this.isDone) return;
    this.currentStep = Math.min(stepValue, this.totalSteps);
    
    const percentage = Math.floor((this.currentStep / this.totalSteps) * 100);
    const filledLength = Math.floor((this.barLength * this.currentStep) / this.totalSteps);
    const emptyLength = this.barLength - filledLength;
    
    const filledBar = '█'.repeat(filledLength);
    const emptyBar = '░'.repeat(emptyLength);
    
    const bar = `[${colors.cyan}${filledBar}${colors.reset}${emptyBar}]`;
    process.stdout.write(`\r${bar} ${percentage}% | ${this.message}`);
  }

  stop(successMsg, type = 'success') {
    if (this.isDone) return;
    if (type === 'success') {
      // Force update to 100% frame before clearing line so it feels complete
      this.currentStep = this.totalSteps;
      const bar = `[${colors.cyan}${'█'.repeat(this.barLength)}${colors.reset}]`;
      process.stdout.write(`\r${bar} 100% | ${this.message}\n`);
    }
    this.isDone = true;
    process.stdout.write(`\r\x1b[K\x1b[?25h`); // Clear line and show cursor
    if (successMsg) {
      if (type === 'success') success(successMsg);
      else if (type === 'error') error(successMsg);
      else if (type === 'warn') warn(successMsg);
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
  ProgressBar,
};
