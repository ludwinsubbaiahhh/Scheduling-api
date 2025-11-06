import express, { Request, Response } from 'express';
import cors from 'cors';
import path from 'path';
import { calculateAvailableSlots } from './services/slotCalculator';
import { AvailableSlotsRequest, AvailableSlotsResponse } from './types';
import { isValidTimeFormat } from './utils/timeUtils';

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());

// Serve static files from public directory
app.use(express.static(path.join(__dirname, '../public')));

// Validation middleware
function validateRequest(req: Request, res: Response, next: () => void): void {
  const { start_time, end_time, slot_duration, bookings } = req.body as AvailableSlotsRequest;

  // Check required fields
  if (!start_time || !end_time || slot_duration === undefined || !Array.isArray(bookings)) {
    res.status(400).json({
      error: 'Missing required fields: start_time, end_time, slot_duration, and bookings are required',
    });
    return;
  }

  // Validate time formats
  if (!isValidTimeFormat(start_time) || !isValidTimeFormat(end_time)) {
    res.status(400).json({
      error: 'Invalid time format. Expected format: HH:MM (24-hour)',
    });
    return;
  }

  // Validate slot duration
  if (typeof slot_duration !== 'number' || slot_duration <= 0) {
    res.status(400).json({
      error: 'slot_duration must be a positive number',
    });
    return;
  }

  // Validate bookings array
  for (const booking of bookings) {
    if (!booking.start || !booking.end) {
      res.status(400).json({
        error: 'Each booking must have start and end fields',
      });
      return;
    }

    if (!isValidTimeFormat(booking.start) || !isValidTimeFormat(booking.end)) {
      res.status(400).json({
        error: `Invalid time format in booking: ${booking.start}-${booking.end}. Expected format: HH:MM`,
      });
      return;
    }
  }

  next();
}

// API endpoint
app.post('/api/available-slots', validateRequest, (req: Request, res: Response) => {
  try {
    const { start_time, end_time, slot_duration, bookings } = req.body as AvailableSlotsRequest;

    const availableSlots = calculateAvailableSlots(
      start_time,
      end_time,
      slot_duration,
      bookings
    );

    const response: AvailableSlotsResponse = {
      available_slots: availableSlots,
    };

    res.json(response);
  } catch (error) {
    if (error instanceof Error) {
      res.status(400).json({
        error: error.message,
      });
    } else {
      res.status(500).json({
        error: 'An unexpected error occurred',
      });
    }
  }
});

// Health check endpoint
app.get('/health', (req: Request, res: Response) => {
  res.json({ status: 'ok' });
});

// Start server
app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
  console.log(`API endpoint: POST http://localhost:${PORT}/api/available-slots`);
});

