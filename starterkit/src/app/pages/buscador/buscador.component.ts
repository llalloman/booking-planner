import { ChangeDetectionStrategy, Component, InjectionToken, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { A11yModule } from '@angular/cdk/a11y';
import { MaterialModule } from 'src/app/material.module';
import { TablerIconsModule } from 'angular-tabler-icons';
import { ConfiguracionBooking } from 'src/app/core/config/booking-config';
import { seleccionarAdaptador } from 'src/app/core/data/seleccion-adaptador';
import { environment } from 'src/environments/environment';

export const BUSCADOR_CONFIG = new InjectionToken<ConfiguracionBooking>('BUSCADOR_CONFIG', {
  factory: () => environment,
});

type Vista = 'lista' | 'cronograma' | 'mapa';
interface Espacio { id: string; nombre: string; ubicacion: string; canal: string; precio: string; estado: string; dias: string; }

@Component({ selector: 'app-buscador', imports: [MaterialModule, RouterLink, FormsModule, TablerIconsModule, A11yModule], templateUrl: './buscador.component.html', styleUrl: './buscador.component.scss', changeDetection: ChangeDetectionStrategy.OnPush })
export class BuscadorComponent {
  readonly simulado = seleccionarAdaptador(inject(BUSCADOR_CONFIG), {
    real: () => false,
    simulado: () => true,
  });
  readonly categorias = [{nombre:'Todos',icono:'compass'}, {nombre:'Punto de venta',icono:'building-store'}, {nombre:'Exterior',icono:'layout-grid'}, {nombre:'Digital',icono:'device-desktop'}, {nombre:'Revista',icono:'book'}, {nombre:'Audio',icono:'volume'}] as const;
  readonly espacios: readonly Espacio[] = this.simulado ? [
    {id:'FG-032',nombre:'Final de góndola · FG-032',ubicacion:'Megamaxi 6 de Diciembre',canal:'Punto de venta',precio:'$320 / día',estado:'Disponible',dias:'128 días sin reserva'},
    {id:'FG-041',nombre:'Final de góndola · FG-041',ubicacion:'Supermaxi El Bosque',canal:'Punto de venta',precio:'$210 / día',estado:'Disponible',dias:'94 días sin reserva'},
    {id:'PQ-360',nombre:'Paquete Quito Norte 360',ubicacion:'3 locales · Quito Norte',canal:'Punto de venta',precio:'$4.800 / paquete',estado:'Fechas alternativas',dias:'Nunca reservado'}
  ] : [];
  readonly categoria = signal('Todos'); readonly modo = signal<'filtros'|'ia'>('filtros'); readonly vista = signal<Vista>('lista');
  readonly buscado = signal(false); readonly seleccion = signal<readonly string[]>([]); readonly dialogo = signal(false);
  readonly resultados = computed(() => this.categoria() === 'Todos' ? this.espacios : this.espacios.filter(e => e.canal === this.categoria()));
  ubicacion = ''; fechaInicio = ''; fechaFin = ''; consulta = '';
  buscar(): void { this.buscado.set(true); this.vista.set('lista'); }
  cambiarModo(modo: 'filtros'|'ia'): void { this.modo.set(modo); this.buscado.set(false); }
  alternar(id: string): void {
    if (!this.espacios.some(espacio => espacio.id === id)) return;
    this.seleccion.update(items => items.includes(id) ? items.filter(x => x !== id) : [...items, id]);
  }
  readonly seleccionados = computed(() => this.espacios.filter(e => this.seleccion().includes(e.id)));
}
