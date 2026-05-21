import React, { useState } from 'react';
import { Table, Product, Staff, Schedule, Customer, Sale, Order, TableStatus, OrderItemStatus, OrderStatus, ProductCategory, Role } from './types';
import {
  INITIAL_TABLES,
  INITIAL_PRODUCTS,
  INITIAL_STAFF,
  INITIAL_SCHEDULES,
  INITIAL_CUSTOMERS,
  INITIAL_ORDERS,
  INITIAL_SALES
} from './data';

import TablesTab from './components/TablesTab';
import OrdersTab from './components/OrdersTab';
import SalesTab from './components/SalesTab';
import InventoryTab from './components/InventoryTab';
import StaffTab from './components/StaffTab';
import CustomersTab from './components/CustomersTab';
import LoginScreen from './components/LoginScreen';

import {
  Armchair,
  ChefHat,
  Receipt,
  Package,
  Users,
  Calendar,
  UtensilsCrossed,
  Sparkles,
  ShoppingBag,
  TrendingUp,
  Clock
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

type TabType = 'mesas' | 'pedidos' | 'ventas' | 'inventario' | 'personal' | 'clientes';

export default function App() {
  const [currentTab, setCurrentTab] = useState<TabType>('mesas');
  const [currentUser, setCurrentUser] = useState<Staff | null>(null);
  
  // Get visible tabs helper based on staff role
  const getVisibleTabs = (role: Role): TabType[] => {
    switch (role) {
      case 'Administrador':
        return ['mesas', 'pedidos', 'ventas', 'inventario', 'clientes', 'personal'];
      case 'Mesero':
        return ['mesas', 'ventas'];
      case 'Cajero':
        return ['ventas', 'clientes'];
      case 'Chef':
        return ['pedidos', 'mesas'];
      default:
        return ['mesas'];
    }
  };

  // High-fidelity local states
  const [tables, setTables] = useState<Table[]>(INITIAL_TABLES);
  const [products, setProducts] = useState<Product[]>(INITIAL_PRODUCTS);
  const [staff, setStaff] = useState<Staff[]>(INITIAL_STAFF);
  const [schedules, setSchedules] = useState<Schedule[]>(INITIAL_SCHEDULES);
  const [customers, setCustomers] = useState<Customer[]>(INITIAL_CUSTOMERS);
  const [orders, setOrders] = useState<Order[]>(INITIAL_ORDERS);
  const [sales, setSales] = useState<Sale[]>(INITIAL_SALES);

  // Buffer state to pass selected orders dynamically when jumping to Billing Desk
  const [activeBillingOrder, setActiveBillingOrder] = useState<Order | null>(null);

  // --- ACTIONS ---

  // 1. Table status updaters
  const handleUpdateTableStatus = (tableId: string, status: TableStatus) => {
    setTables((prev) =>
      prev.map((t) => (t.id === tableId ? { ...t, status, currentOrderId: status === 'Libre' ? undefined : t.currentOrderId } : t))
    );
  };

  // 2. Open brand new Order / Comanda
  const handleOpenOrder = (newOrder: Order) => {
    setOrders((prev) => [newOrder, ...prev]);
    // update table status to Ocupada
    if (newOrder.tableId) {
      setTables((prev) =>
        prev.map((t) =>
          t.id === newOrder.tableId
            ? { ...t, status: 'Ocupada', currentOrderId: newOrder.id }
            : t
        )
      );
    }
  };

  // 3. Update existing active Order / Comanda
  const handleUpdateOrder = (updatedOrder: Order) => {
    setOrders((prev) => prev.map((o) => (o.id === updatedOrder.id ? updatedOrder : o)));
  };

  const handleUpdateOrderStatus = (orderId: string, status: OrderStatus) => {
    setOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, status } : o))
    );
  };

  const handleUpdateOrderItemStatus = (orderId: string, itemId: string, status: OrderItemStatus) => {
    setOrders((prev) =>
      prev.map((order) => {
        if (order.id !== orderId) return order;
        
        const updatedItems = order.items.map((item) => {
          if (item.id !== itemId) return item;
          return { ...item, status };
        });

        return { ...order, items: updatedItems };
      })
    );
  };

  const handleAssignChefToOrder = (orderId: string, chefId: string, chefName: string) => {
    setOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, chefId, chefName } : o))
    );
  };

  // 4. Register Checkout Sale (Cobro)
  const handleRegisterSale = (sale: Sale, customerId?: string, pointsAdded?: number) => {
    // 1. Add payment transaction invoice
    setSales((prev) => [sale, ...prev]);

    // 2. Mark corresponding order as closed/paid
    setOrders((prev) =>
      prev.map((o) => (o.id === sale.orderId ? { ...o, status: 'Pagado' } : o))
    );

    // 3. Free table, set it status of 'Por Limpiar' (Dirty - awaiting cleanup)
    setTables((prev) =>
      prev.map((t) =>
        t.currentOrderId === sale.orderId
          ? { ...t, status: 'Por Limpiar', currentOrderId: undefined }
          : t
      )
    );

    // 4. Update consumer points and visits count
    if (customerId) {
      setCustomers((prev) =>
        prev.map((c) =>
          c.id === customerId
            ? { ...c, points: c.points + (pointsAdded || 0), visits: c.visits + 1 }
            : c
        )
      );
    }

    // 5. Subtract quantities from Inventory supply stock
    const targetOrder = orders.find((o) => o.id === sale.orderId);
    if (targetOrder) {
      setProducts((pList) => {
        return pList.map((prod) => {
          const itemOrdered = targetOrder.items.find((item) => item.productId === prod.id);
          if (itemOrdered) {
            return { ...prod, stock: Math.max(0, prod.stock - itemOrdered.quantity) };
          }
          return prod;
        });
      });
    }
  };

  // 5. Inventory Stock actions
  const handleAddStock = (productId: string, amount: number) => {
    setProducts((prev) =>
      prev.map((p) => (p.id === productId ? { ...p, stock: p.stock + amount } : p))
    );
  };

  const handleUpdatePricing = (productId: string, price: number, cost: number) => {
    setProducts((prev) =>
      prev.map((p) => (p.id === productId ? { ...p, price, cost } : p))
    );
  };

  const handleCreateProduct = (newProduct: Product) => {
    setProducts((prev) => [...prev, newProduct]);
  };

  // 6. HR & Staff Actions
  const handleChangeStaffStatus = (staffId: string, active: boolean) => {
    setStaff((prev) =>
      prev.map((s) => (s.id === staffId ? { ...s, active } : s))
    );
  };

  const handleAddEmployee = (employee: Staff) => {
    setStaff((prev) => [...prev, employee]);
  };

  const handleAddSchedule = (schedule: Schedule) => {
    setSchedules((prev) => [...prev, schedule]);
  };

  const handleDeleteSchedule = (scheduleId: string) => {
    setSchedules((prev) => prev.filter((s) => s.id !== scheduleId));
  };

  // 7. Customers loyalty actions
  const handleAddCustomer = (customer: Customer) => {
    setCustomers((prev) => [...prev, customer]);
  };

  const handleUpdateCustomerPoints = (customerId: string, newPoints: number) => {
    setCustomers((prev) =>
      prev.map((c) => (c.id === customerId ? { ...c, points: newPoints } : c))
    );
  };

  // Multi-tab router callback
  const handleSelectTab = (tab: string, arg?: any) => {
    setCurrentTab(tab as TabType);
    if (tab === 'ventas' && arg?.activeBillingOrder) {
      setActiveBillingOrder(arg.activeBillingOrder);
    }
  };

  // Quick stats calculations
  const totalIncomingToday = sales.reduce((sum, s) => sum + s.total, 0);
  const occupiedCount = tables.filter((t) => t.status === 'Ocupada').length;
  const activeQueuedOrders = orders.filter((o) => o.status !== 'Pagado' && o.status !== 'Cancelado').length;

  if (!currentUser) {
    return (
      <LoginScreen
        staff={staff}
        onLogin={(user) => {
          setCurrentUser(user);
          const allowed = getVisibleTabs(user.role);
          if (!allowed.includes(currentTab)) {
            setCurrentTab(allowed[0]);
          }
        }}
      />
    );
  }

  return (
    <div id="gastrogestion-main-root" className="min-h-screen bg-[#F3F4F6] flex flex-col text-slate-800 font-sans antialiased">
      {/* 1. TOP STATS BAR BANNER (Clean Minimalism Theme) */}
      <header className="bg-slate-900 text-slate-300 py-4 px-6 sm:px-8 border-b border-slate-850 flex flex-col sm:flex-row justify-between items-center gap-4 shadow-sm w-full">
        <div className="flex flex-col sm:flex-row sm:items-center gap-4 w-full sm:w-auto">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-emerald-500 rounded flex items-center justify-center text-slate-950 font-bold text-xs font-display">
              GG
            </div>
            <div>
              <h1 className="text-white font-bold text-base tracking-tight flex items-center gap-2 font-display">
                GASTROGESTIÓN OS
                <span className="text-[9px] bg-emerald-500/15 text-emerald-400 font-bold px-2 py-0.5 rounded border border-emerald-500/20 uppercase tracking-wider animate-pulse">
                  {currentUser.role}
                </span>
              </h1>
              <p className="text-[10px] text-slate-500 uppercase tracking-widest font-semibold font-mono">ERP Dashboard v2.4</p>
            </div>
          </div>

          <div className="flex items-center gap-3 border-t sm:border-t-0 sm:border-l border-slate-800 pt-3 sm:pt-0 sm:pl-4">
            <div className="h-7 w-7 rounded-md bg-slate-800 border border-slate-700 flex items-center justify-center text-[10px] font-extrabold text-emerald-400 uppercase font-display">
              {currentUser.name.split(' ').map((n) => n[0]).slice(0, 2).join('')}
            </div>
            <div className="text-left font-sans">
              <span className="text-[9px] text-slate-500 block uppercase font-mono font-bold leading-none">Sesión Activa</span>
              <span className="text-white text-xs font-bold font-display block mt-0.5 leading-none">{currentUser.name}</span>
            </div>
            <button
              onClick={() => {
                setCurrentUser(null);
                setCurrentTab('mesas');
              }}
              className="ml-2 px-2.5 py-1 bg-rose-500/10 border border-rose-500/20 hover:bg-rose-500 hover:text-white hover:border-transparent text-rose-400 font-extrabold text-[9px] uppercase tracking-wider rounded transition-all cursor-pointer"
            >
              Salir
            </button>
          </div>
        </div>

        {/* Rapid Stats counters */}
        <div className="flex flex-wrap items-center justify-center gap-4 sm:gap-6 text-xs font-medium self-end sm:self-auto">
          <div className="flex items-center gap-2 border-r border-slate-800 pr-5">
            <TrendingUp className="w-3.5 h-3.5 text-emerald-400" />
            <div>
              <span className="text-slate-500 block text-[9.5px] uppercase font-bold tracking-wider font-mono">Total de Ventas</span>
              <span className="font-mono text-white font-semibold">${totalIncomingToday.toFixed(2)}</span>
            </div>
          </div>

          <div className="flex items-center gap-2 border-r border-slate-800 pr-5">
            <Armchair className="w-3.5 h-3.5 text-rose-450" />
            <div>
              <span className="text-slate-500 block text-[9.5px] uppercase font-bold tracking-wider font-mono">Mesas Ocupadas</span>
              <span className="text-slate-200 font-semibold">{occupiedCount} / {tables.length}</span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <ChefHat className="w-3.5 h-3.5 text-amber-400" />
            <div>
              <span className="text-slate-500 block text-[9.5px] uppercase font-bold tracking-wider font-mono">Pedidos Activos</span>
              <span className="text-slate-200 font-semibold">{activeQueuedOrders} Cola</span>
            </div>
          </div>
        </div>
      </header>

      {/* 2. TABBED CONTROLS BAR */}
      <div className="bg-white border-b border-slate-200 sticky top-0 z-40 shadow-xs overflow-x-auto">
        <div className="max-w-7xl mx-auto px-4 py-2.5 flex gap-1 sm:gap-2">
          {([
            { id: 'mesas', label: 'Croquis de Mesas', icon: Armchair },
            { id: 'pedidos', label: 'Monitor de Cocina', icon: ChefHat },
            { id: 'ventas', label: 'Caja & Cobros', icon: Receipt },
            { id: 'inventario', label: 'Inventario de Suministros', icon: Package },
            { id: 'clientes', label: 'Fidelización de Clientes', icon: Users },
            { id: 'personal', label: 'Personal & Turnos', icon: Calendar }
          ] as const).filter((tab) => getVisibleTabs(currentUser.role).includes(tab.id)).map((tab) => {
            const Icon = tab.icon;
            const isTabActive = currentTab === tab.id;

            return (
              <button
                key={tab.id}
                id={`tab-nav-${tab.id}`}
                onClick={() => {
                  setCurrentTab(tab.id);
                  if (tab.id !== 'ventas') {
                    setActiveBillingOrder(null);
                  }
                }}
                className={`py-2 px-3.5 rounded-lg font-semibold text-xs flex items-center gap-2 whitespace-nowrap tracking-wide transition-all ${
                  isTabActive
                    ? 'bg-slate-900 text-white shadow-sm font-display'
                    : 'text-slate-500 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <Icon className={`w-3.5 h-3.5 ${isTabActive ? 'text-emerald-400' : 'text-slate-400'}`} />
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* 3. CORE SUBTAB PRESENTATION WALLPAER */}
      <main className="flex-grow max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentTab}
            id={`active-tab-${currentTab}`}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.2 }}
          >
            {currentTab === 'mesas' && (
              <TablesTab
                tables={tables}
                products={products}
                staff={staff}
                customers={customers}
                orders={orders}
                onUpdateTableStatus={handleUpdateTableStatus}
                onOpenOrder={handleOpenOrder}
                onUpdateOrder={handleUpdateOrder}
                onSelectTab={handleSelectTab}
                currentUser={currentUser}
              />
            )}

            {currentTab === 'pedidos' && (
              <OrdersTab
                orders={orders}
                staff={staff}
                onUpdateOrderStatus={handleUpdateOrderStatus}
                onUpdateOrderItemStatus={handleUpdateOrderItemStatus}
                onAssignChefToOrder={handleAssignChefToOrder}
                currentUser={currentUser}
              />
            )}

            {currentTab === 'ventas' && (
              <SalesTab
                sales={sales}
                orders={orders}
                customers={customers}
                onRegisterSale={handleRegisterSale}
                activeBillingOrder={activeBillingOrder}
                onClearActiveBillingOrder={() => setActiveBillingOrder(null)}
              />
            )}

            {currentTab === 'inventario' && (
              <InventoryTab
                products={products}
                onAddStock={handleAddStock}
                onUpdatePricing={handleUpdatePricing}
                onCreateProduct={handleCreateProduct}
              />
            )}

            {currentTab === 'clientes' && (
              <CustomersTab
                customers={customers}
                onAddCustomer={handleAddCustomer}
                onUpdateCustomerPoints={handleUpdateCustomerPoints}
              />
            )}

            {currentTab === 'personal' && (
              <StaffTab
                staff={staff}
                schedules={schedules}
                onChangeStaffStatus={handleChangeStaffStatus}
                onAddEmployee={handleAddEmployee}
                onAddSchedule={handleAddSchedule}
                onDeleteSchedule={handleDeleteSchedule}
              />
            )}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* 4. DESIGNER COMPLIATION FOOTER */}
      <footer className="bg-white border-t border-slate-200 py-4 text-center text-[11px] text-slate-400 font-medium">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row justify-between items-center gap-2">
          <p>© 2026 GastroGestión ERP. Todos los derechos reservados.</p>
          <p className="flex items-center gap-1.5 text-slate-500">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 inline-block animate-pulse"></span>
            Sistema en Línea y Autónomo • Clean Minimalism Style
          </p>
        </div>
      </footer>
    </div>
  );
}
