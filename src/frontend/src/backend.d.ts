import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface CartItem {
    size: string;
    productId: bigint;
    quantity: bigint;
}
export interface Order {
    id: bigint;
    status: string;
    createdAt: bigint;
    totalAmount: bigint;
    buyerId: Principal;
    items: Array<OrderItem>;
}
export interface Product {
    id: bigint;
    name: string;
    description: string;
    sizes: Array<string>;
    stock: bigint;
    imageUrl: string;
    category: string;
    rating: number;
    price: bigint;
    reviewCount: bigint;
}
export interface OrderItem {
    name: string;
    size: string;
    productId: bigint;
    quantity: bigint;
    price: bigint;
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    addProduct(name: string, description: string, category: string, price: bigint, sizes: Array<string>, imageUrl: string, stock: bigint): Promise<bigint>;
    addToCart(productId: bigint, size: string, quantity: bigint): Promise<boolean>;
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    clearCart(): Promise<void>;
    deleteProduct(id: bigint): Promise<boolean>;
    getAllOrders(): Promise<Array<Order>>;
    getCallerUserRole(): Promise<UserRole>;
    getCart(): Promise<Array<CartItem>>;
    getMyOrders(): Promise<Array<Order>>;
    getProductById(id: bigint): Promise<Product | null>;
    getProducts(): Promise<Array<Product>>;
    getProductsByCategory(category: string): Promise<Array<Product>>;
    isCallerAdmin(): Promise<boolean>;
    placeOrder(): Promise<bigint>;
    removeFromCart(productId: bigint, size: string): Promise<boolean>;
    searchProducts(q: string): Promise<Array<Product>>;
    seedProducts(): Promise<void>;
    updateCartItem(productId: bigint, size: string, quantity: bigint): Promise<boolean>;
    updateOrderStatus(orderId: bigint, status: string): Promise<boolean>;
    updateProduct(id: bigint, name: string, description: string, category: string, price: bigint, sizes: Array<string>, imageUrl: string, stock: bigint): Promise<boolean>;
}
