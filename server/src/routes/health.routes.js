import { Router } from 'express';
import { getDbStatus } from '../config/db.js';

const router = Router();

/**
 * Health check endpoint to verify server and database availability.
 */
router.get('/health', (_req, res) => {
  res.status(200).json({
    success: true,
    message: 'CampusNotes API is running',
    data: {
      status: 'ok',
      environment: process.env.NODE_ENV || 'development',
      database: getDbStatus(),
      uptimeSeconds: Math.round(process.uptime()),
      timestamp: new Date().toISOString(),
    },
  });
});

export default router;
