import { Injectable, effect, signal } from '@angular/core';

export type Language = 'km' | 'en';
export type Currency = 'USD' | 'KHR';

@Injectable({ providedIn: 'root' })
export class PreferencesService {
  readonly language = signal<Language>(this.read('sovann-language', 'km'));
  readonly currency = signal<Currency>(this.read('sovann-currency', 'USD'));

  constructor() {
    effect(() => localStorage.setItem('sovann-language', this.language()));
    effect(() => localStorage.setItem('sovann-currency', this.currency()));
  }

  private read<T extends string>(key: string, fallback: T): T {
    const value = localStorage.getItem(key);
    return value === 'km' || value === 'en' || value === 'USD' || value === 'KHR'
      ? (value as T)
      : fallback;
  }
}
