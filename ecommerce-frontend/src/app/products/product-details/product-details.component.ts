import { Component } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { SecurityContext } from '@angular/core';
import { DomSanitizer } from '@angular/platform-browser';
import { Observable, of } from 'rxjs';
import { switchMap } from 'rxjs/operators';
import { ProductService } from '../../core/services/product.service';
import { Product } from '../../core/models/product.models';

/** Exibe detalhes do produto, galeria de imagens e produtos similares. */
@Component({
  selector: 'app-product-details',
  templateUrl: './product-details.component.html',
  styleUrls: ['./product-details.component.scss'],
})
export class ProductDetailsComponent {
  product$: Observable<Product | null>;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private productService: ProductService,
    private sanitizer: DomSanitizer
  ) {
    this.product$ = this.route.paramMap.pipe(
      switchMap((params) => {
        const id = Number(params.get('id'));
        if (isNaN(id)) return of(null);
        return this.productService.getProductById(id);
      })
    );
  }

  /** Sanitiza HTML da descrição para prevenir XSS (neutraliza scripts maliciosos) */
  safeDescription(html: string | undefined): string {
    if (!html) return '';
    return this.sanitizer.sanitize(SecurityContext.HTML, html) ?? '';
  }

  getImageUrl(product: Product): string {
    const path =
      product.imagemPrincipal ||
      product.imagens?.[0]?.url;
    return this.productService.getImageUrl(path);
  }

  getGalleryImages(product: Product): string[] {
    if (!product.imagens?.length) return [];
    return product.imagens
      .sort((a, b) => (a.ordem ?? 0) - (b.ordem ?? 0))
      .map((img) => this.productService.getImageUrl(img.url));
  }

  goBack(): void {
    this.router.navigate(['/products']);
  }
}
