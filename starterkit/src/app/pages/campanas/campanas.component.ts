import { ChangeDetectionStrategy, Component, InjectionToken, TemplateRef, computed, inject, signal } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { FormArray, FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { toSignal } from '@angular/core/rxjs-interop';
import { provideNativeDateAdapter } from '@angular/material/core';
import { RouterLink } from '@angular/router';
import { DatePipe, DecimalPipe } from '@angular/common';
import { MaterialModule } from 'src/app/material.module';
import { ConfiguracionBooking } from 'src/app/core/config/booking-config';
import { seleccionarAdaptador } from 'src/app/core/data/seleccion-adaptador';
import { environment } from 'src/environments/environment';

export const CAMPANAS_CONFIG = new InjectionToken<ConfiguracionBooking>('CAMPANAS_CONFIG', { factory: () => environment });

function fechaNoValida(fecha: Date | null | undefined): boolean {
  return fecha != null && !Number.isFinite(fecha.getTime());
}

interface Campana { id: string; nombre: string; cliente: string; estado: string; periodo: string; total: string; responsable: string; facturada: boolean; }
const CAMPANAS: readonly Campana[] = [
  {id:'CMP-2026-018',nombre:'Nutrición Q4 2026',cliente:'Nestlé',estado:'Cotización',periodo:'01–30 nov 2026',total:'$7.600',responsable:'Carlos Méndez',facturada:false},
  {id:'CMP-2026-017',nombre:'Navidad 2026',cliente:'Plumrose',estado:'Confirmado',periodo:'01 nov–15 dic',total:'$15.400',responsable:'Ana Torres',facturada:false},
  {id:'CMP-2026-016',nombre:'Lanzamiento',cliente:'Pronaca',estado:'En ejecución',periodo:'15 oct–15 nov',total:'$9.800',responsable:'María López',facturada:false},
  {id:'CMP-2026-015',nombre:'Temporada escolar',cliente:'P&G',estado:'Confirmado',periodo:'01–30 dic 2026',total:'$23.200',responsable:'Juan García',facturada:true},
  {id:'CMP-2026-014',nombre:'Sabores de temporada',cliente:'Coca-Cola',estado:'Finalizado',periodo:'01–15 oct 2026',total:'$12.000',responsable:'Ana Torres',facturada:false},
  {id:'CMP-2026-013',nombre:'Cuidado del hogar',cliente:'Unilever',estado:'Cancelado',periodo:'01–15 nov 2026',total:'$5.600',responsable:'Carlos Méndez',facturada:false}
];
@Component({selector:'app-campanas', imports:[ReactiveFormsModule,RouterLink,MaterialModule,DatePipe,DecimalPipe], providers:[provideNativeDateAdapter()], templateUrl:'./campanas.component.html',styleUrl:'./campanas.component.scss',changeDetection:ChangeDetectionStrategy.OnPush})
export class CampanasComponent {
  readonly simulado = seleccionarAdaptador(inject(CAMPANAS_CONFIG), { real: () => false, simulado: () => true });
  private readonly dialog = inject(MatDialog);
  readonly canjeForm = new FormGroup({
    valor:new FormControl<number|null>(null,[Validators.required,Validators.min(0)]),
    porcentaje:new FormControl<number|null>(60,[Validators.required,Validators.min(0),Validators.max(100)]),
    descripcion:new FormControl('',{nonNullable:true,validators:Validators.maxLength(500)}),
    referencia:new FormControl('',{nonNullable:true,validators:Validators.maxLength(120)})
  });
  readonly canjeValores = toSignal(this.canjeForm.valueChanges,{initialValue:this.canjeForm.value});
  readonly repartoCanje = computed(() => {
    const valor=this.canjeValores().valor;const porcentaje=this.canjeValores().porcentaje;
    if(valor==null||porcentaje==null||!Number.isFinite(valor)||!Number.isFinite(porcentaje)||valor<0||porcentaje<0||porcentaje>100)return null;
    const canje=Math.round(valor*100*porcentaje/100)/100;
    const monetario=Math.round((valor-canje)*100)/100;
    if (!Number.isFinite(canje) || !Number.isFinite(monetario)) return null;
    return {porcentaje,monetarioPorcentaje:100-porcentaje,canje,monetario};
  });
  readonly cotizacionForm = new FormGroup({emision:new FormControl<Date|null>(null),vigencia:new FormControl<Date|null>(null)});
  readonly cotizacionValores = toSignal(this.cotizacionForm.valueChanges,{initialValue:this.cotizacionForm.value});
  readonly fechasCotizacionNoValidas = computed(() => {
    const {emision,vigencia}=this.cotizacionValores();
    return fechaNoValida(emision) || fechaNoValida(vigencia);
  });
  readonly vigenciaInvalida = computed(() => {
    const {emision,vigencia}=this.cotizacionValores();
    return !!emision && !!vigencia && vigencia.getTime()<emision.getTime();
  });
  readonly documentoForm = new FormGroup({ tipo:new FormControl('Documento general',{nonNullable:true}), referencia:new FormControl('',{nonNullable:true,validators:Validators.maxLength(120)}) });
  readonly archivoNombre = signal('');
  readonly precioForm = new FormGroup({ tarifa:new FormControl('Normal',{nonNullable:true}), precio:new FormControl<number|null>(null,[Validators.required,Validators.min(0)]), cantidad:new FormControl<number|null>(1,[Validators.required,Validators.min(1)]), justificacion:new FormControl('',{nonNullable:true,validators:Validators.maxLength(500)}) });
  readonly precioValores = toSignal(this.precioForm.valueChanges,{initialValue:this.precioForm.value});
  readonly errorPrecio = signal('');
  readonly descuentoEjemplo = computed(() => {
    const item=this.precioItem();const valor=this.precioValores();
    if(!item || item.precio<=0 || valor.tarifa!=='Normal' || valor.precio==null || valor.precio<0)return null;
    return Math.max(0,100*(item.precio-valor.precio)/item.precio);
  });
  cambioTarifario(tarifa:string):void {
    if(tarifa !== 'Normal') this.precioForm.controls.precio.setValue(0);
    else if(this.precioItem()) this.precioForm.controls.precio.setValue(this.precioItem()!.precio);
    this.errorPrecio.set('');
  }
  readonly fechaItem = signal<{id:string;nombre:string}|null>(null);
  readonly fechasBorrador = signal<Record<string,readonly {desde:Date;hasta:Date}[]>>({});
  readonly rangosForm = new FormArray<FormGroup<{desde:FormControl<Date|null>;hasta:FormControl<Date|null>}>>([]);
  readonly errorFechas = signal('');
  agregarRango(desde:Date|null=null,hasta:Date|null=null):void {
    this.rangosForm.push(new FormGroup({desde:new FormControl<Date|null>(desde,Validators.required),hasta:new FormControl<Date|null>(hasta,Validators.required)}));
    this.errorFechas.set('');
  }
  quitarRango(indice:number):void {if(this.rangosForm.length>1){this.rangosForm.removeAt(indice);this.errorFechas.set('');}}
  abrirFechas(plantilla:TemplateRef<unknown>,item:{id:string;nombre:string}):void {
    this.fechaItem.set(item);this.errorFechas.set('');this.rangosForm.clear();
    const anteriores=this.fechasBorrador()[item.id];
    if(anteriores?.length){for(const rango of anteriores)this.agregarRango(rango.desde,rango.hasta);}
    else this.agregarRango(this.formulario.controls.desde.value,this.formulario.controls.hasta.value);
    this.dialog.open(plantilla,{width:'760px',maxWidth:'95vw'});
  }
  aplicarFechas():void {
    this.errorFechas.set('');this.rangosForm.markAllAsTouched();
    const item=this.fechaItem();if(this.rangosForm.invalid || !item)return;
    const rangos=this.rangosForm.getRawValue().map(rango=>({desde:rango.desde!,hasta:rango.hasta!}));
    if(rangos.some(rango=>!Number.isFinite(rango.desde.getTime()) || !Number.isFinite(rango.hasta.getTime()))){this.errorFechas.set('Ingresa una fecha válida en cada rango.');return;}
    if(rangos.some(rango=>rango.desde.getTime()>rango.hasta.getTime())){this.errorFechas.set('La fecha final debe ser igual o posterior a la inicial.');return;}
    const ordenados=[...rangos].sort((a,b)=>a.desde.getTime()-b.desde.getTime());
    if(ordenados.some((rango,i)=>i>0 && rango.desde.getTime()<=ordenados[i-1].hasta.getTime())){this.errorFechas.set('Los rangos no pueden tener fechas en común.');return;}
    this.fechasBorrador.update(actual=>({...actual,[item.id]:ordenados}));this.dialog.closeAll();
  }
  readonly precioItem = signal<{id:string; nombre:string; precio:number; unidad:string}|null>(null);
  readonly precioBorradores = signal<Record<string,{tarifa:string;precio:number;cantidad:number;justificacion:string}>>({});
  readonly convenioForm = new FormGroup({ nombre:new FormControl('',{nonNullable:true}), condiciones:new FormControl('',{nonNullable:true}), importe:new FormControl<number|null>(null,[Validators.min(0)]), cuotas:new FormArray<FormGroup<{emision:FormControl<Date|null>; vencimiento:FormControl<Date|null>; importe:FormControl<number|null>}>>([]) });
  readonly convenioValores = toSignal(this.convenioForm.valueChanges,{initialValue:this.convenioForm.value});
  readonly resumenConvenio = computed(() => {
    const datos=this.convenioValores();const cuotas=datos.cuotas ?? [];
    const importesValidos=cuotas.length>0 && cuotas.every(c=>c.importe!=null && Number.isFinite(c.importe) && c.importe>=0);
    const fechasNoValidas=cuotas.some(c=>fechaNoValida(c.emision) || fechaNoValida(c.vencimiento));
    const fechasInvalidas=cuotas.some(c=>c.emision && c.vencimiento && c.vencimiento.getTime()<c.emision.getTime());
    const fechasIncompletas=cuotas.some(c=>!c.emision || !c.vencimiento);
    const totalCalculado=importesValidos ? cuotas.reduce((s,c)=>s+Math.round(c.importe!*100),0)/100 : null;
    const total=totalCalculado!==null && Number.isFinite(totalCalculado) ? totalCalculado : null;
    const acordado=datos.importe;
    const diferenciaCalculada=total!==null && acordado!=null && Number.isFinite(acordado) && acordado>=0 ? (Math.round(acordado*100)-Math.round(total*100))/100 : null;
    const diferencia=diferenciaCalculada!==null && Number.isFinite(diferenciaCalculada) ? diferenciaCalculada : null;
    const calculoNoValido=(totalCalculado!==null && total===null) || (diferenciaCalculada!==null && diferencia===null);
    return {total,diferencia,calculoNoValido,fechasNoValidas,fechasInvalidas,fechasIncompletas};
  });
  abrirDocumento(plantilla:TemplateRef<unknown>,tipo='Documento general'):void {this.documentoForm.reset({tipo,referencia:''});this.archivoNombre.set('');this.dialog.open(plantilla,{width:'640px',maxWidth:'95vw'});}
  seleccionarArchivo(event:Event):void {const input=event.target as HTMLInputElement;this.archivoNombre.set(input.files?.item(0)?.name ?? '');}
  abrirPrecio(plantilla:TemplateRef<unknown>, item:{id:string;nombre:string;precio:number;unidad:string}):void {const anterior=this.precioBorradores()[item.id];this.precioItem.set(item);this.errorPrecio.set('');this.precioForm.reset(anterior ?? {tarifa:'Normal',precio:item.precio,cantidad:1,justificacion:''});this.dialog.open(plantilla,{width:'700px',maxWidth:'95vw'});}
  guardarPrecio():void {
    this.errorPrecio.set('');this.precioForm.markAllAsTouched();
    const item=this.precioItem();const v=this.precioForm.getRawValue();
    if(this.precioForm.invalid||!item||v.precio===null||v.cantidad===null)return;
    if(!Number.isFinite(v.precio)||!Number.isSafeInteger(v.cantidad)){this.errorPrecio.set('La tarifa debe ser válida y la cantidad debe ser un número entero representable.');return;}
    if(v.tarifa!=='Normal'&&v.precio!==0){this.errorPrecio.set('La tarifa corporativa o de bonificación debe ser cero en este ejemplo.');return;}
    if(v.tarifa==='Normal'&&item.precio>0&&v.precio<item.precio*0.9&&!v.justificacion.trim()){this.errorPrecio.set('Indica la justificación del descuento superior al 10 % de ejemplo.');return;}
    this.precioBorradores.update(actual=>({...actual,[item.id]:{...v,precio:v.precio!,cantidad:v.cantidad!,justificacion:v.justificacion.trim()}}));this.dialog.closeAll();
  }
  readonly reduccionCuotasPendiente = signal<number | null>(null);
  readonly errorReduccionCuotas = signal('');
  private reduccionSigueVigente: (() => boolean) | null = null;
  generarCuotas():void {
    this.reduccionCuotasPendiente.set(null);
    this.errorReduccionCuotas.set('');
    this.reduccionSigueVigente = null;
    if(this.facturas.invalid || !Number.isInteger(this.facturas.value)) {this.facturas.markAsTouched();return;}
    const cuotas=this.convenioForm.controls.cuotas;
    const eliminadas=cuotas.controls.slice(this.facturas.value);
    if(eliminadas.some(cuota => Object.values(cuota.getRawValue()).some(valor => valor !== null))) {
      const snapshot = eliminadas.map(cuota => ({
        cuota,
        emision: cuota.controls.emision.value?.getTime(),
        vencimiento: cuota.controls.vencimiento.value?.getTime(),
        importe: cuota.controls.importe.value,
      }));
      this.reduccionSigueVigente = () => {
        const actuales = cuotas.controls.slice(this.facturas.value);
        return actuales.length === snapshot.length && snapshot.every((anterior, indice) => {
          const actual = actuales[indice];
          return actual === anterior.cuota
            && Object.is(actual.controls.emision.value?.getTime(), anterior.emision)
            && Object.is(actual.controls.vencimiento.value?.getTime(), anterior.vencimiento)
            && Object.is(actual.controls.importe.value, anterior.importe);
        });
      };
      this.reduccionCuotasPendiente.set(this.facturas.value);
      return;
    }
    this.ajustarCuotas(this.facturas.value);
  }
  confirmarReduccionCuotas():void {
    const cantidad=this.reduccionCuotasPendiente();
    this.reduccionCuotasPendiente.set(null);
    const vigente = this.reduccionSigueVigente;
    this.reduccionSigueVigente = null;
    if(cantidad === null || this.facturas.invalid || this.facturas.value !== cantidad || !vigente?.()) {
      this.errorReduccionCuotas.set('Las cuotas o la cantidad cambiaron. Revisa y vuelve a preparar la reducción.');
      return;
    }
    this.ajustarCuotas(cantidad);
  }
  private ajustarCuotas(cantidad:number):void {
    const cuotas=this.convenioForm.controls.cuotas;
    while(cuotas.length<cantidad){cuotas.push(new FormGroup({emision:new FormControl<Date|null>(null),vencimiento:new FormControl<Date|null>(null),importe:new FormControl<number|null>(null,[Validators.min(0)])}));}
    while(cuotas.length>cantidad){cuotas.removeAt(cuotas.length-1);}
  }
  readonly campanas = CAMPANAS;
  readonly estados = ['Cotización','Confirmado','En ejecución','Finalizado','Cancelado'];
  readonly pasos = ['Datos generales','Activos y paquetes','Fechas y capacidad','Precios','Cotización','Reserva'];
  readonly consulta = new FormControl('',{nonNullable:true});
  readonly estado = new FormControl('Todos',{nonNullable:true});
  readonly filtroFacturacion = new FormControl('Todas',{nonNullable:true});
  readonly facturacionActual = toSignal(this.filtroFacturacion.valueChanges,{initialValue:'Todas'});
  readonly clienteFiltro = new FormControl('Todos',{nonNullable:true});
  readonly responsableFiltro = new FormControl('Todos',{nonNullable:true});
  readonly clienteActual = toSignal(this.clienteFiltro.valueChanges,{initialValue:'Todos'});
  readonly responsableActual = toSignal(this.responsableFiltro.valueChanges,{initialValue:'Todos'});
  readonly clientes = [...new Set(CAMPANAS.map(c => c.cliente))];
  readonly responsables = [...new Set(CAMPANAS.map(c => c.responsable))];
  readonly seleccionCampanas = signal<readonly string[]>([]);
  readonly seleccionVisible = computed(() => this.filtradas().filter(c => this.seleccionCampanas().includes(c.id)).length);
  alternarCampana(id:string,checked:boolean):void {this.seleccionCampanas.update(actual=>checked?[...new Set([...actual,id])]:actual.filter(item=>item!==id));}
  seleccionarVisibles(checked:boolean):void {const ids=this.filtradas().map(c=>c.id);this.seleccionCampanas.update(actual=>checked?[...new Set([...actual,...ids])]:actual.filter(id=>!ids.includes(id)));}
  readonly texto = toSignal(this.consulta.valueChanges,{initialValue:''});
  readonly estadoActual = toSignal(this.estado.valueChanges,{initialValue:'Todos'});
  readonly filtradas = computed(() => { const texto=this.texto().trim().toLocaleLowerCase('es'); return this.campanas.filter(c => (this.estadoActual()==='Todos'||c.estado===this.estadoActual()) && (this.clienteActual()==='Todos'||c.cliente===this.clienteActual()) && (this.responsableActual()==='Todos'||c.responsable===this.responsableActual()) && (this.facturacionActual()==='Todas'||(this.facturacionActual()==='Facturada' ? c.facturada : !c.facturada)) && (!texto||[c.nombre,c.id,c.cliente].some(v=>v.toLocaleLowerCase('es').includes(texto)))); });
  readonly totales = computed(() => this.estados.map(estado=>({estado,cantidad:this.campanas.filter(c=>c.estado===estado).length})));
  readonly activos = [
    {id:'FG-032',nombre:'Final de góndola',medio:'Punto de venta',detalle:'Megamaxi 6 de Diciembre',precio:320,unidad:'día'},
    {id:'DG-014',nombre:'Degustación',medio:'Punto de venta',detalle:'Supermaxi El Bosque',precio:180,unidad:'día'},
    {id:'MAXI-11',nombre:'Revista Maxi',medio:'Revista',detalle:'Edición de ejemplo',precio:400,unidad:'media página'},
    {id:'TT-MAXI',nombre:'TikTok Maxi',medio:'Digital',detalle:'Publicación de ejemplo',precio:450,unidad:'video'},
    {id:'WEB-SMX',nombre:'supermaxi.com',medio:'Digital',detalle:'Banner de ejemplo',precio:60,unidad:'1.000 impresiones'},
    {id:'PQT-001',nombre:'Paquete Quito Norte 360',medio:'Paquete',detalle:'Selección agrupada de ejemplo',precio:4800,unidad:'paquete'}
  ] as const;
  readonly variante = new FormControl('Central',{nonNullable:true});
  readonly tipoTarifa = new FormControl('Normal',{nonNullable:true});
  readonly facturacion = new FormControl('No facturada',{nonNullable:true});
  readonly referenciaFactura = new FormControl('',{nonNullable:true,validators:Validators.maxLength(120)});
  readonly vistaFactura = signal<{estado:string;referencia:string}|null>(null);
  readonly errorFactura = signal('');
  readonly pestanaFicha = signal(0);
  actualizarBorradorFactura():void {
    this.errorFactura.set('');this.vistaFactura.set(null);this.referenciaFactura.markAsTouched();
    const estado=this.facturacion.value;const referencia=this.referenciaFactura.value.trim();
    if(estado !== 'No facturada' && !referencia){this.errorFactura.set('Ingresa la referencia de factura o documento.');return;}
    if(this.referenciaFactura.invalid)return;
    this.vistaFactura.set({estado,referencia});
  }
  cambiarFactura():void {this.errorFactura.set('');this.vistaFactura.set(null);}

  readonly facturas = new FormControl(1,{nonNullable:true,validators:[Validators.required,Validators.min(1),Validators.max(12)]});
  readonly observacion = new FormControl('',{nonNullable:true,validators:Validators.maxLength(500)});
  readonly documentos = ['Contrato','Cotización','Factura','Documento general'] as const;
  readonly buscarActivo = new FormControl('',{nonNullable:true});
  readonly medioActivo = new FormControl('Todos',{nonNullable:true});
  readonly textoActivo = toSignal(this.buscarActivo.valueChanges,{initialValue:''});
  readonly medioActual = toSignal(this.medioActivo.valueChanges,{initialValue:'Todos'});
  readonly mediosActivos = [...new Set(this.activos.map(item=>item.medio))];
  readonly activosFiltrados = computed(() => {
    const texto=this.textoActivo().trim().toLocaleLowerCase('es');const medio=this.medioActual();
    return this.activos.filter(item=>(medio==='Todos'||item.medio===medio)&&(!texto||[item.id,item.nombre,item.medio,item.detalle].some(valor=>valor.toLocaleLowerCase('es').includes(texto))));
  });
  limpiarActivos():void {this.buscarActivo.setValue('');this.medioActivo.setValue('Todos');}
  readonly seleccionActivos = signal<readonly string[]>([]);
  readonly activosElegidos = computed(() => this.activos.filter(item => this.seleccionActivos().includes(item.id)));
  alternarActivo(id:string, seleccionado:boolean):void { this.seleccionActivos.update(items => seleccionado ? [...new Set([...items,id])] : items.filter(item => item !== id)); }
  avanzar():void { if (this.paso() < 5) this.paso.update(paso => paso + 1); }
  retroceder():void { if (this.paso() > 0) this.paso.update(paso => paso - 1); }
  readonly vista = signal<'lista'|'nueva'|'detalle'>('lista');
  readonly paso = signal(0);
  readonly seleccionada = signal<Campana|null>(null);
  readonly guia = signal(true);
  readonly formulario = new FormGroup({cliente:new FormControl('',{nonNullable:true,validators:Validators.required}),contacto:new FormControl('',{nonNullable:true,validators:Validators.required}),nombre:new FormControl('',{nonNullable:true,validators:Validators.required}),objetivo:new FormControl('',{nonNullable:true,validators:Validators.required}),responsable:new FormControl('',{nonNullable:true,validators:Validators.required}),referencia:new FormControl('',{nonNullable:true}),desde:new FormControl<Date|null>(null),hasta:new FormControl<Date|null>(null),presupuesto:new FormControl<number|null>(null)});
  nueva():void { this.cotizacionForm.reset(); this.limpiarActivos(); this.fechasBorrador.set({}); this.precioBorradores.set({}); this.variante.reset(); this.tipoTarifa.reset(); this.seleccionActivos.set([]); this.formulario.reset(); this.paso.set(0); this.vista.set('nueva'); }
  detalle(c:Campana):void {this.pestanaFicha.set(0);this.reduccionCuotasPendiente.set(null);this.referenciaFactura.reset();this.cambiarFactura();this.canjeForm.reset({valor:null,porcentaje:60,descripcion:'',referencia:''});this.convenioForm.reset();this.convenioForm.controls.cuotas.clear();this.facturacion.setValue(c.facturada ? 'Facturada' : 'No facturada');this.facturas.reset();this.observacion.reset();this.seleccionada.set(c);this.vista.set('detalle');}
  volver():void {this.vista.set('lista');}
  continuar():void {if(this.formulario.invalid){this.formulario.markAllAsTouched();return;} this.paso.set(1);}
  limpiar():void {this.consulta.setValue('');this.estado.setValue('Todos');this.clienteFiltro.setValue('Todos');this.responsableFiltro.setValue('Todos');this.filtroFacturacion.setValue('Todas');}
}
