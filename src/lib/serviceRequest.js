import { validatePhone } from './phone';
import { todayLocal } from './revenue';

export const STATUSES = ['new', 'contacted', 'confirmed', 'completed', 'cancelled'];

export function validateServiceRequest(values, today = todayLocal()) {
  const { service, date, pickup, passengers, phone, message } = values;

  if (!service) return 'Choose a service';
  if (!date) return 'Choose the date you need the service';
  if (date < today) return 'The date cannot be in the past';
  if (!String(pickup).trim()) return 'Enter the pickup location';

  const n = Number(passengers);
  if (!Number.isInteger(n) || n < 1 || n > 50) return 'Passengers must be between 1 and 50';

  const phoneProblem = validatePhone(phone);
  if (phoneProblem) return phoneProblem;

  if (String(message || '').length > 500) return 'The message must be 500 characters or fewer';
  return null;
}