import { ChangeDetectionStrategy, Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MAT_DATE_LOCALE, provideNativeDateAdapter } from '@angular/material/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { MaterialModule } from 'src/app/material.module';
import { crearAdaptadorOperacion } from '../operacion-adaptador';
import { OPERACION_SIMULADA } from '../operacion-modo';

type Flujo = 'perfil'|'evidencia'|'incidencia'|'cierre'|'asignaciones'|'colaboradores'|'implementacion'|'notificaciones'|'preferencias'|'cambios'|'frente'|'plantilla'|'comunicacion';
const TITULOS: Record<Flujo,string> = {perfil:'Asignar perfil y alcance operativo',evidencia:'Revisar evidencia operativa',incidencia:'Resolver incidencia operativa',cierre:'Cerrar operación de campaña',asignaciones:'Asignar responsables y planificar',colaboradores:'Colaboradores de implementación',implementacion:'FG-032 · Implementación',notificaciones:'Notificaciones operativas',preferencias:'Preferencias y enrutamiento',cambios:'Reconciliar cambios de campaña',frente:'Configurar frente de trabajo',plantilla:'Plantillas operativas',comunicacion:'Notificar al equipo'};
@Component({selector:'app-flujo-operativo',imports:[ReactiveFormsModule,RouterLink,MaterialModule],providers:[provideNativeDateAdapter(),{provide:MAT_DATE_LOCALE,useValue:'es-EC'}],templateUrl:'./flujo-operativo.component.html',styleUrl:'./flujo-operativo.component.scss',changeDetection:ChangeDetectionStrategy.OnPush})
export class FlujoOperativoComponent {
  readonly simulado = inject(OPERACION_SIMULADA);
  private readonly resultado = crearAdaptadorOperacion(this.simulado).consultar();
  private readonly route=inject(ActivatedRoute); private readonly destroyRef=inject(DestroyRef);
  readonly flujo=signal<Flujo>('evidencia'); readonly titulo=computed(()=>TITULOS[this.flujo()]); readonly equipo=this.resultado.estado === 'exito' ? this.resultado.datos.equipo : []; readonly tareas=this.resultado.estado === 'exito' ? this.resultado.datos.tareas : [];
  readonly filtros=new FormGroup({buscar:new FormControl('',{nonNullable:true}), estado:new FormControl('Todos',{nonNullable:true})});
  readonly fecha=new FormControl<Date|null>(null);
  readonly mensaje=new FormGroup({asunto:new FormControl('',{nonNullable:true,validators:[Validators.required,Validators.maxLength(120)]}), contenido:new FormControl('',{nonNullable:true,validators:Validators.required}), aplicacion:new FormControl(true),correo:new FormControl(false)});
  readonly preferencias=new FormGroup({aplicacion:new FormControl(true),correo:new FormControl(true),flujo:new FormControl(false),recordatorio:new FormControl(true)});
  readonly controles=new FormGroup({identidad:new FormControl(false),ubicacion:new FormControl(false),completa:new FormControl(false),fecha:new FormControl(false),comentario:new FormControl('',{nonNullable:true})});
  readonly seleccion=signal<readonly string[]>([]);
  constructor(){this.route.data.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(data=>{this.flujo.set(data['flujo'] as Flujo);this.seleccion.set([]);this.filtros.reset({buscar:'',estado:'Todos'});});}
  alternar(nombre:string,activo:boolean):void{this.seleccion.update(xs=>activo?[...new Set([...xs,nombre])]:xs.filter(x=>x!==nombre));}
}
