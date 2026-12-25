import { Component, OnInit, ChangeDetectionStrategy, inject } from '@angular/core';
import { Route, Router, RouterLink } from '@angular/router';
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
export class NavbarComponent implements OnInit {
  private router = inject(Router);
  private usersService = inject(UsersService);
  private modalService = inject(NgbModal);

  optionsOpen = false;
  nombreUsuario : any;
  urlFoto: any;
  ngOnInit() {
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
    localStorage.removeItem("auth_user");
    localStorage.removeItem("token");
    this.router.navigate(["auth"]);
  }

  abrirModal() {
    const modalRef = this.modalService.open(PerfilComponent,{size : 'lg'});
    modalRef.componentInstance;
  }

}
