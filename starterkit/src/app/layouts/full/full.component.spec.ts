import { BreakpointObserver, BreakpointState } from '@angular/cdk/layout';
import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { provideRouter, Router } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';
import { TablerIconsModule } from 'angular-tabler-icons';
import * as icons from 'angular-tabler-icons/icons';
import { of } from 'rxjs';
import { SessionService } from 'src/app/core/auth/session.service';
import { FullComponent } from './full.component';

@Component({ selector: 'app-inicio-prueba', template: '' })
class InicioPrueba {}

describe('FullComponent: menú', () => {
  it('expone el estado y el panel controlado por el botón del menú móvil', async () => {
    const state: BreakpointState = { matches: true, breakpoints: {
      'screen and (max-width: 768px)': true,
      'screen and (min-width: 769px) and (max-width: 1024px)': false,
      'screen and (min-width: 1024px)': false,
      'screen and (max-width: 1023px)': true,
    } };
    await TestBed.configureTestingModule({
      imports: [FullComponent, TablerIconsModule.pick(icons), TranslateModule.forRoot()],
      providers: [provideRouter([{ path: 'starter', component: InicioPrueba }]), provideNoopAnimations(),
        { provide: SessionService, useValue: { identidad: signal(null) } },
        { provide: BreakpointObserver, useValue: { observe: () => of(state) } }],
    }).compileComponents();
    await TestBed.inject(Router).navigateByUrl('/starter');
    const fixture = TestBed.createComponent(FullComponent);
    fixture.autoDetectChanges();
    await fixture.whenStable();
    const button: HTMLButtonElement = fixture.nativeElement.querySelector('button.cf-menu');
    const panel: HTMLElement = fixture.nativeElement.querySelector('mat-sidenav');
    expect(button.getAttribute('aria-expanded')).toBe('false');
    expect(panel.id).not.toBe('');
    expect(button.getAttribute('aria-controls')).toBe(panel.id);
    button.click();
    await fixture.whenStable();
    expect(button.getAttribute('aria-expanded')).toBe('true');
    const submenu: HTMLButtonElement = fixture.nativeElement.querySelector('app-nav-item button.menu-list-item');
    submenu.click();
    await fixture.whenStable();
    expect(button.getAttribute('aria-expanded')).toBe('true');
    const pendiente: HTMLAnchorElement = fixture.nativeElement.querySelector('a[aria-disabled="true"]');
    expect(pendiente).not.toBeNull();
    pendiente.click();
    await fixture.whenStable();
    expect(button.getAttribute('aria-expanded')).toBe('true');
    const inicio: HTMLAnchorElement = fixture.nativeElement.querySelector('a[href="/starter"].menu-list-item');
    expect(inicio).not.toBeNull();
    inicio.addEventListener('click', event => event.preventDefault(), { once: true });
    inicio.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, ctrlKey: true }));
    await fixture.whenStable();
    expect(button.getAttribute('aria-expanded')).toBe('true');
    inicio.click();
    await fixture.whenStable();
    expect(button.getAttribute('aria-expanded')).toBe('false');
    expect(TestBed.inject(Router).url).toBe('/starter');
    button.click();
    await fixture.whenStable();
    expect(button.getAttribute('aria-expanded')).toBe('true');
    const marca: HTMLAnchorElement = fixture.nativeElement.querySelector('app-branding a');
    marca.click();
    await fixture.whenStable();
    expect(button.getAttribute('aria-expanded')).toBe('false');
    expect(TestBed.inject(Router).url).toBe('/starter');
  });
});
