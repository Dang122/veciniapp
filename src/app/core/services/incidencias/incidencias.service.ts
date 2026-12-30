import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { TEST_URL_API } from '../../../../enviroments/enviroments';
import { Observable } from 'rxjs';
@Injectable({
  providedIn: 'root'
})
export class IncidenciasService {
private http = inject(HttpClient);


getIncidencias() : Observable <any>{
  return this.http.get(`${TEST_URL_API}/incidencias/`);
}

createIncidence(formData: FormData): Observable<any> {
  return this.http.post(`${TEST_URL_API}/incidencias/crear_incidencia`, formData);
}

getImagenes(id_incidencia : any) : Observable <any> {
  return this.http.get(`${TEST_URL_API}/incidencias/imagenes_incidencia/${id_incidencia}`);
}

getImage(id_imagen : any) : Observable <any>{
  return this.http.get(`${TEST_URL_API}/incidencias/ver_imagen/${id_imagen}`,{ responseType: 'blob' });
}

deleteImagen(imageId: number, id_incidencia: number, path: string): Observable<any> {
  const params = new HttpParams()
    .set('imageId', imageId)
    .set('id_incidencia', id_incidencia.toString())
    .set('path', path);
  
  return this.http.delete(`${TEST_URL_API}/incidencias/delete-imagen-cita`, { params });
}

modificarEstado(id_incidencia: number, status: string): Observable<any> {
  return this.http.put(`${TEST_URL_API}/incidencias/modificar_estado`, { id_incidencia, status });
}

getIncidenciasUsuario() : Observable<any>{
  const dataUserJson : any = localStorage.getItem("auth_user");
  const json = JSON.parse(dataUserJson);
  const idUser = json.id
  return this.http.get(`${TEST_URL_API}/incidencias/incidencias-usuario/${idUser}`);
}

deleteIncidencia(id_incidencia : any) : Observable <any>{
  return this.http.delete(`${TEST_URL_API}/incidencias/delete/${id_incidencia}`);
}

updateDescripcion(id: number, descripcion: string): Observable<any> {
  return this.http.put(`${TEST_URL_API}/incidencias/${id}/descripcion`, { descripcion });
}


}
