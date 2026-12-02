export const logger = {
  info(message: string, meta?: Record<string, unknown>) {
    const timestamp = new Date().toISOString();
    if (meta) {
      console.log(`[HMS ${timestamp}] INFO: ${message}`, meta);
    } else {
      console.log(`[HMS ${timestamp}] INFO: ${message}`);
    }
  },
  warn(message: string, meta?: Record<string, unknown>) {
    const timestamp = new Date().toISOString();
    if (meta) {
      console.warn(`[HMS ${timestamp}] WARN: ${message}`, meta);
    } else {
      console.warn(`[HMS ${timestamp}] WARN: ${message}`);
    }
  },
  error(message: string, error?: unknown) {
    const timestamp = new Date().toISOString();
    const detail = error instanceof Error ? error.message : error;
    console.error(`[HMS ${timestamp}] ERROR: ${message}`, detail || '');
  },
};
