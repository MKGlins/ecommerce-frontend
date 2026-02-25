import { Component, OnInit, OnDestroy } from '@angular/core';
import { FormControl } from '@angular/forms';
import { BehaviorSubject, Subject, combineLatest, merge } from 'rxjs';
import {
  debounceTime,
  distinctUntilChanged,
  switchMap,
  startWith,
  takeUntil,
  tap,
  skip,
} from 'rxjs/operators';
import { ProductService } from '../core/services/product.service';
import { Product, Category, Brand } from '../core/models/product.models';

const PAGE_SIZE = 12;
const DEBOUNCE_MS = 300;

/** Smart Component: gere estado, filtros, paginação e subscrições ao ProductService */
@Component({
  selector: 'app-products',
  templateUrl: './products.component.html',
  styleUrls: ['./products.component.scss'],
})
export class ProductsComponent implements OnInit, OnDestroy {
  searchControl = new FormControl('');
  categoryControl = new FormControl(null as number | null);
  brandControl = new FormControl(null as number | null);

  products: Product[] = [];
  categories: Category[] = [];
  brands: Brand[] = [];
  loading = false;
  total = 0;
  currentPage = 1;
  readonly pageSize = PAGE_SIZE;

  private readonly page$ = new BehaviorSubject(1);
  private readonly destroy$ = new Subject<void>();

  constructor(public productService: ProductService) {}

  ngOnInit(): void {
    this.productService.getCategories().pipe(takeUntil(this.destroy$)).subscribe((data) => {
      this.categories = data;
    });

    this.productService.getBrands().pipe(takeUntil(this.destroy$)).subscribe((data) => {
      this.brands = data;
    });

    const search$ = this.searchControl.valueChanges.pipe(
      startWith(this.searchControl.value),
      debounceTime(DEBOUNCE_MS),
      distinctUntilChanged()
    );

    const category$ = this.categoryControl.valueChanges.pipe(
      startWith(this.categoryControl.value)
    );

    const brand$ = this.brandControl.valueChanges.pipe(
      startWith(this.brandControl.value)
    );

    merge(search$, category$, brand$)
      .pipe(skip(3), takeUntil(this.destroy$))
      .subscribe(() => this.page$.next(1));

    combineLatest([search$, category$, brand$, this.page$])
      .pipe(
        takeUntil(this.destroy$),
        switchMap(([search, categoryId, brandId, page]) => {
          this.loading = true;
          return this.productService.getProducts({
            search: search || undefined,
            categoryId: categoryId ?? undefined,
            brandId: brandId ?? undefined,
            limit: PAGE_SIZE,
            offset: (page - 1) * PAGE_SIZE,
          });
        })
      )
      .subscribe({
        next: (res) => {
          this.products = res.data;
          this.total = res.total;
          this.loading = false;
        },
        error: () => {
          this.products = [];
          this.total = 0;
          this.loading = false;
        },
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  get totalPages(): number {
    return Math.ceil(this.total / PAGE_SIZE) || 1;
  }

  goToPage(page: number): void {
    if (page < 1 || page > this.totalPages) return;
    this.currentPage = page;
    this.page$.next(page);
  }

  onFilterChange(): void {
    this.currentPage = 1;
    this.page$.next(1);
  }
}
