export interface TimeSlot {
  start: string;
  end: string;
}

export interface Booking {
  start: string;
  end: string;
}

export interface AvailableSlotsRequest {
  start_time: string;
  end_time: string;
  slot_duration: number;
  bookings: Booking[];
}

export interface AvailableSlotsResponse {
  available_slots: TimeSlot[];
}

