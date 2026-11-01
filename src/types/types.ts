export type ShippingAddress = {
  _id: string;
  fullName: string;
  contactNumber: string;
  addressLine1: string;
  addressLine2?: string;
  landmark?: string;
  city: string;
  state: string;
  country: string;
  pinCode: string;
  addressType: "Home" | "Office" | "Other";
  isDefault: boolean;
};

export type ShippingAddressInput = Omit<ShippingAddress, "_id" | "isDefault"> & {
  isDefault?: boolean;
};

export type User = {
  name: string;
  email: string;
  photo: string;
  gender: string;
  role: string;
  dob: string;
  _id: string;
  contactNumber: string;
  shippingAddresses?: ShippingAddress[];
};


export type UserLoginReq = {
  gender: string;
  dob: string;
  contactNumber: string;
};

export type Product = {
  name: string;
  price: number;
  offerPrice?: number;
  categories: string[];
  // weight: number;
  description: string;
  isCustomized: boolean;
  photos: {
    url: string;
    public_id: string;
  }[];
  _id: string;
  createdAt?: string;
  updatedAt?: string;
};

export const getProductPayablePrice = (product: Pick<Product, "price" | "offerPrice">) =>
  product.offerPrice ?? product.price;

export type Review = {
  rating: number;
  comment: string;
  product: string;
  user: {
    name: string;
    photo: string;
    _id: string;
  };
  _id: string;
};

export type ShippingInfo = {
  address: string;
  city: string;
  state: string;
  country: string;
  pinCode: number;
};

export const SIZE_OPTIONS = ["XS", "S", "M", "L", "XL", "XXL"] as const;
export type ProductSize = typeof SIZE_OPTIONS[number];

export type CartItem = {
  productId: string;
  photo: string;
  name: string;
  price: number;
  quantity: number;
  size: ProductSize;
  // weight: number;
  isCustomized?: boolean;
  customizedUserName?: string;
  customizedUserDescription?: string;
};

export type OrderItem = Omit<CartItem, '_id'>;

export type Order = {
  orderItems: OrderItem[];
  shippingInfo: ShippingInfo;
  subtotal: number;
  tax: number;
  shippingCharges: number;
  discount: number;
  total: number;
  status: "Processing" | "Shipped" | "Delivered" | "Cancelled" | string;
  cancellationReason?: string;
  trackingId?: string;
  deliveryPartner?: "shiprocket" | "indiapost" | "delhivery";
  user: {
    name: string;
    _id: string;
  };
  _id: string;
  paymentStatus: "Pending" | "Completed";
  // paymentScreenShot: string;
  // paymentRefId: string;
createdAt: string;
updatedAt: string;
};

export type CategoryCount = {
  [key: string]: number;
};

type CountAndChange = {
  revenue: number;
  product: number;
  user: number;
  order: number;
};

type LatestTransaction = {
  _id: string;
  amount: number;
  discount: number;
  quantity: number;
  status: string;
  paymentStatus: boolean;
};

export type Stats = {
  categoryCount: CategoryCount[];
  changePercent: CountAndChange;
  count: CountAndChange;
  chart: {
    order: number[];
    revenue: number[];
  };
  userRatio: {
    male: number;
    female: number;
    other: number;
  };
  latestTransaction: LatestTransaction[];
};

type OrderFullfillment = {
  processing: number;
  shipped: number;
  delivered: number;
};

type RevenueDistribution = {
  netMargin: number;
  discount: number;
  productionCost: number;
  burnt: number;
  marketingCost: number;
};

type UsersAgeGroup = {
  teen: number;
  adult: number;
  old: number;
};

export type Pie = {
  orderFullfillment: OrderFullfillment;
  productCategories: Record<string, number>[];
  revenueDistribution: RevenueDistribution;
  usersAgeGroup: UsersAgeGroup;
  adminCustomer: {
    admin: number;
    customer: number;
  };
};

export type Bar = {
  users: number[];
  products: number[];
  orders: number[];
};
export type Line = {
  users: number[];
  products: number[];
  discount: number[];
  revenue: number[];
};

export type CouponType = {
  code: string;
  amount: number;
  _id: string;
  createdAt?: string;
  updatedAt?: string;
};
export type Notifications = {
  _id:string;
  productName: string;
  productId: string;
  email: string;
}

export type UserPayment={
  _id:string;
  userId:string;
  reusableProductId:string;
  amount:number;
  paymentStatus:"pending"|"completed";
}
