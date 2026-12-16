import { NavItem } from './nav-item/nav-item';

export const navItems: NavItem[] = [
  { navCap: 'MEDIA BOOKING PLANNER' },
  { displayName: 'Inicio', iconName: 'home', route: '/starter' },
  { displayName: 'Buscador inteligente', iconName: 'search', route: '/buscador' },
  { displayName: 'Mi perfil', iconName: 'user', route: '/perfil' },
  { displayName: 'Campañas', iconName: 'speakerphone', route: '/campanas' },
  { displayName: 'Inventario', iconName: 'layout-grid', route: '/inventario', children: [
    { displayName: 'Resumen', iconName: 'chart-bar', route: '/inventario/resumen' },
    { displayName: 'Canales', iconName: 'sitemap', route: '/inventario/canales' },
    { displayName: 'Medios', iconName: 'device-desktop', route: '/inventario/medios' },
    { displayName: 'Activos', iconName: 'map-pin', route: '/inventario/activos' },
    { displayName: 'Periodos y capacidad', iconName: 'calendar', route: '/inventario/periodos' },
    { displayName: 'Paquetes comerciales', iconName: 'package', route: '/inventario/paquetes' }
  ] },
  { displayName: 'Tarifas', iconName: 'currency-dollar', disabled: true },
  { displayName: 'Partners y comisiones', iconName: 'user', disabled: true },
  { displayName: 'Operación', iconName: 'list-check', route: '/operacion', children: [
    { displayName: 'Centro de operaciones', iconName: 'layout-dashboard', route: '/operacion/centro' },
    { displayName: 'Mi trabajo', iconName: 'list-check', route: '/operacion/trabajo' },
    { displayName: 'Calendario y carga', iconName: 'calendar', route: '/operacion/calendario' },
    { displayName: 'Planes operativos', iconName: 'clipboard', route: '/operacion/planes' },
    { displayName: 'Equipo y alcance', iconName: 'users', route: '/operacion/equipo' },
    { displayName: 'Configuración', iconName: 'settings', route: '/operacion/configuracion' }
  ] },
  { displayName: 'Reportes e inteligencia', iconName: 'chart-line', route: '/reportes' },
  { displayName: 'Administración', iconName: 'settings', disabled: true },
  { displayName: 'Integraciones', iconName: 'plug', disabled: true },
];
