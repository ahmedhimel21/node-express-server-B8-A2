export const validateBooking = (body: any) => {
  const eventId = body?.event_id;
  const tickets = body?.tickets_booked;
  const errors: { field: string; message: string }[] = [];
  if (typeof eventId !== "number" || !Number.isInteger(eventId) || eventId < 1)
    errors.push({ field: "event_id", message: "Must be a positive integer" });
  if (typeof tickets !== "number" || !Number.isInteger(tickets) || tickets < 1)
    errors.push({ field: "tickets_booked", message: "Must be at least 1" });
  if (
    Object.keys(body ?? {}).some(
      (key) => !["event_id", "tickets_booked"].includes(key),
    )
  )
    errors.push({ field: "body", message: "Contains unsupported fields" });
  return errors;
};
