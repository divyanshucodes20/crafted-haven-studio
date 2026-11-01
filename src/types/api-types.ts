import {
  Bar,
  CartItem,
  CouponType,
  Line,
  Notifications,
  Order,
  Pie,
  Product,
  Review,
  ShippingInfo,
  Stats,
  User,
  UserPayment
} from "./types";

export type CustomError = {
  status: number;
  data: {
    message: string;
    success: boolean;
  };
};

export type MessageResponse = {
  success: boolean;
  message: string;
};

export type AllUsersResponse = {
  success: boolean;
  users: User[];
};

export type UserResponse = {
  success: boolean;
  user: User;
};

export type AllProductsResponse = {
  success: boolean;
  products: Product[];
};
export type AllCategoryProductsResponse = {
  success: boolean;
  products: Product[];
};

export type AllReviewsResponse = {
  success: boolean;
  reviews: Review[];
};

export type AllNotificationsResponse = {
  success: boolean;
  notifications: Notifications[];
}

export type CategoriesResponse = {
  success: boolean;
  categories: string[];
};

export type SearchProductsResponse = AllProductsResponse & {
  totalPage: number;
};
export type SearchProductsRequest = {
  price: number;
  page: number;
  category: string;
  search: string;
  sort: string;
};
export type SearchCategoryProductsRequest = {
  category: string;
}
export type ProductResponse = {
  success: boolean;
  product: Product;
};

export type AllOrdersResponse = {
  success: boolean;
  orders: Order[];
};
export type OrderDetailsResponse = {
  success: boolean;
  order: Order;
};

export type StatsResponse = {
  success: boolean;
  stats: Stats;
};

export type PieResponse = {
  success: boolean;
  charts: Pie;
};

export type BarResponse = {
  success: boolean;
  charts: Bar;
};

export type LineResponse = {
  success: boolean;
  charts: Line;
};

export type NewReviewRequest = {
  rating: number;
  comment: string;
  productId: string;
};

export type DeleteReviewRequest = {
  reviewId: string;
};

export type NewProductRequest = {
  formData: FormData;
};

export type UpdateProductRequest = {
  productId: string;
  formData: FormData;
};
export type DeleteProductRequest = {
  productId: string;
};

export type NewOrderRequest = {
  formData: FormData;
};

export type OfferType = "percentage" | "fixed";
export type OfferScope = "product" | "category" | "all";

export type Offer = {
  _id: string;
  name: string;
  type: OfferType;
  amount: number;
  scope: OfferScope;
  product?: string;
  category?: string;
  startsAt?: string;
  endsAt?: string;
  createdAt?: string;
  updatedAt?: string;
};

export type OfferInput = Omit<Offer, "_id" | "createdAt" | "updatedAt">;

export type Headline = {
  key: "homepage" | string;
  text: string;
  color: string;
};

export type HeadlineResponse = {
  success: boolean;
  headline?: Headline | null;
};

export type UpdateOrderRequest = {
  orderId: string;
  trackingId?: string;
  deliveryPartner?: "shiprocket" | "indiapost" | "delhivery";
  cancellationReason?: string;
};

export type DeleteUserRequest = {
  userId: string;
};

export type AllDiscountResponse = {
  success: boolean;
  coupons: CouponType[];
};

export type SingleDiscountResponse = {
  success: boolean;
  coupon: CouponType;
};

export type AllUserPendingPaymentsResponse = {
  success: boolean;
  payments: UserPayment[];
}
export type PaymentDetailsResponse={
  success:boolean;
  payment:UserPayment;
}
export type PaymentDetailsRequest={
  paymentId:string;
}
export interface NewUserReviewRequest {
  userName: string;
  reviewDescription: string;
  userEmail: string;
  userPicture: string;
  uploaded?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface UserReviewResponse {
  success: boolean;
  review: NewUserReviewRequest & { _id: string };
}

export interface AllUserReviewsResponse {
  success: boolean;
  reviews: (NewUserReviewRequest & { _id: string })[];
}
export interface GetReviewRequest{
  reviewId: string;
}

// Single coupon structure
export interface Coupon {
  _id: string;
  code: string;
  amount: number;
  createdAt?: string;
  updatedAt?: string;
}


// Response from GET /coupon/:id
export interface CouponResponse {
  success: boolean;
  coupon: Coupon;
}

// Response from GET /coupon/all
export interface AllCouponsResponse {
  success: boolean;
  coupons: Coupon[];
}

// Request body for creating a new coupon
export interface NewCouponRequest {
  body: {
    code?: string;
    amount?: number;
  };
}

// Request body for updating a coupon
export interface UpdateCouponRequest {
  id: string;
  body: {
    code?: string;
    amount?: number;
  };
}
export interface getCouponRequest {
  couponId: string;
}
export interface ShippingCostResponse {
  courier: string;
  estimated_delivery_days: number;
  rate: number;
}
interface CostShippingInfo {
  destination_postal_code: number;
  weight: number;
}
export interface ShippingCostRequest {
shippingInfo:CostShippingInfo;
}

export interface OrderItemWithCustomization extends CartItem {
  customizedUserName?: string;
  customizedUserDescription?: string;
}
