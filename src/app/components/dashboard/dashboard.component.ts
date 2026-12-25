import { Component, OnInit, ChangeDetectionStrategy, inject } from '@angular/core';

import { Router, RouterLink } from '@angular/router';
import { NavbarComponent } from '../navbar/navbar.component';
@Component({
    selector: 'app-dashboard',
    templateUrl: './dashboard.component.html',
    styleUrls: ['./dashboard.component.scss'],
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [NavbarComponent, RouterLink]
})
export class DashboardComponent implements OnInit {
  private router = inject(Router);


  ngOnInit() {
  }


  navigateTo(path: string): void {
    this.router.navigate([path]);
  }

}
