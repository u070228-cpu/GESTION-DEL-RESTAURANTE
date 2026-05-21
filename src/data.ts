import { Product, Staff, Schedule, Table, Customer, Sale, Order } from './types';

export const INITIAL_PRODUCTS: Product[] = [
  // Comidas
  { id: '1', name: 'Hamburguesa Clásica con Papas', category: 'Comidas', price: 12.50, cost: 4.20, stock: 45, minStock: 10, unit: 'unidades' },
  { id: '2', name: 'Pizza Margherita Grande', category: 'Comidas', price: 14.00, cost: 3.50, stock: 30, minStock: 8, unit: 'unidades' },
  { id: '3', name: 'Fettuccine Alfredo con Pollo', category: 'Comidas', price: 15.50, cost: 5.10, stock: 25, minStock: 5, unit: 'unidades' },
  { id: '4', name: 'Tacos Al Pastor (x3)', category: 'Comidas', price: 9.00, cost: 2.80, stock: 60, minStock: 15, unit: 'unidades' },
  { id: '5', name: 'Ensalada César', category: 'Comidas', price: 10.00, cost: 2.20, stock: 35, minStock: 10, unit: 'unidades' },
  
  // Bebidas
  { id: '6', name: 'Limonada de Hierbabuena (400ml)', category: 'Bebidas', price: 3.50, cost: 0.80, stock: 80, minStock: 20, unit: 'unidades' },
  { id: '7', name: 'Cerveza Artesanal IPA', category: 'Bebidas', price: 5.00, cost: 1.80, stock: 120, minStock: 24, unit: 'unidades' },
  { id: '8', name: 'Refresco Coca-Cola', category: 'Bebidas', price: 2.50, cost: 0.70, stock: 150, minStock: 30, unit: 'unidades' },
  { id: '9', name: 'Copa de Vino Tinto', category: 'Bebidas', price: 6.50, cost: 2.10, stock: 40, minStock: 12, unit: 'unidades' },

  // Postres
  { id: '10', name: 'Volcán de Chocolate', category: 'Postres', price: 6.50, cost: 1.90, stock: 20, minStock: 5, unit: 'unidades' },
  { id: '11', name: 'Cheesecake de Frutos Rojos', category: 'Postres', price: 7.00, cost: 2.00, stock: 18, minStock: 5, unit: 'unidades' },

  // Ingredientes en Inventario (Suministros)
  { id: '12', name: 'Queso Mozzarella', category: 'Ingredientes', price: 0.00, cost: 8.50, stock: 15, minStock: 5, unit: 'kg' },
  { id: '13', name: 'Carne Molida Premium', category: 'Ingredientes', price: 0.00, cost: 12.00, stock: 22, minStock: 8, unit: 'kg' },
  { id: '14', name: 'Papas Pre-fritas', category: 'Ingredientes', price: 0.00, cost: 2.50, stock: 50, minStock: 15, unit: 'kg' },
  { id: '15', name: 'Café Grano Espresso', category: 'Ingredientes', price: 0.00, cost: 18.00, stock: 4, minStock: 5, unit: 'kg' } // Bajo stock intencional
];

export const INITIAL_STAFF: Staff[] = [
  { id: 'em-1', name: 'Chef Roberto Russo', role: 'Chef', phone: '+34 611 222 333', email: 'roberto@restaurante.com', active: true, pin: '4441' },
  { id: 'em-2', name: 'Chef Lucía Méndez', role: 'Chef', phone: '+34 611 444 555', email: 'lucia@restaurante.com', active: true, pin: '4442' },
  { id: 'em-3', name: 'Ana Martínez (Mesera)', role: 'Mesero', phone: '+34 622 111 222', email: 'ana@restaurante.com', active: true, pin: '1111' },
  { id: 'em-4', name: 'Carlos Gómez (Mesero)', role: 'Mesero', phone: '+34 622 333 444', email: 'carlos@restaurante.com', active: true, pin: '2222' },
  { id: 'em-5', name: 'Diego Torres (Mesero)', role: 'Mesero', phone: '+34 622 555 666', email: 'diego@restaurante.com', active: true, pin: '3333' },
  { id: 'em-6', name: 'Isabel Ruiz (Cajera)', role: 'Cajero', phone: '+34 633 777 888', email: 'isabel@restaurante.com', active: true, pin: '6666' },
  { id: 'em-7', name: 'Mateo Sanz (Administrador)', role: 'Administrador', phone: '+34 600 000 000', email: 'mateo@restaurante.com', active: true, pin: '0000' }
];

