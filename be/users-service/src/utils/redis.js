
import { createClient } from 'redis';
import createLogger from '../utils/logger.js';

const client = createClient();
const logger = createLogger();

client.on('error', (err) => logger.error('Redis Client Error', err));

// Connect immediately (or you could export a connect function)
(async () => {
    try {
        await client.connect();
        logger.info('Connected to Redis');
    } catch (err) {
        logger.error('Could not connect to Redis', err);
    }
})();

export default client;
