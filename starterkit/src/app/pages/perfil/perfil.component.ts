import { HttpErrorResponse } from '@angular/common/http';
import { ChangeDetectionStrategy, Component, computed, DestroyRef, effect, inject, OnInit, signal, untracked } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { MaterialModule } from 'src/app/material.module';
import { TablerIconsModule } from 'angular-tabler-icons';
import { finalize } from 'rxjs';
import { SessionService } from 'src/app/core/auth/session.service';
import { MAX_VERSION_ENTERO_JAVA, Preferencias, PreferenciasService, PREFERENCIAS_INICIALES } from './preferencias.service';

type ClavePreferencia = 'commercialNotifications' | 'dailySummary' | 'inventoryAlerts';
type EstadoPreferencias = 'cargando' | 'listo' | 'guardando' | 'error' | 'conflicto' | 'indeterminado' | 'sesion' | 'denegado';

@Component({
  selector: 'app-perfil',
  imports: [MaterialModule, RouterLink, TablerIconsModule],
  templateUrl: './perfil.component.html',
  styleUrl: './perfil.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PerfilComponent implements OnInit {
  readonly session = inject(SessionService);
  private readonly servicio = inject(PreferenciasService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly sujetoInicial = this.session.identidad()?.identificador || null;
  private sesionInvalidada = false;
  private comprobandoGuardado = false;
  private cargaEnCurso = false;
  readonly estado = signal<EstadoPreferencias>('cargando');
  readonly mensaje = signal('');
  readonly cuentaError = signal(false);
  readonly valores = signal<Preferencias>(PREFERENCIAS_INICIALES);
  private readonly guardados = signal<Preferencias>(PREFERENCIAS_INICIALES);
  readonly cambios = computed(() => {
    const actual = this.valores();
    const guardado = this.guardados();
    return actual.commercialNotifications !== guardado.commercialNotifications
      || actual.dailySummary !== guardado.dailySummary || actual.inventoryAlerts !== guardado.inventoryAlerts;
  });
  readonly preferencias: readonly { clave: ClavePreferencia; nombre: string; descripcion: string; icono: string }[] = [
    { clave: 'commercialNotifications', nombre: 'Notificaciones comerciales', descripcion: 'Cotizaciones, reservas y vencimientos', icono: 'bell' },
    { clave: 'dailySummary', nombre: 'Resumen diario', descripcion: 'Todos los días · 08:00', icono: 'clock' },
    { clave: 'inventoryAlerts', nombre: 'Alertas de inventario', descripcion: 'Solo elementos críticos', icono: 'shield-check' },
  ];

  constructor() {
    effect(() => {
      const sujeto = this.session.identidad()?.identificador || null;
      if (!this.sujetoInicial || sujeto !== this.sujetoInicial) {
        untracked(() => this.invalidarSesion());
      }
    });
  }

  private sesionVigente(): boolean {
    if (this.sesionInvalidada) { return false; }
    if (!this.sujetoInicial || this.session.identidad()?.identificador !== this.sujetoInicial) {
      this.invalidarSesion();
      return false;
    }
    return true;
  }

  private invalidarSesion(): void {
    if (this.sesionInvalidada) { return; }
    const guardadoPendiente = this.estado() === 'guardando' || this.estado() === 'indeterminado' || this.comprobandoGuardado;
    this.sesionInvalidada = true;
    this.guardados.set(PREFERENCIAS_INICIALES);
    this.valores.set(PREFERENCIAS_INICIALES);
    this.estado.set('sesion');
    this.mensaje.set(guardadoPendiente
      ? 'La sesión cambió. No fue posible confirmar el resultado del guardado; vuelve a entrar para revisar tus preferencias.'
      : 'La sesión cambió. Vuelve a entrar para consultar tus preferencias.');
  }

  ngOnInit(): void { this.cargar(); }

  cargar(): void {
    if (!this.sesionVigente()) { return; }
    if (this.cargaEnCurso || this.estado() === 'guardando') { return; }
    this.cargaEnCurso = true;
    const resultadoIndeterminado = this.estado() === 'indeterminado';
    this.comprobandoGuardado = resultadoIndeterminado;
    this.estado.set('cargando');
    this.mensaje.set('');
    this.servicio.cargar().pipe(takeUntilDestroyed(this.destroyRef), finalize(() => { this.cargaEnCurso = false; this.comprobandoGuardado = false; })).subscribe({
      next: (data) => { if (!this.sesionVigente()) { return; } this.guardados.set(data); this.valores.set(data); this.estado.set('listo'); },
      error: (error: unknown) => {
        if (!this.sesionVigente()) { return; }
        if (this.manejarErrorAcceso(error, resultadoIndeterminado)) { return; }
        if (resultadoIndeterminado) {
          this.estado.set('indeterminado');
          this.mensaje.set('No fue posible confirmar si se guardaron las preferencias. Vuelve a intentar la recarga.');
          return;
        }
        this.estado.set('error');
        this.mensaje.set('No fue posible cargar las preferencias guardadas. Puedes preparar cambios, pero necesitas conectar el servicio para guardarlos.');
      },
    });
  }

  cambiar(clave: ClavePreferencia, activa: boolean): void {
    if (!this.sesionVigente()) { return; }
    if (this.estado() !== 'listo' && this.estado() !== 'error') { return; }
    this.valores.update((actual) => ({ ...actual, [clave]: activa }));
    if (this.estado() === 'listo') { this.mensaje.set(''); }
  }

  guardar(): void {
    if (!this.sesionVigente()) { return; }
    if (!this.cambios()) { return; }
    if (this.estado() === 'error') {
      this.recuperarYGuardar();
      return;
    }
    if (this.estado() !== 'listo') { return; }
    const valores = this.valores();
    this.estado.set('guardando');
    this.servicio.guardar(valores).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: (data) => { if (!this.sesionVigente()) { return; } this.guardados.set(data); this.valores.set(data); this.estado.set('listo'); this.mensaje.set('Preferencias guardadas.'); },
      error: (error: unknown) => {
        if (!this.sesionVigente()) { return; }
        if (this.manejarErrorAcceso(error)) { return; }
        if (error instanceof HttpErrorResponse && error.status === 409) {
          this.estado.set('conflicto');
          this.mensaje.set(valores.version === MAX_VERSION_ENTERO_JAVA
            ? 'No se pudieron guardar las preferencias. Recarga los valores y, si el problema continúa, contacta a soporte.'
            : 'Las preferencias cambiaron en otra sesión. Recarga los valores antes de volver a guardar.');
        } else {
          this.estado.set('indeterminado');
          this.mensaje.set('No fue posible confirmar si se guardaron las preferencias. Recarga los valores antes de volver a intentarlo.');
        }
      },
    });
  }

  private recuperarYGuardar(): void {
    if (this.cargaEnCurso) { return; }
    this.cargaEnCurso = true;
    const borrador = this.valores();
    const anterior = this.guardados();
    this.estado.set('cargando');
    this.servicio.cargar().pipe(takeUntilDestroyed(this.destroyRef), finalize(() => { this.cargaEnCurso = false; })).subscribe({
      next: (actual) => {
        if (!this.sesionVigente()) { return; }
        const combinado: Preferencias = {
          ...actual,
          commercialNotifications: borrador.commercialNotifications !== anterior.commercialNotifications
            ? borrador.commercialNotifications : actual.commercialNotifications,
          dailySummary: borrador.dailySummary !== anterior.dailySummary ? borrador.dailySummary : actual.dailySummary,
          inventoryAlerts: borrador.inventoryAlerts !== anterior.inventoryAlerts ? borrador.inventoryAlerts : actual.inventoryAlerts,
        };
        this.guardados.set(actual);
        this.valores.set(combinado);
        this.estado.set('listo');
        if (this.cambios()) { this.guardar(); }
        else { this.mensaje.set('Las preferencias seleccionadas ya están guardadas.'); }
      },
      error: (error: unknown) => {
        if (!this.sesionVigente()) { return; }
        if (this.manejarErrorAcceso(error)) { return; }
        this.estado.set('error');
        this.mensaje.set('No fue posible conectar con el servicio. Tus cambios siguen en pantalla y todavía no se han guardado.');
      },
    });
  }

  private manejarErrorAcceso(error: unknown, resultadoIndeterminado = false): boolean {
    if (!(error instanceof HttpErrorResponse)) { return false; }
    if (error.status === 401) {
      this.estado.set('sesion');
      this.mensaje.set(resultadoIndeterminado
        ? 'La sesi\u00f3n no es v\u00e1lida. No fue posible confirmar si se guardaron las preferencias.'
        : 'La sesi\u00f3n no es v\u00e1lida. Vuelve a iniciar sesi\u00f3n para acceder a tus preferencias. Los cambios no se han guardado.');
      return true;
    }
    if (error.status === 403) {
      this.estado.set('denegado');
      this.mensaje.set(resultadoIndeterminado
        ? 'No tienes permiso para acceder a estas preferencias. No fue posible confirmar si se guardaron.'
        : 'No tienes permiso para acceder a estas preferencias. Los cambios no se han guardado.');
      return true;
    }
    return false;
  }

  abrirCuenta(): void { this.cuentaError.set(!this.session.abrirCuenta()); }
}



