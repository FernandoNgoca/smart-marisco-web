import { CommonModule, Location } from '@angular/common';
import { Component } from '@angular/core';
import { Router, RouterModule } from '@angular/router';

// Endereço desconhecido dentro da app. Quem não tem sessão é levado ao login pelo AuthGuard.
@Component({
  selector: 'app-not-found',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './not-found.component.html',
  styleUrls: ['./not-found.component.scss']
})
export class NotFoundComponent {
  readonly path: string;

  constructor(private location: Location, router: Router) {
    this.path = router.url;
  }

  goBack(): void {
    this.location.back();
  }
}
