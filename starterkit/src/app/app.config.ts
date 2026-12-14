import { preferenciasAuthInterceptor } from './core/auth/preferencias-auth.interceptor';
import { KEYCLOAK_CONFIG } from './core/auth/keycloak-config';
import { provideKeycloak } from 'keycloak-angular';
import { environment } from 'src/environments/environment';
import { validarConfiguracionBooking } from './core/config/booking-config';
import { SessionService } from './core/auth/session.service';
import { ApplicationConfig, importProvidersFrom, inject, provideAppInitializer, provideZoneChangeDetection, } from '@angular/core';
import { provideHttpClient, HttpClient, withInterceptors, withInterceptorsFromDi, withXhr } from '@angular/common/http';
import { Observable } from 'rxjs';
import { routes } from './app.routes';
import {
  provideRouter,
  withComponentInputBinding,
  withInMemoryScrolling,
} from '@angular/router';
import { provideAnimationsAsync } from '@angular/platform-browser/animations/async';
import { TranslateLoader, TranslateModule } from '@ngx-translate/core';


// icons
import { TablerIconsModule } from 'angular-tabler-icons';
import * as TablerIcons from 'angular-tabler-icons/icons';

// perfect scrollbar
import { NgScrollbarModule } from 'ngx-scrollbar';
//Import all material modules
import { MaterialModule } from './material.module';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';

export class CustomLoader implements TranslateLoader {
  constructor(private http: HttpClient, private prefix: string, private suffix: string) { }

  getTranslation(lang: string): Observable<any> {
    return this.http.get(`${this.prefix}${lang}${this.suffix}`);
  }
}

export function HttpLoaderFactory(http: HttpClient) {
  return new CustomLoader(http, './assets/i18n/', '.json');
}

const configuracion = validarConfiguracionBooking(environment);

export const appConfig: ApplicationConfig = {
  providers: [
    { provide: KEYCLOAK_CONFIG, useValue: configuracion.keycloak },
    provideKeycloak({ config: configuracion.keycloak }),
    provideAppInitializer(() => inject(SessionService).initialize()),
    provideAnimationsAsync(), // required animations providers
    provideZoneChangeDetection({ eventCoalescing: true }),
    provideRouter(
      routes,
      withInMemoryScrolling({
        scrollPositionRestoration: 'enabled',
        anchorScrolling: 'enabled',
      }),
      withComponentInputBinding()
    ),
    provideHttpClient(withXhr(), withInterceptors([preferenciasAuthInterceptor]), withInterceptorsFromDi()),
    importProvidersFrom(
      FormsModule,
      ReactiveFormsModule,
      MaterialModule,
      TablerIconsModule.pick(TablerIcons),
      NgScrollbarModule,
      TranslateModule.forRoot({
        loader: {
          provide: TranslateLoader,
          useFactory: HttpLoaderFactory,
          deps: [HttpClient],
        },
      })
    ),
  ],
};





