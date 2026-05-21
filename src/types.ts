export type Role = 'Chef' | 'Mesero' | 'Cajero' | 'Administrador';

export interface Staff {
  id: string;
  name: string;
  role: Role;
  phone: string;
  email: string;
  active: boolean;
  pin?: string;
}

export interface Schedule {
  id: string;
  employeeId: string;
  employeeName: string;
  dayOfWeek: 'Lunes' | 'Martes' | 'Miércoles' | 'Jueves' | 'Viernes' | 'Sábado' | 'Domingo';
  startTime: string; // e.g. "08:00"
  endTime: string;   // e.g. "16:00"
}

export type TableStatus = 'Libre' | 'Ocupada' | 'Reservada' | 'Por Limpiar';

export interface Table {
  id: string;
  number: number;
  capacity: number;
  status: TableStatus;
  currentOrderId?: string;
}

export type ProductCategory = 'Comidas' | 'Bebidas' | 'Postres' | 'Ingredientes';

export interface Product {
  id: string;
  name: string;
  category: ProductCategory;
  price: number;
  cost: number;
  stock: number;
  minStock: number;
  unit: string; // e.g. "unidades", "kg", "litros"
}

export type OrderItemStatus = 'Pendiente' | 'En Cocina' | 'Listo' | 'Entregado';

export interface OrderItem {
  id: string;
  productId: string;
  productName: string;
  price: number;
  quantity: number;
  notes?: string;
  status: OrderItemStatus;
}

export type OrderStatus = 'Ordenado' | 'Preparando' | 'Listo para Servir' | 'Servido' | 'Pagado' | 'Cancelado';

export interface Order {
  id: string;
  tableId?: string;
  tableNumber?: number;
  waiterId: string;
  waiterName: string;
  chefId?: string;
  chefName?: string;
  items: OrderItem[];
  status: OrderStatus;
  createdAt: string;
  total: number;
  customerId?: string;
  customerName?: string;
  notes?: string;
}

export interface Customer {
  id: string;
  name: string;
  phone: string;
  email: string;
  points: number;
  visits: number;
}

export type PaymentMethod = 'Efectivo' | 'Tarjeta' | 'Transferencia' | 'Pago Móvil';

export interface Sale {
  id: string;
  orderId: string;
  tableNumber?: number;
  subtotal: number;
  tip: number;
  discount: number;
  total: number;
  paymentMethod: PaymentMethod;
  timestamp: string;
  waiterName: string;
  customerName?: string;
}
