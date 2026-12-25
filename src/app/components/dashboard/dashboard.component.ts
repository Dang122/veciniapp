import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
@Component({
    selector: 'app-dashboard',
    templateUrl: './dashboard.component.html',
    styleUrls: ['./dashboard.component.scss'],
    standalone: false
})
export class DashboardComponent implements OnInit {
  

  constructor(private router : Router) { }

  ngOnInit() {
  }


  navigateTo(path: string): void {
    this.router.navigate([path]);
  }

}
