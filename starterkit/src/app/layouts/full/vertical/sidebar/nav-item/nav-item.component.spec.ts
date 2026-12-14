import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';
import { TablerIconsModule } from 'angular-tabler-icons';
import * as icons from 'angular-tabler-icons/icons';
import { AppNavItemComponent } from './nav-item.component';
import { NavService } from '../../../../../services/nav.service';

@Component({ template: '' })
class TestDestinationComponent {}

describe('AppNavItemComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AppNavItemComponent, TranslateModule.forRoot(), TablerIconsModule.pick(icons)],
      providers: [provideRouter([{ path: '', component: TestDestinationComponent }, { path: 'starter', component: TestDestinationComponent }, { path: 'starter/otro', component: TestDestinationComponent }])],
    }).compileComponents();
  });

  it('presenta una ruta real y deshabilita las opciones pendientes', async () => {
    const fixture = TestBed.createComponent(AppNavItemComponent);
    fixture.componentRef.setInput('item', { displayName: 'Inicio', iconName: 'home', route: '/starter' });
    fixture.autoDetectChanges();
    await fixture.whenStable();

    let link: HTMLAnchorElement = fixture.nativeElement.querySelector('a');
    expect(link.getAttribute('href')).toBe('/starter');

    fixture.componentRef.setInput('item', { displayName: 'Pendiente', iconName: 'home', disabled: true });
    await fixture.whenStable();
    link = fixture.nativeElement.querySelector('a');
    expect(link.getAttribute('aria-disabled')).toBe('true');
    expect(link.getAttribute('href')).toBeNull();
    expect(link.tabIndex).toBe(-1);
    expect(link.getAttribute('aria-label')).toContain('Próximamente');
  });

  it('presenta como no disponible una opción sin destino', async () => {
    const fixture = TestBed.createComponent(AppNavItemComponent);
    fixture.componentRef.setInput('item', { displayName: 'Pendiente', iconName: 'home' });
    fixture.autoDetectChanges();
    await fixture.whenStable();
    const link: HTMLAnchorElement = fixture.nativeElement.querySelector('a');
    expect(link.getAttribute('href')).toBeNull();
    expect(link.getAttribute('aria-disabled')).toBe('true');
    expect(link.tabIndex).toBe(-1);
    expect(link.getAttribute('aria-label')).toContain('Próximamente');
  });

  it('actualiza el estado accesible al abrir y cerrar un submenú', async () => {
    const fixture = TestBed.createComponent(AppNavItemComponent);
    fixture.componentRef.setInput('item', {
      displayName: 'Inventario',
      iconName: 'home',
      children: [{ displayName: 'Activos', iconName: 'home', route: '/activos' }],
    });
    fixture.autoDetectChanges();
    await fixture.whenStable();

    const button: HTMLButtonElement = fixture.nativeElement.querySelector('button');
    expect(button.type).toBe('button');
    expect(button.tabIndex).toBe(0);
    document.body.appendChild(fixture.nativeElement);
    button.focus();
    expect(document.activeElement).toBe(button);
    expect(button.getAttribute('aria-expanded')).toBe('false');
    button.click();
    await fixture.whenStable();
    expect(button.getAttribute('aria-expanded')).toBe('true');
    expect(fixture.nativeElement.textContent).toContain('Activos');
    button.click();
    await fixture.whenStable();
    expect(button.getAttribute('aria-expanded')).toBe('false');
    fixture.nativeElement.remove();
  });

  it('asocia cada botón con su propio contenedor de submenú', async () => {
    const first = TestBed.createComponent(AppNavItemComponent);
    const second = TestBed.createComponent(AppNavItemComponent);
    first.componentRef.setInput('item', { displayName: 'Uno', children: [{ displayName: 'A', route: '/a' }] });
    second.componentRef.setInput('item', { displayName: 'Dos', children: [{ displayName: 'B', route: '/b' }] });
    first.autoDetectChanges();
    second.autoDetectChanges();
    await Promise.all([first.whenStable(), second.whenStable()]);
    const firstButton: HTMLButtonElement = first.nativeElement.querySelector('button');
    const secondButton: HTMLButtonElement = second.nativeElement.querySelector('button');
    const firstId = firstButton.getAttribute('aria-controls');
    const secondId = secondButton.getAttribute('aria-controls');
    expect(firstId).toBeTruthy();
    expect(secondId).toBeTruthy();
    expect(firstId).not.toBe(secondId);
    const panel = first.nativeElement.querySelector(`#${firstId}`) as HTMLElement;
    expect(panel).not.toBeNull();
    expect(panel.hidden).toBeTrue();
    firstButton.click();
    await first.whenStable();
    expect(panel.hidden).toBeFalse();
    expect(panel.textContent).toContain('A');
    firstButton.click();
    await first.whenStable();
    expect(panel.hidden).toBeTrue();
  });

  it('cierra el submenú más cercano con Escape y devuelve el foco a su botón', async () => {
    const fixture = TestBed.createComponent(AppNavItemComponent);
    fixture.componentRef.setInput('item', {
      displayName: 'Inventario', children: [{ displayName: 'Grupo', children: [{ displayName: 'Inicio', route: '/starter' }] }],
    });
    fixture.autoDetectChanges();
    document.body.appendChild(fixture.nativeElement);
    await fixture.whenStable();
    const principal: HTMLButtonElement = fixture.nativeElement.querySelector('button');
    principal.click();
    await fixture.whenStable();
    const botones = fixture.nativeElement.querySelectorAll('button') as NodeListOf<HTMLButtonElement>;
    const interior = botones[1];
    interior.click();
    await fixture.whenStable();
    const enlace: HTMLAnchorElement = fixture.nativeElement.querySelector('a[href="/starter"]');
    enlace.focus();
    enlace.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    await fixture.whenStable();
    expect(interior.getAttribute('aria-expanded')).toBe('false');
    expect(principal.getAttribute('aria-expanded')).toBe('true');
    expect(document.activeElement).toBe(interior);
    interior.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    await fixture.whenStable();
    expect(principal.getAttribute('aria-expanded')).toBe('false');
    expect(document.activeElement).toBe(principal);
    fixture.nativeElement.remove();
  });
  it('oculta los destinos si un submenu abierto queda deshabilitado', async () => {
    const fixture = TestBed.createComponent(AppNavItemComponent);
    const item = { displayName: 'Inventario', iconName: 'home',
      children: [{ displayName: 'Activos', iconName: 'home', route: '/inventario/activos' }] };
    fixture.componentRef.setInput('item', item);
    fixture.autoDetectChanges();
    await fixture.whenStable();
    const button: HTMLButtonElement = fixture.nativeElement.querySelector('button');
    button.click();
    await fixture.whenStable();
    expect(button.getAttribute('aria-expanded')).toBe('true');
    expect(fixture.nativeElement.querySelector('a[href="/inventario/activos"]')).not.toBeNull();
    fixture.componentRef.setInput('item', { ...item, disabled: true });
    await fixture.whenStable();
    expect(button.disabled).toBeTrue();
    expect(button.getAttribute('aria-expanded')).toBe('false');
    expect(fixture.nativeElement.querySelector('a[href="/inventario/activos"]')).toBeNull();
  });

  it('cierra el submen\u00fa al sustituir el elemento por otro sin ruta', async () => {
    const fixture = TestBed.createComponent(AppNavItemComponent);
    fixture.componentRef.setInput('item', { displayName: 'Primero', iconName: 'home',
      children: [{ displayName: 'Uno', route: '/uno' }] });
    fixture.autoDetectChanges();
    await fixture.whenStable();
    (fixture.nativeElement.querySelector('button') as HTMLButtonElement).click();
    await fixture.whenStable();
    expect(fixture.nativeElement.querySelector('a[href="/uno"]')).not.toBeNull();
    fixture.componentRef.setInput('item', { displayName: 'Segundo', iconName: 'home',
      children: [{ displayName: 'Dos', route: '/dos' }] });
    await fixture.whenStable();
    expect(fixture.nativeElement.querySelector('button').getAttribute('aria-expanded')).toBe('false');
    expect(fixture.nativeElement.querySelector('a[href="/dos"]')).toBeNull();
  });

  it('abre la secci\u00f3n activa aunque la URL tenga par\u00e1metros o fragmento', async () => {
    const fixture = TestBed.createComponent(AppNavItemComponent);
    fixture.componentRef.setInput('item', { displayName: 'Inventario', iconName: 'home',
      route: '/inventario', children: [{ displayName: 'Activos', route: '/inventario/activos' }] });
    fixture.autoDetectChanges();
    await fixture.whenStable();
    const nav = TestBed.inject(NavService);
    nav.currentUrl.set('/inventario?filtro=activo#resultados');
    await fixture.whenStable();
    expect(fixture.nativeElement.querySelector('button').getAttribute('aria-expanded')).toBe('true');
    expect(fixture.nativeElement.querySelector('a[href="/inventario/activos"]')).not.toBeNull();
  });

  it('navega al destino visible mediante el router y no navega si se deshabilita', async () => {
    const fixture = TestBed.createComponent(AppNavItemComponent);
    fixture.componentRef.setInput('item', { displayName: 'Inicio', iconName: 'home', route: '/starter' });
    fixture.autoDetectChanges();
    await fixture.whenStable();
    const router = TestBed.inject(Router);
    const link: HTMLAnchorElement = fixture.nativeElement.querySelector('a');
    link.click();
    await fixture.whenStable();
    expect(router.url).toBe('/starter');
    expect(link.getAttribute('aria-current')).toBe('page');
    await router.navigateByUrl('/starter?filtro=activo#resultados');
    await fixture.whenStable();
    expect(link.getAttribute('aria-current')).toBe('page');
    await router.navigateByUrl('/starter/otro');
    await fixture.whenStable();
    expect(link.hasAttribute('aria-current')).toBeFalse();
    await router.navigateByUrl('/starter');
    await fixture.whenStable();

    fixture.componentRef.setInput('item', { displayName: 'Inicio', iconName: 'home', route: '/starter', disabled: true });
    await fixture.whenStable();
    expect(link.hasAttribute('aria-current')).toBeFalse();
    await router.navigateByUrl('/');
    const disabledLink: HTMLAnchorElement = fixture.nativeElement.querySelector('a');
    disabledLink.click();
    await fixture.whenStable();
    expect(router.url).toBe('/');
    expect(disabledLink.getAttribute('href')).toBeNull();
    expect(disabledLink.hasAttribute('aria-current')).toBeFalse();
  });

});
