import { timeToMinutes, minutesToTime, isValidTimeFormat } from '../timeUtils';

describe('timeUtils', () => {
  describe('timeToMinutes', () => {
    it('should convert time string to minutes correctly', () => {
      expect(timeToMinutes('00:00')).toBe(0);
      expect(timeToMinutes('09:00')).toBe(540);
      expect(timeToMinutes('12:30')).toBe(750);
      expect(timeToMinutes('23:59')).toBe(1439);
    });

    it('should throw error for invalid time format', () => {
      expect(() => timeToMinutes('25:00')).toThrow();
      expect(() => timeToMinutes('12:60')).toThrow();
      expect(() => timeToMinutes('invalid')).toThrow();
    });
  });

  describe('minutesToTime', () => {
    it('should convert minutes to time string correctly', () => {
      expect(minutesToTime(0)).toBe('00:00');
      expect(minutesToTime(540)).toBe('09:00');
      expect(minutesToTime(750)).toBe('12:30');
      expect(minutesToTime(1439)).toBe('23:59');
    });

    it('should pad hours and minutes correctly', () => {
      expect(minutesToTime(5)).toBe('00:05');
      expect(minutesToTime(60)).toBe('01:00');
      expect(minutesToTime(125)).toBe('02:05');
    });
  });

  describe('isValidTimeFormat', () => {
    it('should return true for valid time formats', () => {
      expect(isValidTimeFormat('00:00')).toBe(true);
      expect(isValidTimeFormat('09:00')).toBe(true);
      expect(isValidTimeFormat('12:30')).toBe(true);
      expect(isValidTimeFormat('23:59')).toBe(true);
    });

    it('should return false for invalid time formats', () => {
      expect(isValidTimeFormat('24:00')).toBe(false);
      expect(isValidTimeFormat('12:60')).toBe(false);
      expect(isValidTimeFormat('9:00')).toBe(false);
      expect(isValidTimeFormat('09:0')).toBe(false);
      expect(isValidTimeFormat('invalid')).toBe(false);
      expect(isValidTimeFormat('')).toBe(false);
    });
  });

  describe('round-trip conversion', () => {
    it('should convert time to minutes and back correctly', () => {
      const times = ['00:00', '09:00', '12:30', '15:45', '23:59'];
      times.forEach(time => {
        expect(minutesToTime(timeToMinutes(time))).toBe(time);
      });
    });
  });
});

