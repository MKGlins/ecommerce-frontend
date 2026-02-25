import { Component, Input } from '@angular/core';
import { Product } from '../../core/models/product.models';

/** Componente Dumb: exibe um produto via @Input, sem lógica de estado. */
@Component({
  selector: 'app-product-card',
  templateUrl: './product-card.component.html',
  styleUrls: ['./product-card.component.scss'],
})
export class ProductCardComponent {
  @Input() product!: Product;
  @Input() imageUrl = '';
}
