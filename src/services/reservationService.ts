export interface ReservationData {
  name: string;
  phone: string;
  email?: string;
  guests: string;
  vibe: string;
  date: string;
  time: string;
}

export interface ReservationResponse {
  success: boolean;
  message?: string;
  error?: string;
  needsActivation?: boolean;
}

declare global {
  interface Window {
    CiroMail?: {
      recipient: string;
      endpoint: string;
      sendReservation: (data: ReservationData) => Promise<ReservationResponse>;
    };
  }
}

export async function submitReservation(data: ReservationData): Promise<ReservationResponse> {
  // Persist locally first so booking record is never lost
  try {
    const existing = JSON.parse(localStorage.getItem('ciroco_bookings') || '[]');
    existing.push({
      ...data,
      timestamp: new Date().toISOString(),
    });
    localStorage.setItem('ciroco_bookings', JSON.stringify(existing));
  } catch (err) {
    console.warn('LocalStorage save failed:', err);
  }

  if (typeof window !== 'undefined' && window.CiroMail?.sendReservation) {
    return window.CiroMail.sendReservation(data);
  }

  return {
    success: false,
    error: 'Global mail script (/global-mail.js) is not loaded.',
  };
}
