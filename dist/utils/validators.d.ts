import { z } from 'zod';
export declare const createAnimalSchema: z.ZodObject<{
    tagNumber: z.ZodString;
    breed: z.ZodString;
    type: z.ZodString;
    birthDate: z.ZodEffects<z.ZodString, Date, string>;
    gender: z.ZodEnum<["male", "female"]>;
    location: z.ZodOptional<z.ZodString>;
    healthStatus: z.ZodOptional<z.ZodEnum<["healthy", "sick", "injured", "deceased"]>>;
    weight: z.ZodOptional<z.ZodNumber>;
    notes: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    type: string;
    tagNumber: string;
    breed: string;
    birthDate: Date;
    gender: "male" | "female";
    location?: string | undefined;
    healthStatus?: "healthy" | "sick" | "injured" | "deceased" | undefined;
    weight?: number | undefined;
    notes?: string | undefined;
}, {
    type: string;
    tagNumber: string;
    breed: string;
    birthDate: string;
    gender: "male" | "female";
    location?: string | undefined;
    healthStatus?: "healthy" | "sick" | "injured" | "deceased" | undefined;
    weight?: number | undefined;
    notes?: string | undefined;
}>;
export declare const createProductionSchema: z.ZodObject<{
    date: z.ZodEffects<z.ZodString, Date, string>;
    totalEggs: z.ZodNumber;
    gradeBreakdown: z.ZodObject<{
        gradeA: z.ZodNumber;
        gradeB: z.ZodNumber;
        gradeC: z.ZodNumber;
        broken: z.ZodNumber;
    }, "strip", z.ZodTypeAny, {
        gradeA: number;
        gradeB: number;
        gradeC: number;
        broken: number;
    }, {
        gradeA: number;
        gradeB: number;
        gradeC: number;
        broken: number;
    }>;
    notes: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    date: Date;
    totalEggs: number;
    gradeBreakdown: {
        gradeA: number;
        gradeB: number;
        gradeC: number;
        broken: number;
    };
    notes?: string | undefined;
}, {
    date: string;
    totalEggs: number;
    gradeBreakdown: {
        gradeA: number;
        gradeB: number;
        gradeC: number;
        broken: number;
    };
    notes?: string | undefined;
}>;
export declare const createEventSchema: z.ZodObject<{
    eventType: z.ZodEnum<["birth", "death", "vet_visit", "vaccination", "other"]>;
    date: z.ZodEffects<z.ZodString, Date, string>;
    animalId: z.ZodOptional<z.ZodString>;
    count: z.ZodOptional<z.ZodNumber>;
    description: z.ZodOptional<z.ZodString>;
    cost: z.ZodOptional<z.ZodNumber>;
}, "strip", z.ZodTypeAny, {
    date: Date;
    eventType: "birth" | "death" | "vet_visit" | "vaccination" | "other";
    description?: string | undefined;
    animalId?: string | undefined;
    count?: number | undefined;
    cost?: number | undefined;
}, {
    date: string;
    eventType: "birth" | "death" | "vet_visit" | "vaccination" | "other";
    description?: string | undefined;
    animalId?: string | undefined;
    count?: number | undefined;
    cost?: number | undefined;
}>;
export declare const createLocationSchema: z.ZodObject<{
    name: z.ZodString;
    type: z.ZodEnum<["barn", "pen", "field", "coop", "stable"]>;
    capacity: z.ZodNumber;
    description: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    type: "barn" | "pen" | "field" | "coop" | "stable";
    name: string;
    capacity: number;
    description?: string | undefined;
}, {
    type: "barn" | "pen" | "field" | "coop" | "stable";
    name: string;
    capacity: number;
    description?: string | undefined;
}>;
export declare const loginSchema: z.ZodObject<{
    email: z.ZodString;
    password: z.ZodString;
}, "strip", z.ZodTypeAny, {
    email: string;
    password: string;
}, {
    email: string;
    password: string;
}>;
export declare const registerSchema: z.ZodObject<{
    farmName: z.ZodString;
    ownerName: z.ZodString;
    email: z.ZodString;
    password: z.ZodString;
    phone: z.ZodOptional<z.ZodString>;
    address: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    ownerName: string;
    email: string;
    password: string;
    farmName: string;
    phone?: string | undefined;
    address?: string | undefined;
}, {
    ownerName: string;
    email: string;
    password: string;
    farmName: string;
    phone?: string | undefined;
    address?: string | undefined;
}>;
export declare const changePasswordSchema: z.ZodObject<{
    currentPassword: z.ZodString;
    newPassword: z.ZodString;
}, "strip", z.ZodTypeAny, {
    currentPassword: string;
    newPassword: string;
}, {
    currentPassword: string;
    newPassword: string;
}>;
export declare const resetPasswordSchema: z.ZodObject<{
    token: z.ZodString;
    newPassword: z.ZodString;
}, "strip", z.ZodTypeAny, {
    token: string;
    newPassword: string;
}, {
    token: string;
    newPassword: string;
}>;
export declare const createShopProductSchema: z.ZodObject<{
    name: z.ZodString;
    sku: z.ZodString;
    category: z.ZodEnum<["feed", "health", "equipment", "poultry", "seeds", "tools", "produce"]>;
    description: z.ZodString;
    price: z.ZodNumber;
    compareAtPrice: z.ZodOptional<z.ZodNumber>;
    cost: z.ZodDefault<z.ZodNumber>;
    stock: z.ZodDefault<z.ZodNumber>;
    lowStockThreshold: z.ZodDefault<z.ZodNumber>;
    unit: z.ZodDefault<z.ZodString>;
    imageUrl: z.ZodUnion<[z.ZodOptional<z.ZodEffects<z.ZodString, string, string>>, z.ZodLiteral<"">]>;
    supplierPlatform: z.ZodDefault<z.ZodEnum<["farmflow", "local", "aliexpress", "alibaba", "cjdropshipping"]>>;
    supplierName: z.ZodDefault<z.ZodString>;
    supplierUrl: z.ZodUnion<[z.ZodOptional<z.ZodEffects<z.ZodString, string, string>>, z.ZodLiteral<"">]>;
    dropshipped: z.ZodDefault<z.ZodBoolean>;
    status: z.ZodDefault<z.ZodEnum<["active", "draft", "archived"]>>;
    featured: z.ZodDefault<z.ZodBoolean>;
    tags: z.ZodDefault<z.ZodArray<z.ZodString, "many">>;
}, "strip", z.ZodTypeAny, {
    status: "active" | "draft" | "archived";
    name: string;
    description: string;
    cost: number;
    sku: string;
    category: "feed" | "health" | "equipment" | "poultry" | "seeds" | "tools" | "produce";
    price: number;
    stock: number;
    lowStockThreshold: number;
    unit: string;
    supplierPlatform: "farmflow" | "local" | "aliexpress" | "alibaba" | "cjdropshipping";
    supplierName: string;
    dropshipped: boolean;
    featured: boolean;
    tags: string[];
    compareAtPrice?: number | undefined;
    imageUrl?: string | undefined;
    supplierUrl?: string | undefined;
}, {
    name: string;
    description: string;
    sku: string;
    category: "feed" | "health" | "equipment" | "poultry" | "seeds" | "tools" | "produce";
    price: number;
    status?: "active" | "draft" | "archived" | undefined;
    cost?: number | undefined;
    compareAtPrice?: number | undefined;
    stock?: number | undefined;
    lowStockThreshold?: number | undefined;
    unit?: string | undefined;
    imageUrl?: string | undefined;
    supplierPlatform?: "farmflow" | "local" | "aliexpress" | "alibaba" | "cjdropshipping" | undefined;
    supplierName?: string | undefined;
    supplierUrl?: string | undefined;
    dropshipped?: boolean | undefined;
    featured?: boolean | undefined;
    tags?: string[] | undefined;
}>;
export declare const updateShopProductSchema: z.ZodObject<{
    name: z.ZodOptional<z.ZodString>;
    sku: z.ZodOptional<z.ZodString>;
    category: z.ZodOptional<z.ZodEnum<["feed", "health", "equipment", "poultry", "seeds", "tools", "produce"]>>;
    description: z.ZodOptional<z.ZodString>;
    price: z.ZodOptional<z.ZodNumber>;
    compareAtPrice: z.ZodOptional<z.ZodOptional<z.ZodNumber>>;
    cost: z.ZodOptional<z.ZodDefault<z.ZodNumber>>;
    stock: z.ZodOptional<z.ZodDefault<z.ZodNumber>>;
    lowStockThreshold: z.ZodOptional<z.ZodDefault<z.ZodNumber>>;
    unit: z.ZodOptional<z.ZodDefault<z.ZodString>>;
    imageUrl: z.ZodOptional<z.ZodUnion<[z.ZodOptional<z.ZodEffects<z.ZodString, string, string>>, z.ZodLiteral<"">]>>;
    supplierPlatform: z.ZodOptional<z.ZodDefault<z.ZodEnum<["farmflow", "local", "aliexpress", "alibaba", "cjdropshipping"]>>>;
    supplierName: z.ZodOptional<z.ZodDefault<z.ZodString>>;
    supplierUrl: z.ZodOptional<z.ZodUnion<[z.ZodOptional<z.ZodEffects<z.ZodString, string, string>>, z.ZodLiteral<"">]>>;
    dropshipped: z.ZodOptional<z.ZodDefault<z.ZodBoolean>>;
    status: z.ZodOptional<z.ZodDefault<z.ZodEnum<["active", "draft", "archived"]>>>;
    featured: z.ZodOptional<z.ZodDefault<z.ZodBoolean>>;
    tags: z.ZodOptional<z.ZodDefault<z.ZodArray<z.ZodString, "many">>>;
}, "strip", z.ZodTypeAny, {
    status?: "active" | "draft" | "archived" | undefined;
    name?: string | undefined;
    description?: string | undefined;
    cost?: number | undefined;
    sku?: string | undefined;
    category?: "feed" | "health" | "equipment" | "poultry" | "seeds" | "tools" | "produce" | undefined;
    price?: number | undefined;
    compareAtPrice?: number | undefined;
    stock?: number | undefined;
    lowStockThreshold?: number | undefined;
    unit?: string | undefined;
    imageUrl?: string | undefined;
    supplierPlatform?: "farmflow" | "local" | "aliexpress" | "alibaba" | "cjdropshipping" | undefined;
    supplierName?: string | undefined;
    supplierUrl?: string | undefined;
    dropshipped?: boolean | undefined;
    featured?: boolean | undefined;
    tags?: string[] | undefined;
}, {
    status?: "active" | "draft" | "archived" | undefined;
    name?: string | undefined;
    description?: string | undefined;
    cost?: number | undefined;
    sku?: string | undefined;
    category?: "feed" | "health" | "equipment" | "poultry" | "seeds" | "tools" | "produce" | undefined;
    price?: number | undefined;
    compareAtPrice?: number | undefined;
    stock?: number | undefined;
    lowStockThreshold?: number | undefined;
    unit?: string | undefined;
    imageUrl?: string | undefined;
    supplierPlatform?: "farmflow" | "local" | "aliexpress" | "alibaba" | "cjdropshipping" | undefined;
    supplierName?: string | undefined;
    supplierUrl?: string | undefined;
    dropshipped?: boolean | undefined;
    featured?: boolean | undefined;
    tags?: string[] | undefined;
}>;
export declare const createShopOrderSchema: z.ZodObject<{
    items: z.ZodArray<z.ZodObject<{
        productId: z.ZodString;
        quantity: z.ZodNumber;
    }, "strip", z.ZodTypeAny, {
        productId: string;
        quantity: number;
    }, {
        productId: string;
        quantity: number;
    }>, "many">;
    customerName: z.ZodString;
    customerEmail: z.ZodString;
    customerPhone: z.ZodString;
    shippingAddress: z.ZodString;
    deliveryMethod: z.ZodEnum<["courier", "local_delivery", "pickup", "dropship"]>;
    paymentMethod: z.ZodEnum<["card", "cash_on_delivery", "bank_transfer"]>;
    notes: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    items: {
        productId: string;
        quantity: number;
    }[];
    customerName: string;
    customerEmail: string;
    customerPhone: string;
    shippingAddress: string;
    deliveryMethod: "courier" | "local_delivery" | "pickup" | "dropship";
    paymentMethod: "bank_transfer" | "card" | "cash_on_delivery";
    notes?: string | undefined;
}, {
    items: {
        productId: string;
        quantity: number;
    }[];
    customerName: string;
    customerEmail: string;
    customerPhone: string;
    shippingAddress: string;
    deliveryMethod: "courier" | "local_delivery" | "pickup" | "dropship";
    paymentMethod: "bank_transfer" | "card" | "cash_on_delivery";
    notes?: string | undefined;
}>;
export declare const updateShopOrderSchema: z.ZodObject<{
    paymentStatus: z.ZodOptional<z.ZodEnum<["paid", "pending", "refunded", "failed"]>>;
    fulfillmentStatus: z.ZodOptional<z.ZodEnum<["pending", "processing", "packed", "shipped", "delivered", "cancelled", "returned"]>>;
    carrier: z.ZodOptional<z.ZodString>;
    trackingNumber: z.ZodOptional<z.ZodString>;
    notes: z.ZodOptional<z.ZodString>;
    deliveryMethod: z.ZodOptional<z.ZodEnum<["courier", "local_delivery", "pickup", "dropship"]>>;
}, "strip", z.ZodTypeAny, {
    notes?: string | undefined;
    deliveryMethod?: "courier" | "local_delivery" | "pickup" | "dropship" | undefined;
    paymentStatus?: "pending" | "failed" | "paid" | "refunded" | undefined;
    fulfillmentStatus?: "pending" | "cancelled" | "processing" | "packed" | "shipped" | "delivered" | "returned" | undefined;
    carrier?: string | undefined;
    trackingNumber?: string | undefined;
}, {
    notes?: string | undefined;
    deliveryMethod?: "courier" | "local_delivery" | "pickup" | "dropship" | undefined;
    paymentStatus?: "pending" | "failed" | "paid" | "refunded" | undefined;
    fulfillmentStatus?: "pending" | "cancelled" | "processing" | "packed" | "shipped" | "delivered" | "returned" | undefined;
    carrier?: string | undefined;
    trackingNumber?: string | undefined;
}>;
export declare const updateShopSupplierSchema: z.ZodObject<{
    connected: z.ZodOptional<z.ZodBoolean>;
    defaultMarkup: z.ZodOptional<z.ZodNumber>;
    productCount: z.ZodOptional<z.ZodNumber>;
}, "strip", z.ZodTypeAny, {
    connected?: boolean | undefined;
    defaultMarkup?: number | undefined;
    productCount?: number | undefined;
}, {
    connected?: boolean | undefined;
    defaultMarkup?: number | undefined;
    productCount?: number | undefined;
}>;
export declare const importShopProductsSchema: z.ZodObject<{
    products: z.ZodArray<z.ZodObject<{
        name: z.ZodString;
        sku: z.ZodString;
        category: z.ZodEnum<["feed", "health", "equipment", "poultry", "seeds", "tools", "produce"]>;
        description: z.ZodString;
        price: z.ZodNumber;
        compareAtPrice: z.ZodOptional<z.ZodNumber>;
        cost: z.ZodDefault<z.ZodNumber>;
        stock: z.ZodDefault<z.ZodNumber>;
        lowStockThreshold: z.ZodDefault<z.ZodNumber>;
        unit: z.ZodDefault<z.ZodString>;
        imageUrl: z.ZodUnion<[z.ZodOptional<z.ZodEffects<z.ZodString, string, string>>, z.ZodLiteral<"">]>;
        supplierPlatform: z.ZodDefault<z.ZodEnum<["farmflow", "local", "aliexpress", "alibaba", "cjdropshipping"]>>;
        supplierName: z.ZodDefault<z.ZodString>;
        supplierUrl: z.ZodUnion<[z.ZodOptional<z.ZodEffects<z.ZodString, string, string>>, z.ZodLiteral<"">]>;
        dropshipped: z.ZodDefault<z.ZodBoolean>;
        status: z.ZodDefault<z.ZodEnum<["active", "draft", "archived"]>>;
        featured: z.ZodDefault<z.ZodBoolean>;
        tags: z.ZodDefault<z.ZodArray<z.ZodString, "many">>;
    }, "strip", z.ZodTypeAny, {
        status: "active" | "draft" | "archived";
        name: string;
        description: string;
        cost: number;
        sku: string;
        category: "feed" | "health" | "equipment" | "poultry" | "seeds" | "tools" | "produce";
        price: number;
        stock: number;
        lowStockThreshold: number;
        unit: string;
        supplierPlatform: "farmflow" | "local" | "aliexpress" | "alibaba" | "cjdropshipping";
        supplierName: string;
        dropshipped: boolean;
        featured: boolean;
        tags: string[];
        compareAtPrice?: number | undefined;
        imageUrl?: string | undefined;
        supplierUrl?: string | undefined;
    }, {
        name: string;
        description: string;
        sku: string;
        category: "feed" | "health" | "equipment" | "poultry" | "seeds" | "tools" | "produce";
        price: number;
        status?: "active" | "draft" | "archived" | undefined;
        cost?: number | undefined;
        compareAtPrice?: number | undefined;
        stock?: number | undefined;
        lowStockThreshold?: number | undefined;
        unit?: string | undefined;
        imageUrl?: string | undefined;
        supplierPlatform?: "farmflow" | "local" | "aliexpress" | "alibaba" | "cjdropshipping" | undefined;
        supplierName?: string | undefined;
        supplierUrl?: string | undefined;
        dropshipped?: boolean | undefined;
        featured?: boolean | undefined;
        tags?: string[] | undefined;
    }>, "many">;
}, "strip", z.ZodTypeAny, {
    products: {
        status: "active" | "draft" | "archived";
        name: string;
        description: string;
        cost: number;
        sku: string;
        category: "feed" | "health" | "equipment" | "poultry" | "seeds" | "tools" | "produce";
        price: number;
        stock: number;
        lowStockThreshold: number;
        unit: string;
        supplierPlatform: "farmflow" | "local" | "aliexpress" | "alibaba" | "cjdropshipping";
        supplierName: string;
        dropshipped: boolean;
        featured: boolean;
        tags: string[];
        compareAtPrice?: number | undefined;
        imageUrl?: string | undefined;
        supplierUrl?: string | undefined;
    }[];
}, {
    products: {
        name: string;
        description: string;
        sku: string;
        category: "feed" | "health" | "equipment" | "poultry" | "seeds" | "tools" | "produce";
        price: number;
        status?: "active" | "draft" | "archived" | undefined;
        cost?: number | undefined;
        compareAtPrice?: number | undefined;
        stock?: number | undefined;
        lowStockThreshold?: number | undefined;
        unit?: string | undefined;
        imageUrl?: string | undefined;
        supplierPlatform?: "farmflow" | "local" | "aliexpress" | "alibaba" | "cjdropshipping" | undefined;
        supplierName?: string | undefined;
        supplierUrl?: string | undefined;
        dropshipped?: boolean | undefined;
        featured?: boolean | undefined;
        tags?: string[] | undefined;
    }[];
}>;
export declare const previewDropshipProductSchema: z.ZodObject<{
    platform: z.ZodEnum<["aliexpress", "alibaba", "cjdropshipping"]>;
    url: z.ZodEffects<z.ZodString, string, string>;
}, "strip", z.ZodTypeAny, {
    platform: "aliexpress" | "alibaba" | "cjdropshipping";
    url: string;
}, {
    platform: "aliexpress" | "alibaba" | "cjdropshipping";
    url: string;
}>;
//# sourceMappingURL=validators.d.ts.map