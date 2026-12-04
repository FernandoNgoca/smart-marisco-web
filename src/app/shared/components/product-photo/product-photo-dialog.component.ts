import {Component,Inject} from '@angular/core';
import {MAT_DIALOG_DATA} from '@angular/material/dialog';

// Num ficheiro próprio: com os estilos dos dois componentes no mesmo ficheiro, a miniatura recebia os estilos deste diálogo.
@Component({selector:'app-product-photo-dialog',template:`
  <h2 mat-dialog-title>{{data.name}}</h2>
  <mat-dialog-content><div class="photo-stage" [class.zoomed]="zoomed"><img *ngIf="!failed" [src]="data.source" [alt]="data.name" (error)="failed=true"><p *ngIf="failed" role="alert">Não foi possível abrir esta imagem.</p></div></mat-dialog-content>
  <mat-dialog-actions align="end" class="app-action-row"><button mat-stroked-button class="app-button" [disabled]="failed" (click)="zoomed=!zoomed" [attr.aria-pressed]="zoomed">{{zoomed ? 'Ajustar à janela' : 'Ampliar'}}</button><button mat-flat-button class="app-button btn-add" mat-dialog-close>Fechar</button></mat-dialog-actions>`,styles:[`h2{overflow-wrap:anywhere;color:var(--app-text)}.photo-stage{height:55vh;overflow:auto;border:1px solid var(--app-border);border-radius:8px;background:var(--app-background)}img{display:block;width:100%;height:100%;object-fit:contain}.zoomed img{width:200%;height:auto;max-width:none;min-height:100%;object-fit:contain}mat-dialog-actions{padding-top:16px}p{padding:24px}`]})
export class ProductPhotoDialogComponent {
  zoomed=false;failed=false;
  constructor(@Inject(MAT_DIALOG_DATA) public data:{name:string;source:string}){}
}
