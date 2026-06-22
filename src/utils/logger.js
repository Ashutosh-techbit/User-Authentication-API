import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const LOGS_DIR = path.join(__dirname, '../../logs');

if (!fs.existsSync(LOGS_DIR)) {
  fs.mkdirSync(LOGS_DIR, { recursive: true });
}

const getTimestamp = () => {
  return new Date().toISOString();
};

const getLogLevel = () => {
  return process.env.LOG_LEVEL || 'info';
};

const log = (level, message, meta = {}) => {
  const timestamp = getTimestamp();
  const logMessage = {
    timestamp,
    level: level.toUpperCase(),
    message,
    ...meta,
  };

  const logEntry = JSON.stringify(logMessage);

  switch (level.toLowerCase()) {
    case 'error':
      console.error(logEntry);
      break;
    case 'warn':
      console.warn(logEntry);
      break;
    case 'debug':
      if (process.env.NODE_ENV !== 'production') {
        console.debug(logEntry);
      }
      break;
    case 'info':
    default:
      console.log(logEntry);
  }

  const logFile = path.join(LOGS_DIR, `${level}.log`);
  fs.appendFileSync(logFile, logEntry + '\n');
};

export const logger = {
  info: (message, meta) => log('info', message, meta),
  warn: (message, meta) => log('warn', message, meta),
  error: (message, meta) => log('error', message, meta),
  debug: (message, meta) => log('debug', message, meta),
};

export default logger;
