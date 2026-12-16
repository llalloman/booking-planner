import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { MaterialModule } from 'src/app/material.module';
import { SessionService } from '../session.service';

@Component({
  selector: 'app-session-status',
  imports: [MaterialModule],
  templateUrl: './session-status.component.html',
  styleUrl: './session-status.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SessionStatusComponent {
  readonly session = inject(SessionService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  readonly cerrada = this.route.snapshot.data['cerrada'] === true;

  async ingresar(): Promise<void> {
    if (this.session.estado() === 'error-perfil' && this.session.errorPerfil() === 401) {
      if (!await this.session.reingresar()) { await this.router.navigateByUrl('/sesion/error'); }
      return;
    }
    if (this.session.estado() === 'configuracion' || this.session.estado() === 'error' || this.session.estado() === 'error-perfil') {
      window.location.reload();
      return;
    }
    const started = await this.session.iniciarSesion('/starter');
    if (!started) {
      await this.router.navigateByUrl('/sesion/error');
    }
  }
}
