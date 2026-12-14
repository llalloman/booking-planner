import { ChangeDetectionStrategy, Component, InjectionToken, TemplateRef, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { MAT_DATE_LOCALE, provideNativeDateAdapter } from '@angular/material/core';
import { MatDialog } from '@angular/material/dialog';
import { TablerIconsModule } from 'angular-tabler-icons';
import { MaterialModule } from 'src/app/material.module';
import { ConfiguracionBooking } from 'src/app/core/config/booking-config';
import { seleccionarAdaptador } from 'src/app/core/data/seleccion-adaptador';
import { environment } from 'src/environments/environment';

export const REPORTES_CONFIG = new InjectionToken<ConfiguracionBooking>('REPORTES_CONFIG', {
  factory: () => environment,
});

interface Fila { nombre: string; fisica: string; valorizada: string; contratado: string; }
interface Desglose { titulo: string; subtitulo: string; icono: string; filas: readonly Fila[]; }

@Component({
  selector: 'app-reportes', imports: [DatePipe, ReactiveFormsModule, MaterialModule, TablerIconsModule],
  providers: [provideNativeDateAdapter(), { provide: MAT_DATE_LOCALE, useValue: 'es-EC' }], templateUrl: './reportes.component.html', styleUrl: './reportes.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ReportesComponent {
  readonly simulado = seleccionarAdaptador(inject(REPORTES_CONFIG), {
    real: () => false,
    simulado: () => true,
  });
  private readonly dialog = inject(MatDialog);
  readonly rango = new FormGroup({ desde: new FormControl<Date | null>(null), hasta: new FormControl<Date | null>(null) });
  readonly comparacionA = new FormGroup({ desde: new FormControl<Date | null>(null), hasta: new FormControl<Date | null>(null) });
  readonly comparacionB = new FormGroup({ desde: new FormControl<Date | null>(null), hasta: new FormControl<Date | null>(null) });
  readonly rangosComparacion = [{nombre:'Periodo A',form:this.comparacionA},{nombre:'Periodo B',form:this.comparacionB}];
  readonly fechaActual = new Date();
  readonly consulta = new FormControl('');
  readonly incluirNoEndemicos = new FormControl(true);
  readonly campos = [
    {clave:'pais',nombre:'País',opciones:['Ecuador']}, {clave:'empresa',nombre:'Empresa',opciones:['Todas','Corporación Favorita']},
    {clave:'filial',nombre:'Filial',opciones:['Todas']}, {clave:'formato',nombre:'Formato',opciones:['Todos','Megamaxi','Supermaxi','Akí / Gran Akí']},
    {clave:'ubicacion',nombre:'Ubicación / local',opciones:['Todas','Quito Norte','Costa']}, {clave:'canal',nombre:'Canal',opciones:['Todos','Punto de venta','Exterior','Digital / CRM']},
    {clave:'medio',nombre:'Medio',opciones:['Todos','Pantallas digitales','Final de góndola']}, {clave:'estadoComercial',nombre:'Estado comercial de ejemplo',opciones:['Todos','Confirmada','Reservada','Cotización']}, {clave:'estadoOperativo',nombre:'Estado operativo de ejemplo',opciones:['Todos','En ejecución']},
    {clave:'facturacion',nombre:'Facturación',opciones:['Todos','Facturada','Parcial','No facturada']}, {clave:'clasificacion',nombre:'Clasificación',opciones:['Todos','Endémico','No endémico']}
  ] as const;
  readonly filtro = new FormGroup({ pais: new FormControl('Ecuador'), empresa: new FormControl('Todas'), filial: new FormControl('Todas'), formato: new FormControl('Todos'), ubicacion: new FormControl('Todas'), canal: new FormControl('Todos'), medio: new FormControl('Todos'), estadoComercial: new FormControl('Todos'), estadoOperativo: new FormControl('Todos'), facturacion: new FormControl('Todos'), clasificacion: new FormControl('Todos') });
  readonly vista = signal<'monitoreo' | 'comparar'>('monitoreo');
  readonly periodo = signal<'hoy' | 'rango'>('hoy');
  readonly detalle = signal<Desglose | null>(null);
  readonly metricas = [{nombre:'Ocupación física',valor:'68,4%',nota:'4.788 / 7.000 activos', color:'verde'}, {nombre:'Ocupación valorizada',valor:'76,2%',nota:'Contratado / potencial',color:'violeta'}, {nombre:'Valor contratado',valor:'USD 124.800',nota:'Importe imputable al corte',color:'rojo'}, {nombre:'Anunciantes',valor:'126',nota:'Clientes únicos',color:'azul'}, {nombre:'Inventario total',valor:'7.000',nota:'Activos físicos habilitados',color:'rosa'}] as const;
  readonly prioridades = [{numero:'17',titulo:'Campañas por finalizar',descripcion:'Campañas que terminan en las próximas 48 horas.',accion:'Revisar'}, {numero:'7',titulo:'Evidencias pendientes',descripcion:'Pruebas pendientes de revisión operativa.',accion:'Completar'}, {numero:'12',titulo:'Capacidad subocupada',descripcion:'Activos con potencial disponible.',accion:'Explorar'}] as const;
  readonly desgloses: readonly Desglose[] = [
    {titulo:'Por formato',subtitulo:'Distribución por formato',icono:'building-store',filas:[{nombre:'Megamaxi',fisica:'82%',valorizada:'88%',contratado:'USD 43.000'},{nombre:'Supermaxi',fisica:'76%',valorizada:'82%',contratado:'USD 39.000'},{nombre:'Akí / Gran Akí',fisica:'61%',valorizada:'68%',contratado:'USD 25.000'},{nombre:'Otros formatos',fisica:'48%',valorizada:'55%',contratado:'USD 17.800'}]},
    {titulo:'Por zona / región',subtitulo:'Distribución territorial',icono:'map-pin',filas:[{nombre:'Sierra Norte',fisica:'79%',valorizada:'86%',contratado:'USD 36.700'},{nombre:'Sierra Centro',fisica:'71%',valorizada:'78%',contratado:'USD 31.500'},{nombre:'Costa',fisica:'66%',valorizada:'72%',contratado:'USD 30.600'},{nombre:'Sierra Sur',fisica:'63%',valorizada:'69%',contratado:'USD 26.000'}]},
    {titulo:'Por cliente',subtitulo:'Ranking por valor contratado',icono:'users',filas:[{nombre:'Nestlé · CF-00482',fisica:'82%',valorizada:'88%',contratado:'USD 18.000'},{nombre:'Unilever · CF-00416',fisica:'74%',valorizada:'81%',contratado:'USD 15.000'},{nombre:'PepsiCo · CF-00207',fisica:'65%',valorizada:'70%',contratado:'USD 13.000'},{nombre:'AJE · CF-00618',fisica:'54%',valorizada:'61%',contratado:'USD 10.800'}]},
    {titulo:'Por canal',subtitulo:'Distribución por canal',icono:'chart-dots',filas:[{nombre:'Punto de venta',fisica:'84%',valorizada:'90%',contratado:'USD 56.200'},{nombre:'Exterior',fisica:'69%',valorizada:'75%',contratado:'USD 18.700'},{nombre:'Activaciones',fisica:'61%',valorizada:'67%',contratado:'USD 15.600'},{nombre:'Digital / CRM',fisica:'52%',valorizada:'59%',contratado:'USD 12.500'}]},
    {titulo:'Por medio',subtitulo:'Brecha física y valorizada',icono:'device-desktop',filas:[{nombre:'Pantallas digitales',fisica:'85%',valorizada:'91%',contratado:'USD 32.400'},{nombre:'Final de góndola',fisica:'78%',valorizada:'84%',contratado:'USD 28.600'},{nombre:'Activaciones',fisica:'64%',valorizada:'71%',contratado:'USD 22.200'},{nombre:'Señalización',fisica:'55%',valorizada:'61%',contratado:'USD 14.800'}]},
    {titulo:'Estados de ejemplo',subtitulo:'Clasificación pendiente de validación',icono:'checklist',filas:[{nombre:'Confirmada',fisica:'83%',valorizada:'89%',contratado:'USD 48.600'},{nombre:'En ejecución',fisica:'78%',valorizada:'86%',contratado:'USD 42.700'},{nombre:'Reservada',fisica:'57%',valorizada:'63%',contratado:'USD 21.300'},{nombre:'Cotización',fisica:'35%',valorizada:'42%',contratado:'USD 12.200'}]},
    {titulo:'Por departamento / sector',subtitulo:'Distribución por sector',icono:'category',filas:[{nombre:'Bebidas',fisica:'82%',valorizada:'87%',contratado:'USD 29.800'},{nombre:'Lácteos',fisica:'73%',valorizada:'80%',contratado:'USD 25.300'},{nombre:'Cuidado personal',fisica:'65%',valorizada:'72%',contratado:'USD 21.100'},{nombre:'Tecnología',fisica:'54%',valorizada:'61%',contratado:'USD 16.600'}]},
    {titulo:'Por facturación',subtitulo:'Distribución financiera',icono:'receipt',filas:[{nombre:'Facturada',fisica:'88%',valorizada:'93%',contratado:'USD 74.900'},{nombre:'Parcial',fisica:'62%',valorizada:'68%',contratado:'USD 27.500'},{nombre:'No facturada',fisica:'48%',valorizada:'55%',contratado:'USD 22.400'},{nombre:'Con novedad',fisica:'18%',valorizada:'24%',contratado:'USD 4.800'}]}
  ];
  abrir(plantilla: TemplateRef<unknown>): void { this.dialog.open(plantilla, { width: '900px', maxWidth: '95vw', autoFocus: 'first-tabbable', restoreFocus: true }); }
  abrirDetalle(item: Desglose, plantilla: TemplateRef<unknown>): void { this.detalle.set(item); this.abrir(plantilla); }
  seleccionarHoy(): void { this.periodo.set('hoy'); this.rango.reset(); }
  seleccionarRango(): void { this.periodo.set('rango'); }
  limpiarFiltros(): void { this.incluirNoEndemicos.setValue(true); this.filtro.reset({pais:'Ecuador',empresa:'Todas',filial:'Todas',formato:'Todos',ubicacion:'Todas',canal:'Todos',medio:'Todos',estadoComercial:'Todos',estadoOperativo:'Todos',facturacion:'Todos',clasificacion:'Todos'}); }
}
