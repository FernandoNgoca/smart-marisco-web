import { Component, OnDestroy, OnInit } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { Subject, finalize, takeUntil } from 'rxjs';
import { SnackbarService } from '@app/services/snackbar.service';
import { Company, CompanyService, companyLogo } from '@app/services/company.service';

/** Maior lado do logótipo guardado: nítido no recibo e leve para o login. */
const LOGO_SIZE = 400;
const MAX_FILE_BYTES = 10 * 1024 * 1024;

/** Dados da empresa (Administrador): aparecem no recibo, nos relatórios, no login e na barra superior. */
@Component({
  selector: 'app-company',
  templateUrl: './company.component.html',
  styleUrls: ['./company.component.scss']
})
export class CompanyComponent implements OnInit, OnDestroy {
  readonly form = new FormGroup({
    name: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.minLength(2), Validators.maxLength(120), Validators.pattern(/\S/)] }),
    nuit: new FormControl('', { nonNullable: true, validators: [Validators.pattern(/^\s*(\d\s*){9}$/)] }),
    address: new FormControl('', { nonNullable: true, validators: [Validators.maxLength(200)] }),
    phone: new FormControl('', { nonNullable: true, validators: [Validators.maxLength(30), Validators.pattern(/^[\d\s+()-]*$/)] }),
    email: new FormControl('', { nonNullable: true, validators: [Validators.email, Validators.maxLength(120)] }),
    receiptFooter: new FormControl('', { nonNullable: true, validators: [Validators.maxLength(200)] })
  });
  /** PNG em data URL; vazio usa o logótipo original. */
  logo = '';
  processing = false;
  saving = false;
  logoError = '';
  saveError = '';
  private destroyed = new Subject<void>();

  constructor(private companyService: CompanyService, private snackbar: SnackbarService) {}

  ngOnInit(): void {
    this.companyService.company$.pipe(takeUntil(this.destroyed)).subscribe(company => this.fill(company));
  }

  ngOnDestroy(): void { this.destroyed.next(); this.destroyed.complete(); }

  get preview(): string { return companyLogo({ ...this.companyService.current, logo: this.logo }); }

  /** Converte o ficheiro escolhido para PNG com até 400 px no maior lado. */
  chooseLogo(input: HTMLInputElement): void {
    const file = input.files?.[0];
    input.value = '';
    if (!file) return;
    this.logoError = '';
    if (!/^image\/(png|jpeg|webp)$/.test(file.type) || file.size > MAX_FILE_BYTES) {
      this.logoError = 'Escolha uma imagem PNG, JPG ou WebP até 10 MB.';
      return;
    }
    this.processing = true;
    const url = URL.createObjectURL(file);
    const image = new Image();
    image.onload = () => {
      const scale = Math.min(1, LOGO_SIZE / Math.max(image.width, image.height));
      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, Math.round(image.width * scale));
      canvas.height = Math.max(1, Math.round(image.height * scale));
      canvas.getContext('2d')!.drawImage(image, 0, 0, canvas.width, canvas.height);
      this.logo = canvas.toDataURL('image/png');
      URL.revokeObjectURL(url);
      this.processing = false;
    };
    image.onerror = () => { URL.revokeObjectURL(url); this.processing = false; this.logoError = 'Não foi possível abrir esta imagem.'; };
    image.src = url;
  }

  useOriginalLogo(): void { this.logo = ''; this.logoError = ''; }

  save(): void {
    if (this.form.invalid || this.saving || this.processing) { this.form.markAllAsTouched(); return; }
    this.saving = true;
    this.saveError = '';
    this.companyService.update({ ...this.form.getRawValue(), logo: this.logo })
      .pipe(takeUntil(this.destroyed), finalize(() => { this.saving = false; }))
      .subscribe({
        next: () => this.snackbar.success('Dados da empresa guardados.'),
        error: error => { this.saveError = error.error?.detail || error.error?.message || 'Não foi possível guardar.'; }
      });
  }

  private fill(company: Company): void {
    this.form.reset({ name: company.name, nuit: company.nuit, address: company.address, phone: company.phone,
      email: company.email, receiptFooter: company.receiptFooter });
    this.logo = company.logo;
  }
}
