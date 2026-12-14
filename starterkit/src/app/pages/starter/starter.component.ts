import { SessionService } from 'src/app/core/auth/session.service';
import { ChangeDetectionStrategy, Component, inject, InjectionToken, signal } from '@angular/core';
import { MaterialModule } from 'src/app/material.module';
import { RouterLink } from '@angular/router';
import { Actividad, AGENDA, Campana, CAMPANAS, Indicador, INDICADORES } from './starter-demo.data';
import { EstadoPantalla, estadoPantalla } from 'src/app/core/data/estado-pantalla';
import { environment } from 'src/environments/environment';

export const INICIO_SIMULADO = new InjectionToken<boolean>('INICIO_SIMULADO', {
  factory: () => !environment.production && (environment.modoDatos as string) === 'simulado',
});

interface ResumenInicio {
  readonly indicadores: readonly Indicador[];
  readonly campanas: readonly Campana[];
  readonly agenda: readonly Actividad[];
}

@Component({
  selector: 'app-starter',
  imports: [MaterialModule, RouterLink],
  templateUrl: './starter.component.html',
  styleUrl: './starter.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class StarterComponent {
  readonly session = inject(SessionService);
  readonly estado = signal<EstadoPantalla<ResumenInicio>>(inject(INICIO_SIMULADO)
    ? estadoPantalla('exito', true, { indicadores: INDICADORES, campanas: CAMPANAS, agenda: AGENDA })
    : estadoPantalla('vacio', false));
}

