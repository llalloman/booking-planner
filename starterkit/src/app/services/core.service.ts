import { Injectable, signal } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { AppSettings, defaults } from '../config';

@Injectable({ providedIn: 'root' })
export class CoreService {
  private readonly optionsSignal = signal<AppSettings>({ ...defaults });
  private readonly notifySubject = new BehaviorSubject<AppSettings>(this.optionsSignal());

  get notify(): Observable<AppSettings> {
    return this.notifySubject.asObservable();
  }

  getOptions(): AppSettings {
    return { ...this.optionsSignal() };
  }

  setOptions(options: Partial<AppSettings>): void {
    this.optionsSignal.update((current) => ({ ...current, ...options }));
    this.notifySubject.next(this.optionsSignal());
  }

  setLanguage(language: string): void {
    this.setOptions({ language });
  }

  getLanguage(): string {
    return this.optionsSignal().language;
  }
}
