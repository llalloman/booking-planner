import { ChangeDetectionStrategy, Component, DestroyRef, TemplateRef, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MAT_DATE_LOCALE, provideNativeDateAdapter } from '@angular/material/core';
import { MatDialog } from '@angular/material/dialog';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { MaterialModule } from 'src/app/material.module';
import { SECCIONES, SeccionOperacion, Tarea, Plan } from './operacion-datos';
import { crearAdaptadorOperacion } from './operacion-adaptador';
import { EstadoPantalla, estadoPantalla } from 'src/app/core/data/estado-pantalla';
import { OPERACION_SIMULADA } from './operacion-modo';

@Component({selector:'app-operacion', imports:[ReactiveFormsModule, RouterLink, MaterialModule], providers:[provideNativeDateAdapter(),{provide:MAT_DATE_LOCALE,useValue:'es-EC'}], templateUrl:'./operacion.component.html', styleUrl:'./operacion.component.scss', changeDetection:ChangeDetectionStrategy.OnPush})
export class OperacionComponent {
  private readonly resultado = crearAdaptadorOperacion(inject(OPERACION_SIMULADA)).consultar();
  readonly estadoConsulta = signal<EstadoPantalla<true>>(this.resultado.estado === 'exito'
    ? estadoPantalla('exito', true, true) : estadoPantalla('vacio', false));
  private readonly route = inject(ActivatedRoute);
  private readonly destroyRef = inject(DestroyRef);
  private readonly dialog = inject(MatDialog);
  readonly seccion = signal<SeccionOperacion>('centro');
  readonly titulo = computed(() => SECCIONES.find(s => s.id === this.seccion()) ?? SECCIONES[0]);
  readonly tarea = signal<Tarea | null>(null);
  readonly plan = signal<Plan | null>(null);
  readonly modo = signal<'lista'|'detalle-tarea'|'detalle-plan'|'nueva-tarea'>('lista');
  readonly equipo = this.resultado.estado === 'exito' ? this.resultado.datos.equipo : [];
  readonly tareas = this.resultado.estado === 'exito' ? this.resultado.datos.tareas : [];
  readonly planes = this.resultado.estado === 'exito' ? this.resultado.datos.planes : [];
  readonly plantillas = this.resultado.estado === 'exito' ? this.resultado.datos.plantillas : [];
  readonly estadosPlan = ['Sin asignar','Planificando','En ejecución'] as const;
  readonly consulta = new FormControl('',{nonNullable:true}); readonly texto = toSignal(this.consulta.valueChanges,{initialValue:''});
  readonly estado = new FormControl('Todos',{nonNullable:true}); readonly estadoValor = toSignal(this.estado.valueChanges,{initialValue:'Todos'});
  readonly responsable = new FormControl('Todos',{nonNullable:true}); readonly responsableValor = toSignal(this.responsable.valueChanges,{initialValue:'Todos'});
  readonly fecha = new FormControl<Date | null>(null);
  readonly fechaValor = toSignal(this.fecha.valueChanges,{initialValue:null});
  readonly crear = new FormGroup({nombre:new FormControl('',{nonNullable:true,validators:[Validators.required,Validators.maxLength(120)]}), tipo:new FormControl('Implementación',{nonNullable:true}), responsable:new FormControl('',{nonNullable:true}), fecha:new FormControl<Date | null>(null), instrucciones:new FormControl('',{nonNullable:true}), evidencia:new FormControl(false,{nonNullable:true})});
  readonly tareasFiltradas = computed(() => {const q=this.texto().trim().toLocaleLowerCase('es'); const estado=this.estadoValor(); const responsable=this.responsableValor(); const fecha=this.fechaValor(); const dia=fecha ? `${fecha.getFullYear()}-${String(fecha.getMonth()+1).padStart(2,'0')}-${String(fecha.getDate()).padStart(2,'0')}` : ''; return this.tareas.filter(t => (!q || [t.nombre,t.id,t.campana,t.ubicacion].some(s=>s.toLocaleLowerCase('es').includes(q))) && (estado==='Todos'||t.estado===estado) && (responsable==='Todos'||t.responsable===responsable) && (!dia||t.fecha===dia)); });
  readonly diasCalendario = [
    { fecha: '2026-10-26', etiqueta: 'Lun 26' }, { fecha: '2026-10-27', etiqueta: 'Mar 27' },
    { fecha: '2026-10-28', etiqueta: 'Mié 28' }, { fecha: '2026-10-29', etiqueta: 'Jue 29' },
    { fecha: '2026-10-30', etiqueta: 'Vie 30' }, { fecha: '2026-10-31', etiqueta: 'Sáb 31' },
    { fecha: '2026-11-01', etiqueta: 'Dom 1' }
  ] as const;
  readonly calendario = computed(() => {
    const tareas = this.tareasFiltradas();
    const responsables = [...new Set([...this.equipo.map(persona => persona.nombre), ...this.tareas.map(item => item.responsable)])];
    return responsables
      .filter(nombre => this.responsableValor() === 'Todos' || this.responsableValor() === nombre)
      .map(nombre => ({ nombre, dias: this.diasCalendario.map(dia => ({ ...dia, tareas: tareas.filter(item => item.responsable === nombre && item.fecha === dia.fecha) })) }));
  });
  readonly resumenTareas = computed(() => ['Vencida', 'Pendiente', 'En ejecución', 'Bloqueada'].map(estado => ({
    estado, cantidad: this.tareasFiltradas().filter(item => item.estado === estado).length
  })));
  readonly planesFiltrados = computed(() => {const q=this.texto().trim().toLocaleLowerCase('es'); return this.planes.filter(p => (!q || [p.id,p.nombre,p.cliente].some(s=>s.toLocaleLowerCase('es').includes(q))) && (this.estadoValor()==='Todos'||p.estado===this.estadoValor()));});
  readonly tareasDelPlan = computed(() => this.tareas.filter(t => !!this.plan() && t.campana.includes(this.plan()!.id)));
  readonly equipoFiltrado = computed(() => {const q=this.texto().trim().toLocaleLowerCase('es'); return this.equipo.filter(p=>!q || [p.nombre,p.perfil,p.alcance].some(s=>s.toLocaleLowerCase('es').includes(q)));});
  readonly notificaciones = new FormGroup({aplicacion:new FormControl(true),correo:new FormControl(true),recordatorio:new FormControl(true)});
  constructor() {this.route.data.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(data=>{this.seccion.set((data['seccion'] as SeccionOperacion) ?? 'centro');this.modo.set('lista');this.tarea.set(null);this.plan.set(null);this.consulta.setValue('');this.estado.setValue('Todos');this.responsable.setValue('Todos');this.fecha.setValue(null);});}
  abrirTarea(item:Tarea):void {this.tarea.set(item);this.modo.set('detalle-tarea');}
  abrirPlan(item:Plan):void {this.plan.set(item);this.modo.set('detalle-plan');}
  volver():void {this.modo.set('lista');this.tarea.set(null);this.plan.set(null);}
  nuevaTarea():void {this.crear.reset({nombre:'',tipo:'Implementación',responsable:'',fecha:null,instrucciones:'',evidencia:false});this.modo.set('nueva-tarea');}
  abrir(plantilla:TemplateRef<unknown>):void {this.dialog.open(plantilla,{width:'680px',maxWidth:'95vw',autoFocus:'first-tabbable',restoreFocus:true});}
  limpiar():void {this.consulta.setValue('');this.estado.setValue('Todos');this.responsable.setValue('Todos');this.fecha.setValue(null);}
}
