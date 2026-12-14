import { effect, inject, Injectable, signal, untracked } from '@angular/core';
import { Router } from '@angular/router';
import Keycloak from 'keycloak-js';
import { KEYCLOAK_EVENT_SIGNAL, KeycloakEventType } from 'keycloak-angular';
import { firstValueFrom } from 'rxjs';
import { HttpErrorResponse } from '@angular/common/http';
import { CurrentUserService, UserProfile } from './current-user.service';
import { KEYCLOAK_CONFIG } from './keycloak-config';

export interface IdentidadSesion {
  readonly nombre: string;
  readonly usuario: string;
  readonly correo: string;
  readonly identificador: string;
  readonly iniciales: string;
  readonly roles: readonly string[];
}

export type EstadoSesion = 'iniciando' | 'autenticada' | 'anonima' | 'configuracion' | 'error' | 'error-perfil';

@Injectable({ providedIn: 'root' })
export class SessionService {
  private readonly keycloak = inject(Keycloak);
  private readonly router = inject(Router);
  private readonly currentUser = inject(CurrentUserService);
  private readonly perfilInterno = signal<UserProfile | null>(null);
  private readonly errorPerfilInterno = signal<number | null>(null);
  readonly perfil = this.perfilInterno.asReadonly();
  readonly errorPerfil = this.errorPerfilInterno.asReadonly();
  private readonly config = inject(KEYCLOAK_CONFIG);
  private readonly events = inject(KEYCLOAK_EVENT_SIGNAL);
  private readonly estadoInterno = signal<EstadoSesion>('iniciando');
  private readonly identidadInterna = signal<IdentidadSesion | null>(null);
  private finalizando = false;
  private versionSesion = 0;
  readonly estado = this.estadoInterno.asReadonly();
  readonly identidad = this.identidadInterna.asReadonly();

  constructor() {
    effect(() => {
      const event = this.events();
      untracked(() => {
        if (event.type === KeycloakEventType.TokenExpired) {
          void this.renovar();
        } else if (event.type === KeycloakEventType.AuthLogout && !this.finalizando) {
          this.versionSesion++;
          this.identidadInterna.set(null);
          this.perfilInterno.set(null);
          this.estadoInterno.set('anonima');
          void this.router.navigateByUrl('/sesion/cerrada');
        }
      });
    });
  }

  async initialize(): Promise<void> {
    const version = ++this.versionSesion;
    const config = this.config;
    if (!config.url.trim() || !config.realm.trim() || !config.clientId.trim()) {
      this.estadoInterno.set('configuracion');
      return;
    }
    try {
      const authenticated = await this.keycloak.init({
        onLoad: 'check-sso',
        pkceMethod: 'S256',
        checkLoginIframe: false,
      });
      if (version !== this.versionSesion) { return; }
      if (authenticated) {
        await this.resolverPerfil(version);
      } else {
        this.actualizarIdentidad(false);
      }
    } catch {
      if (version !== this.versionSesion) { return; }
      this.identidadInterna.set(null);
      this.estadoInterno.set('error');
    }
  }

  async iniciarSesion(ruta = '/starter'): Promise<boolean> {
    if (this.estado() === 'configuracion' || this.estado() === 'error') {
      return false;
    }
    const destino = this.destinoLocal(ruta);
    const version = this.versionSesion;
    try {
      await this.keycloak.login({ redirectUri: destino });
      return version === this.versionSesion;
    } catch {
      if (version !== this.versionSesion) { return false; }
      this.estadoInterno.set('error');
      return false;
    }
  }

  async reingresar(): Promise<boolean> {
    const version = ++this.versionSesion;
    this.perfilInterno.set(null);
    this.identidadInterna.set(null);
    this.finalizando = true;
    await this.keycloak.clearToken();
    if (version !== this.versionSesion) { return false; }
    this.estadoInterno.set('anonima');
    const started = await this.iniciarSesion('/starter');
    if (version !== this.versionSesion) { return false; }
    if (!started) { this.finalizando = false; }
    return started;
  }

