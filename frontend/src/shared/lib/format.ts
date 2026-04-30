import { User } from '@/entities/user/model/types';

export function formatUserLabel(user: User | null): string {
  if (!user) return 'Профиль';

  const lastname = user.lastname?.trim();
  const firstname = user.firstname?.trim();
  const username = user.username?.trim();

  if (lastname && firstname) {
    const initial = firstname.length > 0 ? firstname[0].toUpperCase() : '';
    return `${lastname} ${initial}.`;
  }

  if (username) return username;

  if (lastname) return lastname;

  return 'Профиль';
}

export function toNullable(value: string): string | null {
  const v = value.trim();
  return v.length ? v : null;
}

export const formatDate = (date: Date, locale: string = 'ru-RU') => {
  return {
    day: date.getDate(),
    month: date.toLocaleString(locale, { month: 'long' }),
    year: date.getFullYear(),
    time: date.toLocaleTimeString(locale, { 
      hour: '2-digit', 
      minute: '2-digit', 
      second: '2-digit', 
      hour12: false 
    }),
    date: date.toLocaleDateString(locale, { 
      year: 'numeric', 
      month: 'long', 
      day: '2-digit'
    }),
  };
};