import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { catchError, retry, map } from 'rxjs/operators';
import { environment } from '../../../environments/environment';
import {
  Product,
  Category,
  Brand,
  ProductsListResponse,
  ProductsQueryParams,
} from '../models/product.models';

const RETRY_COUNT = 2;
const DEFAULT_LIMIT = 12;
const DEFAULT_OFFSET = 0;

/** Serviço read-only para endpoints públicos do catálogo. Sem métodos de escrita. */
@Injectable({ providedIn: 'root' })
export class ProductService {
  private readonly apiUrl = environment.apiUrl;
  private readonly uploadsUrl = environment.uploadsUrl;

  constructor(private http: HttpClient) {}

  getProducts(params: ProductsQueryParams = {}): Observable<ProductsListResponse> {
    let httpParams = new HttpParams()
      .set('limit', String(params.limit ?? DEFAULT_LIMIT))
      .set('offset', String(params.offset ?? DEFAULT_OFFSET));

    if (params.search?.trim()) {
      httpParams = httpParams.set('search', params.search.trim());
    }
    if (params.categoryId != null) {
      httpParams = httpParams.set('categoryId', String(params.categoryId));
    }
    if (params.brandId != null) {
      httpParams = httpParams.set('brandId', String(params.brandId));
    }

    return this.http
      .get<ProductsListResponse>(`${this.apiUrl}/products`, { params: httpParams })
      .pipe(
        retry(RETRY_COUNT),
        map((res) => ({
          data: res.data ?? [],
          total: res.total ?? 0,
          limit: res.limit ?? DEFAULT_LIMIT,
          offset: res.offset ?? DEFAULT_OFFSET,
        })),
        catchError(() =>
          of({
            data: [],
            total: 0,
            limit: params.limit ?? DEFAULT_LIMIT,
            offset: params.offset ?? DEFAULT_OFFSET,
          } as ProductsListResponse)
        )
      );
  }

  getProductById(id: number): Observable<Product | null> {
    return this.http.get<Product>(`${this.apiUrl}/products/${id}`).pipe(
      retry(RETRY_COUNT),
      catchError(() => of(null))
    );
  }

  getCategories(): Observable<Category[]> {
    return this.http.get<Category[]>(`${this.apiUrl}/categories`).pipe(
      retry(RETRY_COUNT),
      map((data) => (Array.isArray(data) ? data : [])),
      catchError(() => of([]))
    );
  }

  getBrands(): Observable<Brand[]> {
    return this.http.get<Brand[]>(`${this.apiUrl}/brands`).pipe(
      retry(RETRY_COUNT),
      map((data) => (Array.isArray(data) ? data : [])),
      catchError(() => of([]))
    );
  }

  /** Retorna URL completa para imagem (path relativo do backend) */
  getImageUrl(path: string | undefined): string {
    if (!path) return '';
    if (path.startsWith('http')) return path;
    return `${this.uploadsUrl}/${path.replace(/^\//, '')}`;
  }
}
