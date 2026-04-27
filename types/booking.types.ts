export interface CreateBookingPayload {
  doctorId: string;
  slotId: string;
  createdBy: "user";
  note?: string;
}

export interface AvailableSlot {
  slotId: string;
  doctorId: string;
  date: string;
  dayOfWeek: string;
  startTime: string;
  endTime: string;
  duration: number;
  price: number;
  location: {
    type: string;
    entity_name: string;
    address: string;
  };
  status: string;
}

export interface GetSlotsParams {
  doctorId: string;
  date?: string;
  startDate?: string;
  endDate?: string;
}
