import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { TEST_URL_API } from '../../../../enviroments/enviroments';
import { Observable } from 'rxjs';
@Injectable({
  providedIn: 'root'
})
export class AnunciosService {
private http = inject(HttpClient);


getAnunciostodos() : Observable <any>{
  return this.http.get(`${TEST_URL_API}/anuncios`);
}


getAnuncios() : Observable <any>{
  const authUser = localStorage.getItem('auth_user');
  const residenciaId = authUser ? JSON.parse(authUser).residencia : null; 
  return this.http.get(`${TEST_URL_API}/anuncios/${residenciaId}`);
}

nuevoAnuncio(formData: FormData) : Observable <any>{
  return this.http.post(`${TEST_URL_API}/anuncios/nuevo-anuncio`, formData);
}

editarAnuncio(body : any) : Observable <any> {
  return this.http.put(`${TEST_URL_API}/anuncios/editar-anuncio`,body);
}

eliminarAnuncio(id_anuncio : number) : Observable <any>{
  return this.http.delete(`${TEST_URL_API}/anuncios/eliminar-anuncio/${id_anuncio}`)
}

getFoto(id_anuncio : any) : Observable <any> {
  return this.http.get(`${TEST_URL_API}/anuncios/ver_imagen/${id_anuncio}`,{ responseType: 'blob' })
}


}