export const INITIAL_SCHEDULES: Schedule[] = [
  // Turno mañana lunes
  { id: 'sc-1', employeeId: 'em-1', employeeName: 'Chef Roberto Russo', dayOfWeek: 'Lunes', startTime: '08:00', endTime: '16:00' },
  { id: 'sc-2', employeeId: 'em-3', employeeName: 'Ana Martínez (Mesera)', dayOfWeek: 'Lunes', startTime: '08:00', endTime: '16:00' },
  { id: 'sc-3', employeeId: 'em-4', employeeName: 'Carlos Gómez (Mesero)', dayOfWeek: 'Lunes', startTime: '12:00', endTime: '20:00' },
  { id: 'sc-4', employeeId: 'em-6', employeeName: 'Isabel Ruiz (Cajera)', dayOfWeek: 'Lunes', startTime: '09:00', endTime: '17:00' },

  // Turno tarde/noche lunes
  { id: 'sc-5', employeeId: 'em-2', employeeName: 'Chef Lucía Méndez', dayOfWeek: 'Lunes', startTime: '16:00', endTime: '00:00' },
  { id: 'sc-6', employeeId: 'em-5', employeeName: 'Diego Torres (Mesero)', dayOfWeek: 'Lunes', startTime: '16:00', endTime: '00:00' },

  // Turno martes
  { id: 'sc-7', employeeId: 'em-1', employeeName: 'Chef Roberto Russo', dayOfWeek: 'Martes', startTime: '08:00', endTime: '16:00' },
  { id: 'sc-8', employeeId: 'em-3', employeeName: 'Ana Martínez (Mesera)', dayOfWeek: 'Martes', startTime: '08:00', endTime: '16:00' },
  { id: 'sc-9', employeeId: 'em-5', employeeName: 'Diego Torres (Mesero)', dayOfWeek: 'Martes', startTime: '16:00', endTime: '00:00' },
  { id: 'sc-10', employeeId: 'em-2', employeeName: 'Chef Lucía Méndez', dayOfWeek: 'Martes', startTime: '16:00', endTime: '00:00' },

  // Fin de semana (Viernes, Sábado)
  { id: 'sc-11', employeeId: 'em-1', employeeName: 'Chef Roberto Russo', dayOfWeek: 'Viernes', startTime: '12:00', endTime: '21:00' },
  { id: 'sc-12', employeeId: 'em-2', employeeName: 'Chef Lucía Méndez', dayOfWeek: 'Viernes', startTime: '16:00', endTime: '01:00' },
  { id: 'sc-13', employeeId: 'em-3', employeeName: 'Ana Martínez (Mesera)', dayOfWeek: 'Viernes', startTime: '12:00', endTime: '20:00' },
  { id: 'sc-14', employeeId: 'em-4', employeeName: 'Carlos Gómez (Mesero)', dayOfWeek: 'Viernes', startTime: '16:00', endTime: '00:00' },
  { id: 'sc-15', employeeId: 'em-5', employeeName: 'Diego Torres (Mesero)', dayOfWeek: 'Viernes', startTime: '18:00', endTime: '02:00' }
];

export const INITIAL_TABLES: Table[] = [
  { id: 't-1', number: 1, capacity: 2, status: 'Ocupada', currentOrderId: 'ord-101' },
  { id: 't-2', number: 2, capacity: 4, status: 'Libre' },
  { id: 't-3', number: 3, capacity: 4, status: 'Ocupada', currentOrderId: 'ord-102' },
  { id: 't-4', number: 4, capacity: 6, status: 'Reservada' },
  { id: 't-5', number: 5, capacity: 2, status: 'Libre' },
  { id: 't-6', number: 6, capacity: 8, status: 'Ocupada', currentOrderId: 'ord-103' },
  { id: 't-7', number: 7, capacity: 4, status: 'Por Limpiar' },
  { id: 't-8', number: 8, capacity: 4, status: 'Libre' }
];

export const INITIAL_CUSTOMERS: Customer[] = [
  { id: 'c-1', name: 'Juan Pérez', phone: '+34 655 444 333', email: 'juan.perez@example.com', points: 150, visits: 12 },
  { id: 'c-2', name: 'María Gómez López', phone: '+34 677 888 111', email: 'maria.gomez@example.com', points: 280, visits: 22 },
  { id: 'c-3', name: 'Alejandro Domínguez', phone: '+34 699 000 222', email: 'alejandro.dom@example.com', points: 45, visits: 3 },
  { id: 'c-4', name: 'Sofía Herrera', phone: '+34 611 000 999', email: 'sofia.herrera@example.com', points: 90, visits: 8 }
];

