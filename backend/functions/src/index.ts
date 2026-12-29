import { logger } from 'firebase-functions';
import { setGlobalOptions } from 'firebase-functions/v2';
import { onSchedule } from 'firebase-functions/v2/scheduler';

setGlobalOptions({ region: 'europe-west1', maxInstances: 10 });

export const generateAvailability = onSchedule(
  { schedule: '0 0 * * *', timeZone: 'Asia/Amman' },
  async () => {
    logger.info('Availability generation job is ready for implementation.');
  },
);
