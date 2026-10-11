import { envConfig } from "../config/env.config";   

const write = (level, method, args)=>{
    if(envConfig.isTest)
    {
        return;
    }
    console[method](`[${new Date.toISOString()}] [${level}]`, ...args);
};

export const logger = {
  info: (...args) => write('INFO', 'log', args),
  warn: (...args) => write('WARN', 'warn', args),
  error: (...args) => write('ERROR', 'error', args),
  debug: (...args) => !env.isProd && write('DEBUG', 'log', args),
};