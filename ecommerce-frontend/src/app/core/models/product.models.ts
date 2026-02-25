/** Contratos de catálogo espelhando o backend NestJS */

export interface ProductImage {
  id: number;
  url: string;
  produtoId: number;
  ordem?: number;
}

export interface Category {
  id: number;
  nome: string;
}

export interface Brand {
  id: number;
  nome: string;
}

export interface Product {
  id: number;
  nome: string;
  descricao: string;
  preco: number;
  stock: number;
  categoryId: number;
  brandId: number;
  categoria?: Category;
  marca?: Brand;
  imagens?: ProductImage[];
  imagemPrincipal?: string;
}

export interface ProductsListResponse {
  data: Product[];
  total: number;
  limit: number;
  offset: number;
}

export interface ProductsQueryParams {
  limit?: number;
  offset?: number;
  search?: string;
  categoryId?: number;
  brandId?: number;
}
