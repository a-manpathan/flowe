export interface Product {
  id?: string;
  name: string;
  description: string;
  price: number;
  discount: number;
  category: "Ready Bouquets" | "DIY Flower Kits" | "Pipe Cleaner Supplies" | "Desk Decor";
  images: string[];
  stock: number;
  isBestSeller: boolean;
  createdAt?: string;
}

export interface CustomRequest {
  id?: string;
  fullName: string;
  phone: string;
  email: string;
  budget: string;
  deliveryDate: string;
  description: string;
  referenceImages: string[];
  status: "Pending" | "Quoted" | "Accepted" | "Rejected" | "Completed";
  quotationText?: string;
  quotationPrice?: number;
  createdAt?: string;
}

export interface Order {
  id?: string;
  productId: string;
  productName: string;
  productImage: string;
  quantity: number;
  totalPrice: number;
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  customerAddress: string;
  paymentMethod: "Cash On Delivery" | "UPI" | "Razorpay";
  status: "Pending" | "Processing" | "Shipped" | "Completed" | "Cancelled";
  createdAt?: string;
}

export interface Subscriber {
  id?: string;
  email: string;
  createdAt?: string;
}

export interface Review {
  id?: string;
  productId: string;
  customerName: string;
  rating: number;
  comment: string;
  createdAt?: string;
}

export type CategoryType = "Ready Bouquets" | "DIY Flower Kits" | "Pipe Cleaner Supplies" | "Desk Decor" | "All";
export type TabType = 
  | "home" 
  | "collection" 
  | "product" 
  | "custom-request" 
  | "admin" 
  | "about-us" 
  | "contact-us";
