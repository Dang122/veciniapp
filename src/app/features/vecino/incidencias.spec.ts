import { HttpTestingController } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { api, settle, setupComponents, signIn, signOut, text } from '../../testing/helpers';
import { Confirm } from '../../shared/ui/confirm';
import { FilePicker } from '../../shared/ui/file-picker';
import { Toast } from '../../shared/ui/toast';
import { By } from '@angular/platform-browser';
import { IncidenciasVecino } from './incidencias';

describe('IncidenciasVecino', () => {
  let fixture: ComponentFixture<IncidenciasVecino>;
  let http: HttpTestingController;
  let ask: jasmine.Spy;
  let page: HTMLElement;
  const list = api('/incidencias/incidencias-usuario/id-firmado');
  const farola = { id: 1, descripcion: 'Farola rota', estado: 'Pendiente', fecha: '2026-01-02' };

  beforeEach(async () => {
    signIn();
    http = setupComponents();
    ask = spyOn(TestBed.inject(Confirm), 'ask').and.resolveTo(true);
    fixture = TestBed.createComponent(IncidenciasVecino);
    fixture.componentRef.setInput('nueva', '1');
    page = fixture.nativeElement;
    fixture.detectChanges();
    http.expectOne(list).flush([farola]);
    await settle(fixture);
  });
  afterEach(signOut);

  const submit = () => page.querySelector('form')!.dispatchEvent(new Event('submit'));
  const messages = () => TestBed.inject(Toast).messages();

  function describeIncident(value: string) {
    const field = page.querySelector<HTMLTextAreaElement>('#descripcion')!;
    field.value = value;
    field.dispatchEvent(new Event('input'));
  }

  it('muestra las incidencias del vecino con su estado', () => {
    expect(text(page)).toContain('Farola rota');
    expect(text(page.querySelector('app-status-chip')!)).toBe('Pendiente');
  });

  it('no envía una incidencia sin descripción y lo explica', () => {
    describeIncident('   ');
    submit();
    fixture.detectChanges();
    http.expectNone(api('/incidencias/crear_incidencia'));
    expect(page.querySelector('#descripcion-error')!.hasAttribute('hidden')).toBeFalse();
  });

  it('crea una incidencia con sus imágenes y recarga la lista', async () => {
    const photo = new File(['x'], 'foto.png', { type: 'image/png' });
    fixture.debugElement.query(By.directive(FilePicker)).componentInstance.files.set([photo]);
    describeIncident('Gotera');
    submit();

    const request = http.expectOne(api('/incidencias/crear_incidencia'));
    const body = request.request.body as FormData;
    expect(request.request.method).toBe('POST');
    expect(body.get('description')).toBe('Gotera');
    expect(body.get('userId')).toBe('id-firmado');
    expect(body.get('idResidencia')).toBe('7');
    expect(body.get('status')).toBe('Pendiente');
    expect((body.get('files') as File).name).toBe('foto.png');

    request.flush({});
    await settle(fixture);
    http.expectOne(list).flush([farola, { ...farola, id: 2, descripcion: 'Gotera' }]);
    await settle(fixture);
    expect(messages()[0].kind).toBe('success');
    expect(page.querySelector('form')).toBeNull();
    expect(text(page.querySelector('ul')!)).toMatch(/Gotera.*Farola rota/);
  });

  it('si falla el envío avisa y conserva lo escrito', () => {
    describeIncident('Gotera');
    submit();
    http.expectOne(api('/incidencias/crear_incidencia')).flush({}, { status: 500, statusText: 'Error' });
    fixture.detectChanges();
    expect(messages()[0].kind).toBe('error');
    expect(page.querySelector<HTMLTextAreaElement>('#descripcion')!.value).toBe('Gotera');
  });

  it('elimina una incidencia y la quita de la lista', async () => {
    page.querySelector<HTMLButtonElement>('li button')!.click();
    await settle(fixture);
    const request = http.expectOne(api('/incidencias/delete/1'));
    expect(request.request.method).toBe('DELETE');
    request.flush({ message: 'Eliminada' });
    await settle(fixture);
    expect(text(page)).not.toContain('Farola rota');
  });

  it('no elimina nada si se cancela', async () => {
    ask.and.resolveTo(false);
    page.querySelector<HTMLButtonElement>('li button')!.click();
    await settle(fixture);
    http.expectNone(api('/incidencias/delete/1'));
    expect(text(page)).toContain('Farola rota');
  });
});
