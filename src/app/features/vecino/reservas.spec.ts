import { HttpTestingController } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Toast } from '../../shared/ui/toast';
import { api, settle, setupComponents, signIn, signOut, text } from '../../testing/helpers';
import { ReservasVecino } from './reservas';

describe('ReservasVecino', () => {
  let fixture: ComponentFixture<ReservasVecino>;
  let http: HttpTestingController;
  let page: HTMLElement;
  const history = api('/reservas/reservas-anteriores/id-firmado');
  const hours = (fecha: string) => api(`/reservas/horas-disponibles?fecha=${fecha}&idEspacio=3`);

  beforeEach(async () => {
    signIn();
    http = setupComponents();
    fixture = TestBed.createComponent(ReservasVecino);
    page = fixture.nativeElement;
    fixture.detectChanges();
    http.expectOne(api('/reservas/obtener-espacios')).flush([{ id: 3, nombre: 'Piscina', descripcion: null }]);
    http.expectOne(history).flush([{ fecha: '2020-01-02', hora: '10:00:00', espacio: 'Gimnasio' }]);
    await settle(fixture);
  });
  afterEach(signOut);

  const reserve = () => page.querySelector<HTMLButtonElement>('button[type=submit]')!;
  const messages = () => TestBed.inject(Toast).messages();

  function pickDate(value: string) {
    const field = page.querySelector<HTMLInputElement>('#fecha')!;
    field.value = value;
    field.dispatchEvent(new Event('change'));
    fixture.detectChanges();
  }

  async function chooseHour() {
    page.querySelector<HTMLInputElement>('input[name=espacio]')!.click();
    pickDate('2090-05-10');
    http.expectOne(hours('2090-05-10')).flush({ horasDisponibles: ['09:00:00', '10:00:00'] });
    await settle(fixture);
    page.querySelectorAll<HTMLInputElement>('input[name=hora]')[1].click();
    fixture.detectChanges();
  }

  async function submit() {
    await chooseHour();
    page.querySelector('form')!.dispatchEvent(new Event('submit'));
    return http.expectOne(api('/reservas/guardar-reserva'));
  }

  it('muestra los espacios y las reservas anteriores', () => {
    expect(text(page.querySelector('form')!)).toContain('Piscina');
    expect(text(page)).toMatch(/Anteriores.*Gimnasio/);
  });

  it('no deja reservar con el formulario incompleto', () => {
    expect(reserve().disabled).toBeTrue();
  });

  it('no busca horas en un día pasado', () => {
    page.querySelector<HTMLInputElement>('input[name=espacio]')!.click();
    pickDate('2020-05-10');
    http.expectNone(hours('2020-05-10'));
    expect(text(page)).toContain('Elige hoy o un día posterior');
  });

  it('descarta la hora elegida al cambiar de día', async () => {
    await chooseHour();
    expect(reserve().disabled).toBeFalse();
    pickDate('2090-05-11');
    http.expectOne(hours('2090-05-11'));
    expect(reserve().disabled).toBeTrue();
  });

  it('si falla la búsqueda de horas ofrece reintentar', async () => {
    page.querySelector<HTMLInputElement>('input[name=espacio]')!.click();
    pickDate('2090-05-10');
    http.expectOne(hours('2090-05-10')).flush({}, { status: 500, statusText: 'Error' });
    await settle(fixture);
    expect(text(page.querySelector('[role=alert]')!)).toContain('Reintentar');
  });

  it('reserva una hora libre y actualiza la lista', async () => {
    const request = await submit();
    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual({
      espacio: 3, fecha: '2090-05-10', hora: '10:00:00', id_usuario: 'id-firmado', email: 'ana@example.com',
    });
    request.flush({});
    await settle(fixture);
    http.expectOne(history).flush([{ fecha: '2090-05-10', hora: '10:00:00', espacio: 'Piscina' }]);
    await settle(fixture);
    expect(messages()[0].kind).toBe('success');
    expect(reserve().disabled).toBeTrue();
    expect(text(page)).not.toContain('Anteriores');
  });

  it('si la reserva falla avisa y obliga a elegir otra hora', async () => {
    (await submit()).flush({}, { status: 409, statusText: 'Conflict' });
    expect(messages()[0].kind).toBe('error');
    await settle(fixture);
    http.expectOne(hours('2090-05-10')).flush({ horasDisponibles: ['09:00:00'] });
    await settle(fixture);
    expect(reserve().disabled).toBeTrue();
  });
});
