import { calculateAvailableSlots } from '../slotCalculator';
import { Booking } from '../../types';

describe('calculateAvailableSlots', () => {
  describe('Basic functionality', () => {
    it('should return all slots when there are no bookings', () => {
      const result = calculateAvailableSlots('09:00', '17:00', 30, []);
      
      expect(result.length).toBeGreaterThan(0);
      expect(result[0].start).toBe('09:00');
      expect(result[0].end).toBe('09:30');
    });

    it('should exclude booked slots', () => {
      const bookings: Booking[] = [
        { start: '10:00', end: '10:30' },
        { start: '12:00', end: '12:30' },
        { start: '15:00', end: '15:30' },
      ];

      const result = calculateAvailableSlots('09:00', '17:00', 30, bookings);

      // Should not include 10:00-10:30, 12:00-12:30, or 15:00-15:30
      const hasBookedSlot = result.some(
        slot => 
          (slot.start === '10:00' && slot.end === '10:30') ||
          (slot.start === '12:00' && slot.end === '12:30') ||
          (slot.start === '15:00' && slot.end === '15:30')
      );
      expect(hasBookedSlot).toBe(false);

      // Should include slots before, between, and after bookings
      expect(result.some(slot => slot.start === '09:00' && slot.end === '09:30')).toBe(true);
      expect(result.some(slot => slot.start === '10:30' && slot.end === '11:00')).toBe(true);
      expect(result.some(slot => slot.start === '15:30' && slot.end === '16:00')).toBe(true);
    });
  });

  describe('Edge cases', () => {
    it('should return empty array when whole day is booked', () => {
      const bookings: Booking[] = [
        { start: '09:00', end: '17:00' },
      ];

      const result = calculateAvailableSlots('09:00', '17:00', 30, bookings);
      expect(result).toEqual([]);
    });

    it('should handle unsorted bookings', () => {
      const bookings: Booking[] = [
        { start: '15:00', end: '15:30' },
        { start: '10:00', end: '10:30' },
        { start: '12:00', end: '12:30' },
      ];

      const result = calculateAvailableSlots('09:00', '17:00', 30, bookings);

      // Should still work correctly
      expect(result.length).toBeGreaterThan(0);
      const hasBookedSlot = result.some(
        slot => 
          (slot.start === '10:00' && slot.end === '10:30') ||
          (slot.start === '12:00' && slot.end === '12:30') ||
          (slot.start === '15:00' && slot.end === '15:30')
      );
      expect(hasBookedSlot).toBe(false);
    });

    it('should merge overlapping bookings', () => {
      const bookings: Booking[] = [
        { start: '10:00', end: '10:30' },
        { start: '10:15', end: '11:00' }, // Overlaps with first
        { start: '12:00', end: '12:30' },
      ];

      const result = calculateAvailableSlots('09:00', '17:00', 30, bookings);

      // Should not have any slots between 10:00 and 11:00
      const hasOverlappingSlot = result.some(
        slot => 
          (slot.start >= '10:00' && slot.start < '11:00') ||
          (slot.end > '10:00' && slot.end <= '11:00')
      );
      expect(hasOverlappingSlot).toBe(false);

      // Should have slots before and after
      expect(result.some(slot => slot.start === '09:00')).toBe(true);
      expect(result.some(slot => slot.start === '11:00')).toBe(true);
    });

    it('should handle adjacent bookings', () => {
      const bookings: Booking[] = [
        { start: '10:00', end: '10:30' },
        { start: '10:30', end: '11:00' }, // Adjacent to first
      ];

      const result = calculateAvailableSlots('09:00', '17:00', 30, bookings);

      // Should not have slots between 10:00 and 11:00
      const hasBookedSlot = result.some(
        slot => 
          (slot.start >= '10:00' && slot.start < '11:00')
      );
      expect(hasBookedSlot).toBe(false);
    });
  });

  describe('Different slot durations', () => {
    it('should work with 15-minute slots', () => {
      const bookings: Booking[] = [
        { start: '10:00', end: '10:30' },
      ];

      const result = calculateAvailableSlots('09:00', '17:00', 15, bookings);

      expect(result.length).toBeGreaterThan(0);
      expect(result[0].start).toBe('09:00');
      expect(result[0].end).toBe('09:15');
    });

    it('should work with 60-minute slots', () => {
      const bookings: Booking[] = [
        { start: '10:00', end: '11:00' },
      ];

      const result = calculateAvailableSlots('09:00', '17:00', 60, bookings);

      expect(result.length).toBeGreaterThan(0);
      expect(result[0].start).toBe('09:00');
      expect(result[0].end).toBe('10:00');
      expect(result.some(slot => slot.start === '11:00' && slot.end === '12:00')).toBe(true);
    });
  });

  describe('Validation', () => {
    it('should throw error if start_time >= end_time', () => {
      expect(() => {
        calculateAvailableSlots('17:00', '09:00', 30, []);
      }).toThrow('Start time must be before end time');
    });

    it('should throw error if slot_duration <= 0', () => {
      expect(() => {
        calculateAvailableSlots('09:00', '17:00', 0, []);
      }).toThrow('Slot duration must be greater than 0');

      expect(() => {
        calculateAvailableSlots('09:00', '17:00', -10, []);
      }).toThrow('Slot duration must be greater than 0');
    });

    it('should throw error if booking is outside working hours', () => {
      const bookings: Booking[] = [
        { start: '08:00', end: '08:30' }, // Before working hours
      ];

      expect(() => {
        calculateAvailableSlots('09:00', '17:00', 30, bookings);
      }).toThrow('outside working hours');
    });

    it('should throw error if booking has invalid time range', () => {
      const bookings: Booking[] = [
        { start: '10:30', end: '10:00' }, // End before start
      ];

      expect(() => {
        calculateAvailableSlots('09:00', '17:00', 30, bookings);
      }).toThrow('start time must be before end time');
    });
  });

  describe('Example from requirements', () => {
    it('should match the example output exactly', () => {
      const bookings: Booking[] = [
        { start: '10:00', end: '10:30' },
        { start: '12:00', end: '12:30' },
        { start: '15:00', end: '15:30' },
      ];

      const result = calculateAvailableSlots('09:00', '17:00', 30, bookings);

      const expectedSlots = [
        { start: '09:00', end: '09:30' },
        { start: '09:30', end: '10:00' },
        { start: '10:30', end: '11:00' },
        { start: '11:00', end: '11:30' },
        { start: '11:30', end: '12:00' },
        { start: '12:30', end: '13:00' },
        { start: '13:00', end: '13:30' },
        { start: '13:30', end: '14:00' },
        { start: '14:00', end: '14:30' },
        { start: '14:30', end: '15:00' },
        { start: '15:30', end: '16:00' },
        { start: '16:00', end: '16:30' },
        { start: '16:30', end: '17:00' },
      ];

      expect(result).toEqual(expectedSlots);
    });
  });
});

