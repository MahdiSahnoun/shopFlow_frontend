export enum Role {
  ADMIN = 'ADMIN',
  SELLER = 'SELLER',
  CUSTOMER = 'CUSTOMER'
}

export interface User {
  id: number;
  email: string;
  prenom: string;
  nom: string;
  role: Role;
  actif: boolean;
  dateCreation: string;
  ville?: string;
}

export interface Address {
  id?: number;
  rue: string;
  ville: string;
  codePostal: string;
  pays: string;
  principal: boolean;
}

export interface AuthResponse {
  token: string;
  refreshToken: string;
  user: User;
}

export interface Product {
  id?: number;
  nom: string;
  description: string;
  prix: number;
  prixPromo?: number;
  stock: number;
  actif: boolean;
  dateCreation?: string;
  images: string;
  categories: number[];
  sellerId?: number;
}

export interface Category {
  id?: number;
  nom: string;
  description?: string;
  parentId?: number;
  sousCategories?: Category[];
}

export interface CartItem {
  id?: number;
  productId: number;
  productName: string;
  prixUnitaire: number;
  quantite: number;
  sousTotal: number;
  stock: number;
  productImages: string;
}

export interface Cart {
  id?: number;
  items: CartItem[];
  total: number;
}

export interface OrderItem {
  id?: number;
  productId: number;
  productName: string;
  prixUnitaire: number;
  quantite: number;
}

export interface Order {
  id?: number;
  numeroCommande?: string;
  dateCommande: string;
  statut: string;
  total?: number;
  totalTTC?: number;
  sousTotal?: number;
  remise?: number;
  items: OrderItem[];
  adresseLivraison?: string;
  deliveryAddressId?: number;
  customerId?: number;
  customerName?: string;
  customerEmail?: string;
  paymentMethod?: string;
  paymentStatus?: string;
  couponCode?: string;
  isPaid: boolean;
  sellerId?: number;
}

export enum DiscountType {
  PERCENTAGE = 'PERCENTAGE',
  FIXED = 'FIXED',
}

export enum CouponScope {
  GLOBAL = 'GLOBAL',
  SELLER = 'SELLER',
  PRODUCT = 'PRODUCT',
  CATEGORY = 'CATEGORY',
}

export interface Coupon {
  id?: number;
  code: string;
  description: string;
  discountType: DiscountType | string;
  value: number;
  minOrderAmount?: number;
  scope: CouponScope | string;
  startDate: Date | string;
  endDate: Date | string;
  isActive: boolean;
  maxUsage?: number;
  currentUsage?: number;
  createdBy?: number;
  createdByRole?: string;
  sellerId?: number;
  productIds?: number[];
  categoryIds?: number[];
  createdAt?: Date | string;
  updatedAt?: Date | string;
}

export interface CouponValidationResponse {
  isValid: boolean;
  discountAmount: number;
  finalTotal: number;
  message?: string;
  coupon?: Coupon;
}
