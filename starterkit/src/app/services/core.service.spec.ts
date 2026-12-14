import { TestBed } from '@angular/core/testing';
import { CoreService } from './core.service';

describe('CoreService', () => {
  it('emite configuraciones actualizadas sin exponer el estado mutable', () => {
    const service = TestBed.inject(CoreService);
    const values: string[] = [];
    const subscription = service.notify.subscribe((options) => values.push(options.language));

    const copy = service.getOptions();
    copy.language = 'fr';
    expect(service.getLanguage()).not.toBe('fr');

    service.setLanguage('es');
    expect(service.getLanguage()).toBe('es');
    expect(values[values.length - 1]).toBe('es');
    subscription.unsubscribe();
  });
});