export const INITIAL_ORDERS: Order[] = [
  {
    id: 'ord-101',
    tableId: 't-1',
    tableNumber: 1,
    waiterId: 'em-3',
    waiterName: 'Ana Martínez (Mesera)',
    chefId: 'em-1',
    chefName: 'Chef Roberto Russo',
    items: [
      { id: 'oi-1', productId: '1', productName: 'Hamburguesa Clásica con Papas', price: 12.50, quantity: 2, status: 'Entregado' },
      { id: 'oi-2', productId: '6', productName: 'Limonada de Hierbabuena (400ml)', price: 3.50, quantity: 2, status: 'Entregado' }
    ],
    status: 'Servido',
    createdAt: '2026-05-20T17:15:00Z',
    total: 32.00,
    customerId: 'c-1',
    customerName: 'Juan Pérez'
  },
  {
    id: 'ord-102',
    tableId: 't-3',
    tableNumber: 3,
    waiterId: 'em-4',
    waiterName: 'Carlos Gómez (Mesero)',
    chefId: 'em-1',
    chefName: 'Chef Roberto Russo',
    items: [
      { id: 'oi-3', productId: '2', productName: 'Pizza Margherita Grande', price: 14.00, quantity: 1, status: 'En Cocina', notes: 'Extra Queso' },
      { id: 'oi-4', productId: '7', productName: 'Cerveza Artesanal IPA', price: 5.00, quantity: 2, status: 'Entregado' }
    ],
    status: 'Preparando',
    createdAt: '2026-05-20T17:45:00Z',
    total: 24.00
  },
  {
    id: 'ord-103',
    tableId: 't-6',
    tableNumber: 6,
    waiterId: 'em-5',
    waiterName: 'Diego Torres (Mesero)',
    chefId: 'em-2',
    chefName: 'Chef Lucía Méndez',
    items: [
      { id: 'oi-5', productId: '3', productName: 'Fettuccine Alfredo con Pollo', price: 15.50, quantity: 3, status: 'Pendiente' },
      { id: 'oi-6', productId: '9', productName: 'Copa de Vino Tinto', price: 6.50, quantity: 4, status: 'Entregado' },
      { id: 'oi-7', productId: '11', productName: 'Cheesecake de Frutos Rojos', price: 7.00, quantity: 2, status: 'Pendiente' }
    ],
    status: 'Ordenado',
    createdAt: '2026-05-20T18:02:00Z',
    total: 86.50,
    customerId: 'c-2',
    customerName: 'María Gómez López'
  }
];

export const INITIAL_SALES: Sale[] = [
  {
    id: 'sal-201',
    orderId: 'ord-095',
    tableNumber: 2,
    subtotal: 38.00,
    tip: 3.80,
    discount: 0.00,
    total: 41.80,
    paymentMethod: 'Tarjeta',
    timestamp: '2026-05-20T14:30:00Z',
    waiterName: 'Ana Martínez (Mesera)',
    customerName: 'Sofía Herrera'
  },
  {
    id: 'sal-202',
    orderId: 'ord-096',
    tableNumber: 5,
    subtotal: 18.50,
    tip: 2.00,
    discount: 2.00,
    total: 18.50,
    paymentMethod: 'Efectivo',
    timestamp: '2026-05-20T15:10:00Z',
    waiterName: 'Carlos Gómez (Mesero)',
    customerName: 'Alejandro Domínguez'
  },
  {
    id: 'sal-203',
    orderId: 'ord-097',
    tableNumber: 4,
    subtotal: 51.00,
    tip: 5.00,
    discount: 0.00,
    total: 56.00,
    paymentMethod: 'Transferencia',
    timestamp: '2026-05-20T16:05:00Z',
    waiterName: 'Diego Torres (Mesero)'
  },
  {
    id: 'sal-204',
    orderId: 'ord-098',
    tableNumber: 1,
    subtotal: 12.50,
    tip: 1.25,
    discount: 0.00,
    total: 13.75,
    paymentMethod: 'Tarjeta',
    timestamp: '2026-05-20T16:40:00Z',
    waiterName: 'Ana Martínez (Mesera)'
  }
];
