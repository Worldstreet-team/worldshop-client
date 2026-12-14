import { api } from '@/shared/lib/api';
import type {
  Product,
  Category,
  CategoryAttribute,
  Review,
  ProductFilters,
  StoreInfo
} from '@/features/catalog/types';
import type { ApiResponse, PaginatedResponse } from '@/shared/types/common.types';

const normalizeProduct = (product: Product): Product => ({
  ...product,
  tags: Array.isArray(product.tags) ? product.tags : [],
  images: Array.isArray(product.images) ? product.images : [],
  variants: Array.isArray(product.variants) ? product.variants : [],
  digitalAssets: Array.isArray(product.digitalAssets) ? product.digitalAssets : [],
});

const normalizeProducts = (products: Product[] | undefined): Product[] =>
  Array.isArray(products) ? products.map(normalizeProduct) : [];

export const productService = {
  getProducts: async (filters?: ProductFilters): Promise<PaginatedResponse<Product>> => {
    const res = await api.get<{ success: boolean; data: Product[]; pagination: PaginatedResponse<Product>['pagination'] }>(
      '/products',
      filters as Record<string, unknown>,
    );
    return { data: normalizeProducts(res.data), pagination: res.pagination };
  },

  getProductBySlug: async (slug: string): Promise<Product | null> => {
    const res = await api.get<ApiResponse<Product>>(`/products/${slug}`);
    return res.data ? normalizeProduct(res.data) : null;
  },

  getProductById: async (id: string): Promise<Product | null> => {
    const res = await api.get<ApiResponse<Product>>(`/products/id/${id}`);
    return res.data ? normalizeProduct(res.data) : null;
  },

  getFeaturedProducts: async (limit = 8): Promise<Product[]> => {
    const res = await api.get<ApiResponse<Product[]>>('/products/featured', { limit });
    return normalizeProducts(res.data);
  },

  getRelatedProducts: async (productId: string, limit = 8): Promise<Product[]> => {
    const res = await api.get<ApiResponse<Product[]>>(`/products/${productId}/related`, { limit });
    return normalizeProducts(res.data);
  },

  searchProducts: async (query: string, limit = 10): Promise<Product[]> => {
    const res = await api.get<ApiResponse<Product[]>>('/products/search', { q: query, limit });
    return normalizeProducts(res.data);
  },

  getPriceRange: async (): Promise<{ min: number; max: number }> => {
    const res = await api.get<ApiResponse<{ min: number; max: number }>>('/products/price-range');
    return res.data;
  },

  getBrands: async (): Promise<string[]> => {
    const res = await api.get<ApiResponse<string[]>>('/products/brands');
    return res.data;
  },

  getProductReviews: (productId: string, page = 1, limit = 10) =>
    api.get<PaginatedResponse<Review>>(`/products/${productId}/reviews`, { page, limit }),

  addProductReview: (productId: string, data: { rating: number; title?: string; comment: string }) =>
    api.post<ApiResponse<Review>>(`/products/${productId}/reviews`, data),
};

export const storeService = {
  getStoreBySlug: async (slug: string, filters?: ProductFilters): Promise<{ store: StoreInfo; products: PaginatedResponse<Product> } | null> => {
    try {
      const res = await api.get<{ success: boolean; store: StoreInfo; data: Product[]; pagination: PaginatedResponse<Product>['pagination'] }>(
        `/store/${slug}`,
        filters as Record<string, unknown>,
      );
      return { store: res.store, products: { data: res.data, pagination: res.pagination } };
    } catch {
      return null;
    }
  },
};

export const categoryService = {
  getCategories: async (): Promise<Category[]> => {
    const res = await api.get<ApiResponse<Category[]>>('/categories');
    return res.data;
  },

  getCategoryAttributes: async (categoryId: string): Promise<CategoryAttribute[]> => {
    const res = await api.get<ApiResponse<CategoryAttribute[]>>(
      `/categories/id/${categoryId}/attributes`,
    );
    return res.data;
  },

  getFeaturedCategories: async (limit = 4): Promise<Category[]> => {
    const res = await api.get<ApiResponse<Category[]>>('/categories/featured', { limit });
    return res.data;
  },

  getCategoryBySlug: async (slug: string, filters?: ProductFilters) => {
    const res = await api.get<ApiResponse<{ category: Category; products: PaginatedResponse<Product> }>>(
      `/categories/${slug}`,
      filters as Record<string, unknown>,
    );
    return res.data;
  },

  getCategoryById: async (id: string): Promise<Category | null> => {
    const res = await api.get<ApiResponse<Category>>(`/categories/id/${id}`);
    return res.data ?? null;
  },
};
