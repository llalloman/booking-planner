import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-branding',
  imports: [RouterLink],
  template: `<a routerLink="/starter" class="cf-brand" aria-label="Media Booking Planner, inicio">
    <span class="cf-brand__mark" aria-hidden="true"></span>
    <span class="cf-brand__name"><small>CORPORACIÓN</small><strong>FAVORITA</strong></span>
  </a>`,
})
export class BrandingComponent {}
