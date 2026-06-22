import { 
  collection, 
  getDocs, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  doc, 
  query, 
  where, 
  orderBy, 
  limit,
  setDoc,
  serverTimestamp
} from "firebase/firestore";
import { db } from "./firebase";
import { Product, CustomRequest, Order, Subscriber, Review } from "./types";
import { SAMPLE_PRODUCTS } from "./seedData";

// Helper to determine if we are in local state fallback mode (e.g., if firestore fails)
let isFirebaseActive = true;

// Helper to load fallback local state
function getLocalStorage<T>(key: string, defaultValue: T): T {
  try {
    const val = localStorage.getItem(key);
    return val ? JSON.parse(val) : defaultValue;
  } catch (e) {
    return defaultValue;
  }
}

function setLocalStorage<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (e) {
    // ignore
  }
}

export const dbService = {
  // SEED products if empty
  async seedDatabase(): Promise<void> {
    try {
      const q = query(collection(db, "products"), limit(1));
      const querySnapshot = await getDocs(q);
      
      if (querySnapshot.empty) {
        console.log("Seeding products to Firestore...");
        for (const prod of SAMPLE_PRODUCTS) {
          const cleanProd = {
            ...prod,
            createdAt: new Date().toISOString()
          };
          await addDoc(collection(db, "products"), cleanProd);
        }
        console.log("Seeding complete!");
      }
    } catch (error) {
      console.warn("Firestore seeding failed/bypassed. Using localStorage/in-memory fallback.", error);
      isFirebaseActive = false;
      
      // Initialize localStorage with sample data if empty
      const localProds = getLocalStorage<Product[]>("handicraft_products", []);
      if (localProds.length === 0) {
        // Add IDs to seed products for local fallback
        const seededWithIds = SAMPLE_PRODUCTS.map((p, idx) => ({
          ...p,
          id: `local_prod_${idx + 1}`,
          createdAt: new Date().toISOString()
        }));
        setLocalStorage("handicraft_products", seededWithIds);
      }
    }
  },

  // 1. PRODUCTS
  async getProducts(): Promise<Product[]> {
    try {
      if (!isFirebaseActive) throw new Error("Firebase inactive");
      
      const querySnapshot = await getDocs(collection(db, "products"));
      const products: Product[] = [];
      querySnapshot.forEach((docSnap) => {
        const data = docSnap.data();
        products.push({
          id: docSnap.id,
          name: data.name,
          description: data.description,
          price: Number(data.price),
          discount: Number(data.discount || 0),
          category: data.category,
          images: data.images || [],
          stock: Number(data.stock || 0),
          isBestSeller: !!data.isBestSeller,
          createdAt: data.createdAt
        });
      });
      return products;
    } catch (e) {
      console.warn("Using local fallback for getProducts", e);
      return getLocalStorage<Product[]>("handicraft_products", []);
    }
  },

  async addProduct(product: Omit<Product, "id">): Promise<Product> {
    try {
      const payload = {
        ...product,
        createdAt: new Date().toISOString()
      };
      const docRef = await addDoc(collection(db, "products"), payload);
      return { id: docRef.id, ...payload };
    } catch (e) {
      console.warn("Using local fallback for addProduct", e);
      const localProds = getLocalStorage<Product[]>("handicraft_products", []);
      const newProduct: Product = {
        id: `local_prod_${Date.now()}`,
        ...product,
        createdAt: new Date().toISOString()
      };
      setLocalStorage("handicraft_products", [...localProds, newProduct]);
      return newProduct;
    }
  },

  async updateProduct(id: string, product: Partial<Product>): Promise<void> {
    try {
      if (id.startsWith("local_prod_")) throw new Error("Local item");
      const ref = doc(db, "products", id);
      await updateDoc(ref, product as any);
    } catch (e) {
      console.warn("Using local fallback for updateProduct", e);
      const localProds = getLocalStorage<Product[]>("handicraft_products", []);
      const updated = localProds.map((p) => (p.id === id ? { ...p, ...product } : p));
      setLocalStorage("handicraft_products", updated);
    }
  },

  async deleteProduct(id: string): Promise<void> {
    try {
      if (id.startsWith("local_prod_")) throw new Error("Local item");
      const ref = doc(db, "products", id);
      await deleteDoc(ref);
    } catch (e) {
      console.warn("Using local fallback for deleteProduct", e);
      const localProds = getLocalStorage<Product[]>("handicraft_products", []);
      const filtered = localProds.filter((p) => p.id !== id);
      setLocalStorage("handicraft_products", filtered);
    }
  },

  // 2. CUSTOM DESIGN REQUESTS
  async addCustomRequest(reqData: Omit<CustomRequest, "id">): Promise<CustomRequest> {
    try {
      const payload = {
        ...reqData,
        createdAt: new Date().toISOString()
      };
      const docRef = await addDoc(collection(db, "customRequests"), payload);
      return { id: docRef.id, ...payload };
    } catch (e) {
      console.warn("Using local fallback for addCustomRequest", e);
      const localReqs = getLocalStorage<CustomRequest[]>("handicraft_custom_requests", []);
      const newReq: CustomRequest = {
        id: `local_req_${Date.now()}`,
        ...reqData,
        createdAt: new Date().toISOString()
      };
      setLocalStorage("handicraft_custom_requests", [...localReqs, newReq]);
      return newReq;
    }
  },

  async getCustomRequests(): Promise<CustomRequest[]> {
    try {
      if (!isFirebaseActive) throw new Error("Firebase inactive");
      const querySnapshot = await getDocs(collection(db, "customRequests"));
      const requests: CustomRequest[] = [];
      querySnapshot.forEach((docSnap) => {
        const data = docSnap.data();
        requests.push({ id: docSnap.id, ...data } as CustomRequest);
      });
      return requests;
    } catch (e) {
      console.warn("Using local fallback for getCustomRequests", e);
      return getLocalStorage<CustomRequest[]>("handicraft_custom_requests", []);
    }
  },

  async updateCustomRequest(id: string, data: Partial<CustomRequest>): Promise<void> {
    try {
      if (id.startsWith("local_req_")) throw new Error("Local item");
      const ref = doc(db, "customRequests", id);
      await updateDoc(ref, data as any);
    } catch (e) {
      console.warn("Using local fallback for updateCustomRequest", e);
      const localReqs = getLocalStorage<CustomRequest[]>("handicraft_custom_requests", []);
      const updated = localReqs.map((r) => (r.id === id ? { ...r, ...data } : r));
      setLocalStorage("handicraft_custom_requests", updated);
    }
  },

  // 3. ORDERS
  async addOrder(orderData: Omit<Order, "id">): Promise<Order> {
    try {
      const payload = {
        ...orderData,
        createdAt: new Date().toISOString()
      };
      const docRef = await addDoc(collection(db, "orders"), payload);
      return { id: docRef.id, ...payload };
    } catch (e) {
      console.warn("Using local fallback for addOrder", e);
      const localOrders = getLocalStorage<Order[]>("handicraft_orders", []);
      const newOrder: Order = {
        id: `local_ord_${Date.now()}`,
        ...orderData,
        createdAt: new Date().toISOString()
      };
      setLocalStorage("handicraft_orders", [...localOrders, newOrder]);
      return newOrder;
    }
  },

  async getOrders(): Promise<Order[]> {
    try {
      if (!isFirebaseActive) throw new Error("Firebase inactive");
      const querySnapshot = await getDocs(collection(db, "orders"));
      const orders: Order[] = [];
      querySnapshot.forEach((docSnap) => {
        const data = docSnap.data();
        orders.push({ id: docSnap.id, ...data } as Order);
      });
      return orders;
    } catch (e) {
      console.warn("Using local fallback for getOrders", e);
      return getLocalStorage<Order[]>("handicraft_orders", []);
    }
  },

  async updateOrderStatus(id: string, status: Order["status"]): Promise<void> {
    try {
      if (id.startsWith("local_ord_")) throw new Error("Local item");
      const ref = doc(db, "orders", id);
      await updateDoc(ref, { status });
    } catch (e) {
      console.warn("Using local fallback for updateOrderStatus", e);
      const localOrders = getLocalStorage<Order[]>("handicraft_orders", []);
      const updated = localOrders.map((o) => (o.id === id ? { ...o, status } : o));
      setLocalStorage("handicraft_orders", updated);
    }
  },

  // 4. SUBSCRIBERS
  async addSubscriber(email: string): Promise<Subscriber> {
    try {
      const payload = {
        email,
        createdAt: new Date().toISOString()
      };
      const docRef = await addDoc(collection(db, "subscribers"), payload);
      return { id: docRef.id, ...payload };
    } catch (e) {
      console.warn("Using local fallback for addSubscriber", e);
      const subs = getLocalStorage<Subscriber[]>("handicraft_subscribers", []);
      if (!subs.some((s) => s.email.toLowerCase() === email.toLowerCase())) {
        const newSub = {
          id: `local_sub_${Date.now()}`,
          email,
          createdAt: new Date().toISOString()
        };
        setLocalStorage("handicraft_subscribers", [...subs, newSub]);
        return newSub;
      }
      return { id: "existing", email, createdAt: new Date().toISOString() };
    }
  },

  async getSubscribers(): Promise<Subscriber[]> {
    try {
      if (!isFirebaseActive) throw new Error("Firebase inactive");
      const querySnapshot = await getDocs(collection(db, "subscribers"));
      const subs: Subscriber[] = [];
      querySnapshot.forEach((docSnap) => {
        const data = docSnap.data();
        subs.push({ id: docSnap.id, ...data } as Subscriber);
      });
      return subs;
    } catch (e) {
      console.warn("Using local fallback for getSubscribers", e);
      return getLocalStorage<Subscriber[]>("handicraft_subscribers", []);
    }
  },

  // 5. REVIEWS
  async addReview(reviewData: Omit<Review, "id">): Promise<Review> {
    try {
      const payload = {
        ...reviewData,
        createdAt: new Date().toISOString()
      };
      const docRef = await addDoc(collection(db, "reviews"), payload);
      return { id: docRef.id, ...payload };
    } catch (e) {
      console.warn("Using local fallback for addReview", e);
      const reviews = getLocalStorage<Review[]>("handicraft_reviews", []);
      const newReview = {
        id: `local_rev_${Date.now()}`,
        ...reviewData,
        createdAt: new Date().toISOString()
      };
      setLocalStorage("handicraft_reviews", [...reviews, newReview]);
      return newReview;
    }
  },

  async getReviews(productId: string): Promise<Review[]> {
    try {
      if (!isFirebaseActive) throw new Error("Firebase inactive");
      const q = query(collection(db, "reviews"), where("productId", "==", productId));
      const querySnapshot = await getDocs(q);
      const reviews: Review[] = [];
      querySnapshot.forEach((docSnap) => {
        const data = docSnap.data();
        reviews.push({ id: docSnap.id, ...data } as Review);
      });
      return reviews;
    } catch (e) {
      console.warn("Using local fallback for getReviews", e);
      const reviews = getLocalStorage<Review[]>("handicraft_reviews", []);
      return reviews.filter((r) => r.productId === productId);
    }
  }
};
