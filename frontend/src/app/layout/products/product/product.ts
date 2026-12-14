import { Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { IProduct } from '../../../core/models/product.model';
import { ImageUrlPipe } from '../../../core/utils/image-url-pipe';
import { PricePipe } from '../../../core/utils/price-pipe';
import { getStockLabel } from '../../../core/utils/stock-label';

@Component({
  imports: [RouterLink, ImageUrlPipe, PricePipe],
  selector: 'app-product',
  styleUrl: './product.css',
  templateUrl: './product.html',
})
export class Product {
  product = input.required<IProduct>();
  stockLabel = computed(() => getStockLabel(this.product().qty));
}
