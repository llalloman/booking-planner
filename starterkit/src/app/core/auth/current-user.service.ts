import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { environment } from 'src/environments/environment';

export interface UserProfile {
  id: string;
  version: number;
  username: string;
  email: string;
  name: string;
  busy: boolean;
  identitySubject: string | null;
  audit: {
    status: boolean;
    createdByUser: string;
    createdDate: string;
    lastModifiedByUser: string | null;
    lastModifiedDate: string | null;
  };
}

export function profileUrl(): string | null {
  const base = environment.apiBaseUrl.trim();
  if (!base) { return null; }
  try {
    const url = new URL(base);
    if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password || url.search || url.hash) { return null; }
    return url.href.replace(/\/+$/, '') + '/api/v1/me/profile';
  } catch { return null; }
}

@Injectable({ providedIn: 'root' })
export class CurrentUserService {
  private readonly http = inject(HttpClient);

  resolveProfile() {
    const url = profileUrl();
    if (!url) { throw new Error('API no configurada'); }
    return this.http.post<UserProfile>(url, null, { observe: 'response' });
  }
}
