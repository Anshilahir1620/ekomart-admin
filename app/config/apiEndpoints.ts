export const API_ENDPOINTS = {
  ROLES: 'roles',
  BANNERS: 'banner',
  USERS: 'users',
  SUBCATEGORY: 'productsSubCategory',
  PRODUCT_TYPE: 'Producttype',
  CATEGORY:'category',
  DIETARY: 'dietary',
} as const;

export type ApiEndpoint = typeof API_ENDPOINTS[keyof typeof API_ENDPOINTS];       