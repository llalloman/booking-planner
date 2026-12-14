export type SeccionInventario = 'resumen' | 'canales' | 'medios' | 'activos' | 'periodos' | 'paquetes';
export interface RegistroInventario { readonly codigo: string; readonly nombre: string; readonly contexto: string; readonly tipo: string; readonly estado: string; readonly detalle: string; }
export interface Seccion { readonly id: SeccionInventario; readonly titulo: string; readonly descripcion: string; readonly icono: string; }
export const SECCIONES: readonly Seccion[] = [
  {id:'resumen',titulo:'Resumen',descripcion:'Estado, salud y accesos al inventario.',icono:'chart-bar'},
  {id:'canales',titulo:'Canales',descripcion:'Ordena la oferta por exposición y operación; define relaciones y compatibilidad de contextos.',icono:'sitemap'},
  {id:'medios',titulo:'Medios',descripcion:'Configura la oferta permanente, sus contextos admitidos y el modelo de inventario.',icono:'device-desktop'},
  {id:'activos',titulo:'Activos',descripcion:'Unidades individualizables con ID, contexto y disponibilidad independiente.',icono:'map-pin'},
  {id:'periodos',titulo:'Periodos y capacidad',descripcion:'Gestiona capacidad por periodo y contexto sin mezclar unidades.',icono:'calendar'},
  {id:'paquetes',titulo:'Paquetes comerciales',descripcion:'Compone oferta existente sin crear activos ni cupos adicionales.',icono:'package'}
];
export const DATOS: Readonly<Record<Exclude<SeccionInventario, 'resumen'>, readonly RegistroInventario[]>> = {
  canales: [
    {codigo:'CAN-001',nombre:'Exhibición en punto de venta',contexto:'Local',tipo:'Presencial',estado:'Activo',detalle:'Finales de góndola, perchas'},
    {codigo:'CAN-002',nombre:'Activaciones presenciales',contexto:'Local · Emplazamiento',tipo:'Presencial',estado:'Activo',detalle:'Degustación, sampling'},
    {codigo:'CAN-003',nombre:'Publicidad exterior',contexto:'Emplazamiento',tipo:'Exterior',estado:'Activo',detalle:'Vallas, fachadas'},
    {codigo:'CAN-004',nombre:'Pantallas y señalización',contexto:'Local · Emplazamiento',tipo:'Digital',estado:'Activo',detalle:'Displays, circuitos'},
    {codigo:'CAN-005',nombre:'Audio',contexto:'Local · Plataforma',tipo:'Audio',estado:'Activo',detalle:'Radio interna, cuñas'},
    {codigo:'CAN-006',nombre:'Editorial e impresos',contexto:'Plataforma',tipo:'Editorial',estado:'Activo',detalle:'Revista Maxi, insertos'},
    {codigo:'CAN-007',nombre:'Canales digitales propios',contexto:'Plataforma',tipo:'Digital',estado:'Activo',detalle:'Web, app'},
    {codigo:'CAN-008',nombre:'Redes sociales',contexto:'Plataforma',tipo:'Digital',estado:'Activo',detalle:'TikTok, Instagram'},
    {codigo:'CAN-009',nombre:'Marketing directo',contexto:'Plataforma',tipo:'Digital',estado:'Activo',detalle:'Email marketing, CRM'},
    {codigo:'CAN-010',nombre:'Empaque y transaccional',contexto:'Local · Plataforma',tipo:'Transaccional',estado:'Activo',detalle:'Fundas, rollos, impresiones'}],
  medios: [
    {codigo:'MED-001',nombre:'Final de góndola',contexto:'Exhibición PDV · Local',tipo:'Por activo',estado:'Activo',detalle:'420 activos'},
    {codigo:'MED-006',nombre:'Revista Maxi',contexto:'Editorial e impresos · Plataforma',tipo:'Por periodo',estado:'Activo',detalle:'5 variantes'},
    {codigo:'MED-011',nombre:'TikTok Maxi',contexto:'Redes sociales · Plataforma',tipo:'Por periodo',estado:'Activo',detalle:'5 variantes'},
    {codigo:'MED-012',nombre:'supermaxi.com',contexto:'Digital propio · Plataforma',tipo:'Por periodo',estado:'Activo',detalle:'5 variantes'},
    {codigo:'MED-015',nombre:'Pantallas en tienda',contexto:'Pantallas · Local / Emplazamiento',tipo:'Híbrido',estado:'Revisión',detalle:'1.280 activos'},
    {codigo:'MED-018',nombre:'Radio interna',contexto:'Audio · Local / Plataforma',tipo:'Por periodo',estado:'Activo',detalle:'4 variantes'}],
  activos: [
    {codigo:'FG-052',nombre:'Final de góndola',contexto:'Local · Plaza Norte',tipo:'Cara central',estado:'Activo',detalle:'128 días sin reserva'},
    {codigo:'PAN-014',nombre:'Pantalla 55”',contexto:'Local · El Recreo',tipo:'Slot',estado:'Activo',detalle:'Disponibilidad parcial'},
    {codigo:'EXT-081',nombre:'Valla 8×4',contexto:'Emplazamiento · Av. Occidental',tipo:'Frontal',estado:'Atención',detalle:'Mantenimiento vencido'},
    {codigo:'SAM-022',nombre:'Sampling',contexto:'Local · El Bosque',tipo:'Isla',estado:'Revisión',detalle:'Fotos incompletas'}],
  periodos: [
    {codigo:'PER-001',nombre:'Revista Maxi · Nov 2026',contexto:'Plataforma',tipo:'Edición',estado:'Publicado',detalle:'6 inserciones libres'},
    {codigo:'PER-002',nombre:'TikTok Maxi · Oct 2026',contexto:'Plataforma',tipo:'Programación',estado:'Publicado',detalle:'7 publicaciones libres'},
    {codigo:'PER-003',nombre:'supermaxi.com · Oct 2026',contexto:'Plataforma',tipo:'Periodo web',estado:'Publicado',detalle:'280 K impresiones libres'},
    {codigo:'PER-004',nombre:'Radio interna · Semana 44',contexto:'Local',tipo:'Parrilla',estado:'Publicado',detalle:'18 cuñas libres'}],
  paquetes: [
    {codigo:'PAQ-014',nombre:'Lanzamiento en tienda',contexto:'Local · Quito Norte',tipo:'4 activos + 2 cupos',estado:'Publicado',detalle:'USD 8.400'},
    {codigo:'PAQ-008',nombre:'Cobertura nacional',contexto:'Multicontexto · Nacional',tipo:'8 activos + 16 cupos',estado:'Atención',detalle:'USD 32.500'},
    {codigo:'PAQ-021',nombre:'Impulso digital',contexto:'Plataforma · Nacional',tipo:'4 cupos de periodos',estado:'Publicado',detalle:'USD 4.800'},
    {codigo:'PAQ-024',nombre:'Editorial + Social',contexto:'Plataforma · Nacional',tipo:'3 cupos de periodos',estado:'Borrador',detalle:'USD 9.200'}]
};
