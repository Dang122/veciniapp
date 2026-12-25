import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { TEST_URL_API } from '../../../../enviroments/enviroments';
@Injectable({
  providedIn: 'root'
})
export class EspaciosService {
private http = inject(HttpClient);


getEspacios() : Observable<any>{
  return this.http.get(`${TEST_URL_API}/reservas/obtener-espacios`);
}

crearEspacio(espacio: any): Observable<any> {
  return this.http.post<any>(`${TEST_URL_API}/reservas/nuevo-espacio`, espacio);
}

editarEspacio(espacio: any): Observable<any> {
  

  return this.http.put<any>(`${TEST_URL_API}/reservas/editar-espacio`, espacio);
}

eliminarEspacio(id_espacio: number): Observable<any> {
  return this.http.delete(`${TEST_URL_API}/reservas/eliminar-espacio/${id_espacio}`);
}

}
