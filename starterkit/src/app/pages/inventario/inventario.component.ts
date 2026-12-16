import { ChangeDetectionStrategy, Component, DestroyRef, InjectionToken, TemplateRef, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { LowerCasePipe } from '@angular/common';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MAT_DATE_LOCALE, provideNativeDateAdapter } from '@angular/material/core';
import { MatDialog } from '@angular/material/dialog';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { TablerIconsModule } from 'angular-tabler-icons';
import { MaterialModule } from 'src/app/material.module';
import { DATOS, RegistroInventario, SECCIONES, SeccionInventario } from './inventario-datos';
import { EstadoPantalla, estadoPantalla } from 'src/app/core/data/estado-pantalla';
import { environment } from 'src/environments/environment';
import { seleccionarAdaptador } from 'src/app/core/data/seleccion-adaptador';

export const INVENTARIO_SIMULADO = new InjectionToken<boolean>('INVENTARIO_SIMULADO', {
  factory: () => seleccionarAdaptador(environment, { real: () => false, simulado: () => true }),
});

@Component({selector:'app-inventario', imports:[ReactiveFormsModule, RouterLink, MaterialModule, TablerIconsModule, LowerCasePipe], providers:[provideNativeDateAdapter(), {provide:MAT_DATE_LOCALE,useValue:'es-EC'}], templateUrl:'./inventario.component.html', styleUrl:'./inventario.component.scss', changeDetection:ChangeDetectionStrategy.OnPush})
export class InventarioComponent {
  readonly estadoConsulta = signal<EstadoPantalla<true>>(inject(INVENTARIO_SIMULADO)
    ? estadoPantalla('exito', true, true) : estadoPantalla('vacio', false));
  private readonly route = inject(ActivatedRoute);
  private readonly destroyRef = inject(DestroyRef);
  private readonly dialog = inject(MatDialog);
  readonly secciones = SECCIONES;
  readonly ejemplosPeriodos = DATOS.periodos;
  readonly ejemplosActivos = DATOS.activos;
  readonly seccion = signal<SeccionInventario>('resumen');
  readonly seleccion = signal<RegistroInventario | null>(null);
  readonly modo = signal<'listado'|'detalle'|'nuevo'>('listado');
  readonly busqueda = new FormControl('', {nonNullable:true});
  readonly consulta = toSignal(this.busqueda.valueChanges, {initialValue:''});
  readonly estado = new FormControl('Todos', {nonNullable:true});
  readonly estadoActual = toSignal(this.estado.valueChanges, {initialValue:'Todos'});
  readonly titulo = computed(() => this.secciones.find(s => s.id === this.seccion()) ?? this.secciones[0]);
  readonly registros = computed(() => this.seccion() === 'resumen' ? [] : DATOS[this.seccion() as Exclude<SeccionInventario,'resumen'>]);
  readonly filtrados = computed(() => { const q = this.consulta().trim().toLocaleLowerCase('es'); const estado = this.estadoActual(); return this.registros().filter(item => (!q || [item.nombre,item.codigo,item.contexto,item.tipo].some(v => v.toLocaleLowerCase('es').includes(q))) && (estado === 'Todos' || item.estado === estado)); });
  readonly opcionesEstado = computed(() => [...new Set(this.registros().map(item => item.estado))]);
  readonly formulario = new FormGroup({nombre:new FormControl('',{nonNullable:true,validators:[Validators.required,Validators.maxLength(100)]}), descripcion:new FormControl('',{nonNullable:true}), contexto:new FormControl('Local',{nonNullable:true}), modelo:new FormControl('Por activo',{nonNullable:true}), desde:new FormControl<Date|null>(null), hasta:new FormControl<Date|null>(null), capacidad:new FormControl<number|null>(null,[Validators.min(0)])});
  readonly componentes = new FormControl<string[]>([],{nonNullable:true});
  readonly componentesEjemplo = [...DATOS.activos.slice(0,2),...DATOS.periodos.slice(0,2)];
  constructor() { this.route.data.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(data => { this.seccion.set((data['seccion'] as SeccionInventario) ?? 'resumen'); this.modo.set('listado'); this.seleccion.set(null); this.busqueda.setValue(''); this.estado.setValue('Todos'); }); }
  abrirDetalle(item: RegistroInventario): void { this.seleccion.set(item); this.modo.set('detalle'); }
  volver(): void { this.modo.set('listado'); this.seleccion.set(null); }
  nuevo(): void { this.formulario.reset({nombre:'',descripcion:'',contexto:'Local',modelo:'Por activo',desde:null,hasta:null,capacidad:null}); this.componentes.setValue([]); this.modo.set('nuevo'); }
  abrirDialogo(template: TemplateRef<unknown>): void { this.dialog.open(template,{width:'680px',maxWidth:'95vw',autoFocus:'first-tabbable',restoreFocus:true}); }
  alternarComponente(codigo:string, checked:boolean): void { const actuales = this.componentes.value; this.componentes.setValue(checked ? [...new Set([...actuales,codigo])] : actuales.filter(id => id !== codigo)); }
}
