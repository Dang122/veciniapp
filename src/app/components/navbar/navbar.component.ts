import { Component, DOCUMENT, OnDestroy, OnInit, ChangeDetectionStrategy, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Session } from '../../core/session';
import { UsersService } from '../../core/services/users/users.service';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { PerfilComponent } from './perfil/perfil.component';
import { SafeUrlPipe } from '../incidencias/sidebar/safeUrl.pipe';
@Component({
    selector: 'app-navbar',
    templateUrl: './navbar.component.html',
    styleUrls: ['./navbar.component.scss'],
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [RouterLink, SafeUrlPipe]
})
export class NavbarComponent implements OnInit, OnDestroy {
  // Las pantallas antiguas son las que muestran esta barra: Bootstrap se carga solo con ellas.
  private bootstrap = inject(DOCUMENT).createElement('link');

  private session = inject(Session);
  private usersService = inject(UsersService);
  private modalService = inject(NgbModal);

  optionsOpen = false;
  nombreUsuario : any;
  urlFoto: any;
  ngOnDestroy() {
    this.bootstrap.remove();
  }

  ngOnInit() {
    this.bootstrap.rel = 'stylesheet';
    this.bootstrap.href = 'legacy.css';
    document.head.append(this.bootstrap);
    const userData = localStorage.getItem("auth_user");
    if (userData) {
      const user = JSON.parse(userData);
      this.nombreUsuario = user.name;
      this.getImagen(user.id);
    } else {
      // Manejar el caso en el que no se encuentre el usuario autenticado
      console.error("No se ha encontrado ningún usuario autenticado en el almacenamiento local.");
    }
    console.log(this.nombreUsuario);
    
  }

  getImagen(id_user : any) : void {
    this.usersService.getFoto(id_user).subscribe({
      next: (blob) =>{
        const url: any = window.URL.createObjectURL(blob);
        this.urlFoto = url;
      },
      error: (err : any) => {

      }
    })
  }

  toggleOptions(): void {
    this.optionsOpen = !this.optionsOpen;
  }

  logout(){
    this.session.end();
  }

  abrirModal() {
    const modalRef = this.modalService.open(PerfilComponent,{size : 'lg'});
    modalRef.componentInstance;
  }

}
