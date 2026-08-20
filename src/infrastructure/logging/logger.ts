import winston from 'winston';
import { env } from '../../config/env';

const TIME_ZONE = 'America/Sao_Paulo';

const timeFormatter = new Intl.DateTimeFormat('sv-SE', {
  timeZone: TIME_ZONE,
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
  hour12: false,
});

/** Formats the current instant as `YYYY-MM-DD HH:mm:ss` in `TIME_ZONE`. */
function formatTimestamp(): string {
  return timeFormatter.format(new Date());
}

const logger = winston.createLogger({
  level: env.LOG_LEVEL,
  format: winston.format.combine(
    winston.format.colorize(),
    winston.format.printf(
      ({ level, message }) => `${formatTimestamp()} [${level}]: ${String(message)}`
    )
  ),
  transports: [new winston.transports.Console()],
  silent: env.NODE_ENV === 'test',
});

export default logger;
