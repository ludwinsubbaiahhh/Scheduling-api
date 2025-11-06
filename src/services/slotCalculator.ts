import { TimeSlot, Booking } from '../types';
import { timeToMinutes, minutesToTime } from '../utils/timeUtils';

/**
 * Merges overlapping bookings and sorts them by start time
 */
function mergeOverlappingBookings(bookings: Booking[]): Booking[] {
  if (bookings.length === 0) return [];

  // Convert to minutes and sort by start time
  const bookingsInMinutes = bookings
    .map(booking => ({
      start: timeToMinutes(booking.start),
      end: timeToMinutes(booking.end),
    }))
    .sort((a, b) => a.start - b.start);

  // Merge overlapping intervals
  const merged: { start: number; end: number }[] = [];
  let current = bookingsInMinutes[0];

  for (let i = 1; i < bookingsInMinutes.length; i++) {
    const next = bookingsInMinutes[i];
    if (next.start <= current.end) {
      // Overlapping or adjacent - merge them
      current.end = Math.max(current.end, next.end);
    } else {
      // No overlap - add current and move to next
      merged.push(current);
      current = next;
    }
  }
  merged.push(current);

  // Convert back to time strings
  return merged.map(booking => ({
    start: minutesToTime(booking.start),
    end: minutesToTime(booking.end),
  }));
}

/**
 * Calculates available time slots based on working hours, slot duration, and bookings
 */
export function calculateAvailableSlots(
  startTime: string,
  endTime: string,
  slotDuration: number,
  bookings: Booking[]
): TimeSlot[] {
  // Validate inputs
  if (slotDuration <= 0) {
    throw new Error('Slot duration must be greater than 0');
  }

  const workStart = timeToMinutes(startTime);
  const workEnd = timeToMinutes(endTime);

  if (workStart >= workEnd) {
    throw new Error('Start time must be before end time');
  }

  // Validate and merge bookings
  const mergedBookings = mergeOverlappingBookings(bookings);

  // Validate bookings are within working hours
  for (const booking of mergedBookings) {
    const bookingStart = timeToMinutes(booking.start);
    const bookingEnd = timeToMinutes(booking.end);

    if (bookingStart < workStart || bookingEnd > workEnd) {
      throw new Error(`Booking ${booking.start}-${booking.end} is outside working hours`);
    }

    if (bookingStart >= bookingEnd) {
      throw new Error(`Invalid booking: start time must be before end time for ${booking.start}-${booking.end}`);
    }
  }

  const availableSlots: TimeSlot[] = [];
  let currentTime = workStart;

  // Convert merged bookings to minutes for easier comparison
  const mergedBookingsInMinutes = mergedBookings.map(booking => ({
    start: timeToMinutes(booking.start),
    end: timeToMinutes(booking.end),
  }));

  // Generate all possible slots aligned to slotDuration intervals from workStart
  while (currentTime + slotDuration <= workEnd) {
    const slotStart = currentTime;
    const slotEnd = currentTime + slotDuration;

    // Check if this slot overlaps with any booking
    let overlaps = false;
    for (const booking of mergedBookingsInMinutes) {
      // Slot overlaps if: slotStart < booking.end AND slotEnd > booking.start
      if (slotStart < booking.end && slotEnd > booking.start) {
        overlaps = true;
        // Skip to the end of this booking, then align to next slot boundary
        currentTime = booking.end;
        // Align to next slot boundary (multiple of slotDuration from workStart)
        const offset = (currentTime - workStart) % slotDuration;
        if (offset !== 0) {
          currentTime = currentTime + (slotDuration - offset);
        }
        break;
      }
    }

    if (!overlaps) {
      availableSlots.push({
        start: minutesToTime(slotStart),
        end: minutesToTime(slotEnd),
      });
      currentTime += slotDuration;
    }
  }

  return availableSlots;
}

