import { Router } from 'express';

const router = Router();

/**
 * Health check endpoint to verify server availability.
 */
router.get('/health', (_req, res) => {
  res.status(200).json({
    success: true,
    message: 'CampusNotes API is running',
    data: {
      status: 'ok',
      environment: process.env.NODE_ENV || 'development',
      uptimeSeconds: Math.round(process.uptime()),
      timestamp: new Date().toISOString(),
    },
  });
});

export default router;
