import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { BrandingComponent } from './branding.component';

@Component({ template: '' })
class DestinoPrueba {}

describe('BrandingComponent', () => {
  it('ofrece un enlace accesible a inicio y navega mediante el router', async () => {
    await TestBed.configureTestingModule({
      imports: [BrandingComponent],
      providers: [provideRouter([
        { path: 'starter', component: DestinoPrueba },
        { path: 'perfil', component: DestinoPrueba },
      ])],
    }).compileComponents();
    const router = TestBed.inject(Router);
    await router.navigateByUrl('/perfil');
    const fixture = TestBed.createComponent(BrandingComponent);
    fixture.autoDetectChanges();
    await fixture.whenStable();
    const link: HTMLAnchorElement = fixture.nativeElement.querySelector('a');
    expect(link.getAttribute('href')).toBe('/starter');
    expect(link.getAttribute('aria-label')).toContain('inicio');
    expect(link.tabIndex).toBe(0);
    link.click();
    await fixture.whenStable();
    expect(router.url).toBe('/starter');
  });
});