  abrirCuenta(): boolean {
    if (this.estado() !== 'autenticada') { return false; }
    try {
      const accountUrl = new URL(this.keycloak.createAccountUrl({ redirectUri: this.destinoLocal('/perfil') }));
      if (accountUrl.origin !== new URL(this.config.url).origin) { return false; }
      window.location.assign(accountUrl.href);
      return true;
    } catch {
      return false;
    }
  }
  async cerrarSesion(): Promise<void> {
    const version = ++this.versionSesion;
    this.finalizando = true;
    this.identidadInterna.set(null);
    this.perfilInterno.set(null);
    this.estadoInterno.set('anonima');
    try {
      await this.keycloak.logout({ redirectUri: this.destinoLocal('/sesion/cerrada') });
    } catch {
      if (version !== this.versionSesion) { return; }
      await this.keycloak.clearToken();
      if (version !== this.versionSesion) { return; }
      this.identidadInterna.set(null);
      this.estadoInterno.set('error');
      await this.router.navigateByUrl('/sesion/error');
    }
  }

  private async renovar(): Promise<void> {
    if (!this.keycloak.authenticated || this.finalizando) {
      return;
    }
    const version = this.versionSesion;
    try {
      await this.keycloak.updateToken(30);
      if (version !== this.versionSesion) { return; }
      const perfil = this.perfilInterno();
      if (perfil) {
        const subject = this.keycloak.tokenParsed?.sub;
        if (!subject || perfil.identitySubject !== subject || !this.identidadCoincide(subject)) { throw new Error('Sesión no disponible'); }
        this.actualizarIdentidad(!!this.keycloak.authenticated);
      }
    } catch {
      if (version !== this.versionSesion) { return; }
      const versionFallida = ++this.versionSesion;
      this.finalizando = true;
      await this.keycloak.clearToken();
      if (versionFallida !== this.versionSesion) { return; }
      this.identidadInterna.set(null);
      this.perfilInterno.set(null);
      this.estadoInterno.set('error');
      await this.router.navigateByUrl('/sesion/error');
    }
  }

  private async resolverPerfil(version: number): Promise<void> {
    try {
      const response = await firstValueFrom(this.currentUser.resolveProfile());
      if (version !== this.versionSesion) { return; }
      const subject = this.keycloak.tokenParsed?.sub;
      if (!response.body || typeof response.body.id !== 'string' || !response.body.id.trim()
          || !subject || response.body.identitySubject !== subject
          || !this.identidadCoincide(subject) || response.body.audit?.status !== true) {
        throw new Error('Perfil inválido');
      }
      this.perfilInterno.set(response.body);
      this.errorPerfilInterno.set(null);
      this.actualizarIdentidad(true);
    } catch (error) {
      if (version !== this.versionSesion) { return; }
      this.perfilInterno.set(null);
      this.identidadInterna.set(null);
      this.errorPerfilInterno.set(error instanceof HttpErrorResponse ? error.status : null);
      this.estadoInterno.set('error-perfil');
    }
  }

  private identidadCoincide(subject: string): boolean {
    return !this.keycloak.idTokenParsed || this.keycloak.idTokenParsed.sub === subject;
  }

  private actualizarIdentidad(authenticated: boolean): void {
    if (!authenticated) {
      this.identidadInterna.set(null);
      this.perfilInterno.set(null);
      this.errorPerfilInterno.set(null);
      this.estadoInterno.set('anonima');
      return;
    }
    const claim = (key: string): string => {
      const identidad: unknown = this.keycloak.idTokenParsed?.[key];
      const acceso: unknown = this.keycloak.tokenParsed?.[key];
      return typeof identidad === 'string' ? identidad : typeof acceso === 'string' ? acceso : '';
    };
    const usuario = claim('preferred_username');
    const nombreClaim = claim('name');
    const nombre = nombreClaim || usuario || 'Usuario';
    const iniciales = nombre.trim().split(/\s+/).slice(0, 2).map((parte) => parte.charAt(0).toUpperCase()).join('') || 'U';
    const clientId = this.keycloak.clientId || '';
    const roles = [...new Set([
      ...(this.keycloak.realmAccess?.roles || []),
      ...(this.keycloak.resourceAccess?.[clientId]?.roles || []),
    ])].sort();
    this.identidadInterna.set({
      nombre, usuario, correo: claim('email'), identificador: this.keycloak.tokenParsed?.sub || '', iniciales, roles,
    });
    this.estadoInterno.set('autenticada');
  }

  private destinoLocal(ruta: string): string {
    const origin = window.location.origin;
    if (!ruta.startsWith('/') || ruta.startsWith('//') || ruta.includes('\\')) {
      return origin + '/starter';
    }
    const url = new URL(ruta, origin);
    return url.origin === origin ? url.href : origin + '/starter';
  }
}





