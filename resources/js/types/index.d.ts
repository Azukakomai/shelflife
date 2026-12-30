export interface User {
    id: number;
    name: string;
    email: string;
    email_verified_at?: string;
    role: 'admin' | 'staff';
}

export interface Category {
    id: number;
    name: string;
    products_count?: number;
}

export interface Unit {
    id: number;
    name: string;
    products_count?: number;
}

export type PriceUnit = '$' | 'IDR';

export interface Product {
    id: number;
    category_id: number | null;
    sku: string;
    name: string;
    stock: number;
    min_stock: number;
    unit: string;
    price: string | null;
    image_path: string | null;
    image_url: string | null;
    category?: Category | null;
    created_at: string;
    updated_at: string;
}

export type StockLogType = 'in' | 'out';

export interface StockLog {
    id: number;
    product_id: number;
    user_id: number;
    type: StockLogType;
    quantity: number;
    stock_after: number;
    notes: string | null;
    created_at: string;
    product?: Pick<Product, 'id' | 'name' | 'sku' | 'unit'>;
    user?: Pick<User, 'id' | 'name'>;
}

export interface PaginationLink {
    url: string | null;
    label: string;
    active: boolean;
}

export interface Paginator<T> {
    data: T[];
    current_page: number;
    last_page: number;
    from: number | null;
    to: number | null;
    total: number;
    per_page: number;
    links: PaginationLink[];
    prev_page_url: string | null;
    next_page_url: string | null;
}

export type PageProps<
    T extends Record<string, unknown> = Record<string, unknown>,
> = T & {
    auth: {
        user: User;
    };
    flash: {
        success?: string | null;
        error?: string | null;
    };
    timezone: string;
    lowStockCount: number;
    priceUnit: PriceUnit;
};
