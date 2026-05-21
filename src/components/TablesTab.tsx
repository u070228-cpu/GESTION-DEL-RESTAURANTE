import React, { useState } from 'react';
import { Table, Product, Staff, Customer, Order, OrderItem, TableStatus } from '../types';
import { Plus, Minus, Search, Trash2, Users, Receipt, Clock, User, Armchair, CheckCircle2, AlertTriangle, Sparkles, ChefHat, Flame, Check } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface TablesTabProps {
  tables: Table[];
  products: Product[];
  staff: Staff[];
  customers: Customer[];
  orders: Order[];
  onUpdateTableStatus: (tableId: string, status: TableStatus) => void;
  onOpenOrder: (order: Order) => void;
  onUpdateOrder: (order: Order) => void;
  onSelectTab: (tab: string, arg?: any) => void;
  currentUser?: Staff | null;
}

export default function TablesTab({
  tables,
  products,
  staff,
  customers,
  orders,
  onUpdateTableStatus,
  onOpenOrder,
  onUpdateOrder,
  onSelectTab,
  currentUser
}: TablesTabProps) {
  const [selectedTable, setSelectedTable] = useState<Table | null>(null);
  const [isOpeningOrder, setIsOpeningOrder] = useState(false);
  const [selectedWaiterId, setSelectedWaiterId] = useState('');
  const [selectedCustomerId, setSelectedCustomerId] = useState('');
  const [orderNotes, setOrderNotes] = useState('');

  // Kitchen simulation wizard states
  const [kitchenWizardOrder, setKitchenWizardOrder] = useState<Order | null>(null);
  const [wizardStep, setWizardStep] = useState<'select-chef' | 'cooking' | 'done'>('select-chef');
  const [selectedChefForWizard, setSelectedChefForWizard] = useState<Staff | null>(null);
  const [cookingProgress, setCookingProgress] = useState(0);

  // Automatic slow simulator cooking timer
  React.useEffect(() => {
    if (!kitchenWizardOrder || wizardStep !== 'cooking') return;

    if (cookingProgress >= 100) {
      setWizardStep('done');
      return;
    }

    const timer = setTimeout(() => {
      setCookingProgress((prev) => Math.min(prev + 5, 100));
    }, 150);

    return () => clearTimeout(timer);
  }, [kitchenWizardOrder, wizardStep, cookingProgress]);
  
  // Menu selection logic
  const [menuSearch, setMenuSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<'Comidas' | 'Bebidas' | 'Postres' | 'All'>('All');
  const [currentCart, setCurrentCart] = useState<{ product: Product; quantity: number; notes: string }[]>([]);

  // Filter products for the menu inside order dialog (only salable products with price > 0)
  const menuItems = products.filter(
    (p) => 
      p.price > 0 &&
      (selectedCategory === 'All' || p.category === selectedCategory) &&
      p.name.toLowerCase().includes(menuSearch.toLowerCase())
  );

  const activeOrder = selectedTable && selectedTable.currentOrderId 
    ? orders.find((o) => o.id === selectedTable.currentOrderId) 
    : null;

  const handleSelectTable = (table: Table) => {
    setSelectedTable(table);
    // Reset wizard
    setIsOpeningOrder(false);
    setCurrentCart([]);
    setSelectedWaiterId(currentUser?.role === 'Mesero' ? currentUser.id : (staff.find(s => s.role === 'Mesero' && s.active)?.id || ''));
    setSelectedCustomerId('');
    setOrderNotes('');
  };

  const handleAddToCart = (product: Product) => {
    const existingIndex = currentCart.findIndex((item) => item.product.id === product.id);
    if (existingIndex > -1) {
      const updated = [...currentCart];
      updated[existingIndex].quantity += 1;
      setCurrentCart(updated);
    } else {
      setCurrentCart([...currentCart, { product, quantity: 1, notes: '' }]);
    }
  };

  const handleRemoveFromCart = (productId: string) => {
    const existing = currentCart.find((item) => item.product.id === productId);
    if (!existing) return;
    if (existing.quantity > 1) {
      setCurrentCart(
        currentCart.map((item) =>
          item.product.id === productId ? { ...item, quantity: item.quantity - 1 } : item
        )
      );
    } else {
      setCurrentCart(currentCart.filter((item) => item.product.id !== productId));
    }
  };

  const handleUpdateCartItemNotes = (productId: string, notes: string) => {
    setCurrentCart(
      currentCart.map((item) =>
        item.product.id === productId ? { ...item, notes } : item
      )
    );
  };

  const handleCreateOrder = () => {
    if (!selectedTable) return;
    if (!selectedWaiterId) {
      alert('Por favor selecciona un mesero para atender esta mesa.');
      return;
    }
    if (currentCart.length === 0) {
      alert('Agrega al menos un artículo al pedido para abrir la mesa.');
      return;
    }

    const waiter = staff.find((s) => s.id === selectedWaiterId);
    const customer = customers.find((c) => c.id === selectedCustomerId);

    const orderId = `ord-${Date.now().toString().slice(-4)}`;
    const newItems: OrderItem[] = currentCart.map((c, idx) => ({
      id: `oi-${idx}-${Date.now().toString().slice(-3)}`,
      productId: c.product.id,
      productName: c.product.name,
      price: c.product.price,
      quantity: c.quantity,
      notes: c.notes || undefined,
      status: 'Pendiente'
    }));

    const total = newItems.reduce((acc, curr) => acc + curr.price * curr.quantity, 0);

    const newOrder: Order = {
      id: orderId,
      tableId: selectedTable.id,
      tableNumber: selectedTable.number,
      waiterId: selectedWaiterId,
      waiterName: waiter ? waiter.name : 'Mesero General',
      items: newItems,
      status: 'Ordenado',
      createdAt: new Date().toISOString(),
      total,
      customerId: selectedCustomerId || undefined,
      customerName: customer ? customer.name : undefined,
      notes: orderNotes || undefined
    };

    onOpenOrder(newOrder);
    
    // Set view back to table screen with details refreshed
    setSelectedTable({
      ...selectedTable,
      status: 'Ocupada',
      currentOrderId: orderId
    });
    setIsOpeningOrder(false);
    setCurrentCart([]);
  };

  const handleAddItemsToActiveOrder = () => {
    if (!activeOrder || currentCart.length === 0) return;

    const newItems: OrderItem[] = currentCart.map((c, idx) => ({
      id: `oi-add-${idx}-${Date.now().toString().slice(-3)}`,
      productId: c.product.id,
      productName: c.product.name,
      price: c.product.price,
      quantity: c.quantity,
      notes: c.notes || undefined,
      status: 'Pendiente'
    }));

    const updatedItems = [...activeOrder.items, ...newItems];
    const total = updatedItems.reduce((acc, curr) => acc + curr.price * curr.quantity, 0);

    const updatedOrder: Order = {
      ...activeOrder,
      items: updatedItems,
      total,
      // If order was served, we set it back to ordered/preparando so kitchen gets notified
      status: activeOrder.status === 'Servido' ? 'Ordenado' : activeOrder.status
    };

    onUpdateOrder(updatedOrder);
    setCurrentCart([]);
    setIsOpeningOrder(false);
  };
  const getStatusColor = (status: TableStatus) => {
    switch (status) {
      case 'Libre':
        return 'bg-white border border-slate-200 text-slate-800 hover:ring-2 ring-emerald-500/20 hover:border-slate-350 shadow-xs';
      case 'Ocupada':
        return 'bg-white border-2 border-rose-500 text-slate-800 shadow-sm hover:ring-2 ring-rose-500/10';
      case 'Reservada':
        return 'bg-white border-2 border-amber-500 text-slate-800 shadow-sm hover:ring-2 ring-amber-500/10';
      case 'Por Limpiar':
        return 'bg-white border border-dashed border-slate-300 text-slate-500 grayscale opacity-80';
    }
  };

  const getBadgeStyle = (status: TableStatus) => {
    switch (status) {
      case 'Libre':
        return 'bg-emerald-100 text-emerald-800 text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded';
      case 'Ocupada':
        return 'bg-rose-100 text-rose-800 text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded';
      case 'Reservada':
        return 'bg-amber-100 text-amber-800 text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded';
      case 'Por Limpiar':
        return 'bg-slate-100 text-slate-700 text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded';
    }
  };

  return (
    <div id="tables-tab-container" className="grid grid-cols-1 lg:grid-cols-12 gap-8">
      {/* 1. MESA SELECTION GRID */}
      <div id="tables-left-panel" className="lg:col-span-7 space-y-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center bg-white p-5 rounded-xl border border-slate-200 shadow-sm gap-3">
          <div>
            <h2 className="text-lg font-bold text-slate-950 font-display">Croquis de Salón</h2>
            <p className="text-xs text-slate-500">Selecciona una mesa para gestionar comandas o su disponibilidad</p>
          </div>
          <div className="flex flex-wrap gap-2 text-[11px] font-medium text-slate-600">
            <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-emerald-500"></span>Libres</span>
            <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-rose-500"></span>Ocupadas</span>
            <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-amber-500"></span>Reservadas</span>
            <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-slate-400"></span>Sucias</span>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
          {tables.map((table) => {
            const isSelected = selectedTable?.id === table.id;
            const tableOrder = orders.find((o) => o.id === table.currentOrderId);
            const totalItems = tableOrder?.items.reduce((sum, item) => sum + item.quantity, 0) || 0;

            return (
              <motion.button
                key={table.id}
                id={`table-button-${table.id}`}
                whileHover={{ scale: 1.01 }}
                whileTap={{ scale: 0.99 }}
                onClick={() => handleSelectTable(table)}
                className={`p-5 rounded-xl border text-left transition-all duration-200 flex flex-col justify-between h-40 ${getStatusColor(
                  table.status
                )} ${isSelected ? 'ring-2 ring-slate-900 ring-offset-2 scale-[1.01]' : ''}`}
              >
                <div className="flex justify-between items-start w-full">
                  <span className="font-display font-bold text-lg text-slate-900">T-{table.number.toString().padStart(2, '0')}</span>
                  <span className={getBadgeStyle(table.status)}>
                    {table.status === 'Por Limpiar' ? 'Sucia' : table.status}
                  </span>
                </div>

                <div className="my-2 flex-1 flex flex-col justify-center">
                  <span className="text-xs text-slate-500 font-medium tracking-tight">
                    Capacidad: {table.capacity} pax
                  </span>
                  {table.status === 'Ocupada' && tableOrder && (
                    <span className="text-xs font-semibold text-slate-700 block mt-1 truncate">
                      Mesero: {tableOrder.waiterName.split(' ')[0]} • {totalItems} items
                    </span>
                  )}
                  {table.status === 'Reservada' && (
                    <span className="text-xs font-medium text-amber-700 block mt-1">
                      Reserva activa hoy
                    </span>
                  )}
                </div>

                <div className="flex justify-between items-end w-full border-t border-slate-100 pt-2 mt-auto">
                  <span className="text-[10px] text-slate-400 uppercase tracking-wider font-semibold font-mono">
                    {table.status === 'Libre' ? '🪑 Cleaned' : table.status === 'Ocupada' ? '⏰ Active' : '📋 Checked'}
                  </span>
                  {table.status === 'Ocupada' && tableOrder && (
                    <span className="font-mono font-bold text-sm text-slate-900">
                      ${tableOrder.total.toFixed(2)}
                    </span>
                  )}
                </div>
              </motion.button>
            );
          })}
        </div>

        {/* QUICK LEGEND & INLINE ACTIONS */}
        {selectedTable && (
          <div className="bg-white border border-slate-200 p-4 rounded-xl flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between shadow-xs">
            <div className="flex items-center gap-2">
              <span className="font-bold text-slate-900 text-sm font-display">Mesa {selectedTable.number} ({selectedTable.status}):</span>
              <span className="text-xs text-slate-500">Cambiar estado directo:</span>
            </div>
            <div className="flex gap-2 w-full sm:w-auto">
              <button
                onClick={() => {
                  onUpdateTableStatus(selectedTable.id, 'Libre');
                  setSelectedTable({ ...selectedTable, status: 'Libre', currentOrderId: undefined });
                }}
                className={`flex-1 sm:flex-none px-3.5 py-1.5 text-xs font-semibold rounded-lg border transition ${
                  selectedTable.status === 'Libre'
                    ? 'bg-slate-900 text-white border-transparent'
                    : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                }`}
              >
                Libre
              </button>
              <button
                onClick={() => {
                  onUpdateTableStatus(selectedTable.id, 'Reservada');
                  setSelectedTable({ ...selectedTable, status: 'Reservada' });
                }}
                className={`flex-1 sm:flex-none px-3.5 py-1.5 text-xs font-semibold rounded-lg border transition ${
                  selectedTable.status === 'Reservada'
                    ? 'bg-amber-500 text-white border-transparent'
                    : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                }`}
              >
                Reservada
              </button>
              <button
                onClick={() => {
                  onUpdateTableStatus(selectedTable.id, 'Por Limpiar');
                  setSelectedTable({ ...selectedTable, status: 'Por Limpiar' });
                }}
                className={`flex-1 sm:flex-none px-3.5 py-1.5 text-xs font-semibold rounded-lg border transition ${
                  selectedTable.status === 'Por Limpiar'
                    ? 'bg-slate-650 text-white border-transparent'
                    : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                }`}
              >
                Sucia / Limpiar
              </button>
            </div>
          </div>
        )}
      </div>

      {/* 2. RIGHT PANEL: ACTIONS, ACTIVE ORDER OR CREATION */}
      <div id="tables-right-panel" className="lg:col-span-5">
        <AnimatePresence mode="wait">
          {/* A. NO TABLE SELECTED */}
          {!selectedTable ? (
            <motion.div
              key="no-selection"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="bg-white border border-slate-200 rounded-xl p-8 text-center shadow-sm flex flex-col items-center justify-center h-full min-h-[300px] text-slate-400 space-y-4"
            >
              <div className="w-14 h-14 rounded-full bg-slate-50 flex items-center justify-center text-slate-300 border border-slate-100">
                <Armchair className="w-6 h-6 text-slate-400" />
              </div>
              <h3 className="text-slate-800 font-bold text-base font-display">Mesa no seleccionada</h3>
              <p className="text-xs text-slate-500 max-w-xs mx-auto leading-relaxed">
                Haz clic en una mesa en el croquis de salón para visualizar comandas, registrar nuevos pedidos, gestionar cobros o cambiar su estado.
              </p>
            </motion.div>
          ) : isOpeningOrder ? (
            /* B. ORDER CREATION / ADDTING ITEMS SCREEN */
            <motion.div
              key="order-maker"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="bg-white border border-slate-200 rounded-xl shadow-sm p-6 space-y-6 flex flex-col justify-between max-h-[800px] overflow-y-auto"
            >
              <div>
                <div className="flex justify-between items-center border-b border-slate-100 pb-3">
                  <div>
                    <h3 className="font-bold text-slate-900 text-lg flex items-center gap-2 font-display">
                      Mesa {selectedTable.number} • {activeOrder ? 'Añadir Platos' : 'Nueva Comanda'}
                    </h3>
                    <p className="text-xs text-slate-500">Selecciona platos y bebidas del menú</p>
                  </div>
                  <button
                    onClick={() => {
                      setIsOpeningOrder(false);
                      setCurrentCart([]);
                    }}
                    className="text-xs text-slate-400 hover:text-slate-600 underline font-semibold cursor-pointer"
                  >
                    Volver
                  </button>
                </div>

                {/* STEPS FOR NEW ORDER */}
                {!activeOrder && (
                  <div className="mt-4 grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-[9.5px] font-bold text-slate-500 uppercase tracking-wider font-mono">Mesero Atendiendo</label>
                      <select
                        value={selectedWaiterId}
                        onChange={(e) => setSelectedWaiterId(e.target.value)}
                        disabled={currentUser?.role === 'Mesero'}
                        className="w-full mt-1 p-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-semibold text-slate-800 disabled:opacity-85 disabled:bg-slate-100"
                      >
                        <option value="">Selecciona Mesero...</option>
                        {staff
                          .filter((s) => s.role === 'Mesero' && s.active)
                          .map((s) => (
                            <option key={s.id} value={s.id}>
                              {s.name}
                            </option>
                          ))}
                      </select>
                    </div>
                    <div>
                      <label className="text-[9.5px] font-bold text-slate-500 uppercase tracking-wider font-mono">Cliente (Socio)</label>
                      <select
                        value={selectedCustomerId}
                        onChange={(e) => setSelectedCustomerId(e.target.value)}
                        className="w-full mt-1 p-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-semibold text-slate-800"
                      >
                        <option value="">Consumidor Final</option>
                        {customers.map((c) => (
                           <option key={c.id} value={c.id}>
                            {c.name} ({c.points} ptos)
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                )}

                {/* THE MENU COMPONENT */}
                <div className="mt-5 space-y-4">
                  <div className="flex gap-2">
                    <div className="relative flex-1">
                      <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
                      <input
                        type="text"
                        placeholder="Buscar en el menú..."
                        value={menuSearch}
                        onChange={(e) => setMenuSearch(e.target.value)}
                        className="w-full pl-9 pr-3 py-1.5 border border-slate-200 rounded-lg text-xs text-slate-850 hover:border-slate-300 focus:border-slate-500 focus:outline-none"
                      />
                    </div>
                    <select
                      value={selectedCategory}
                      onChange={(e: any) => setSelectedCategory(e.target.value)}
                      className="p-1.5 border border-slate-200 rounded-lg text-xs font-semibold text-slate-700 bg-white"
                    >
                      <option value="All">Todo</option>
                      <option value="Comidas">Comidas</option>
                      <option value="Bebidas">Bebidas</option>
                      <option value="Postres">Postres</option>
                    </select>
                  </div>

                  {/* MENU SEARCH LIST */}
                  <div className="max-h-48 overflow-y-auto border border-slate-100 rounded-lg divide-y divide-slate-150 bg-slate-50 p-2 space-y-1.5">
                    {menuItems.length === 0 ? (
                      <p className="text-center py-4 text-slate-400 text-xs">No se encontraron productos disponibles</p>
                    ) : (
                      menuItems.map((p) => {
                        const inCart = currentCart.find((item) => item.product.id === p.id);
                        return (
                          <div key={p.id} className="flex justify-between items-center p-2 rounded-md bg-white border border-slate-100 shadow-3xs">
                            <div>
                              <p className="text-xs font-bold text-slate-900">{p.name}</p>
                              <p className="text-[10px] text-emerald-600 font-bold font-mono">${p.price.toFixed(2)}</p>
                            </div>
                            <div className="flex items-center gap-1.5">
                              {inCart && (
                                <>
                                  <button
                                    onClick={() => handleRemoveFromCart(p.id)}
                                    className="p-1 text-slate-500 hover:bg-slate-100 rounded-md border border-slate-200 cursor-pointer"
                                  >
                                    <Minus className="w-3 h-3" />
                                  </button>
                                  <span className="text-xs font-mono font-bold px-1">{inCart.quantity}</span>
                                </>
                              )}
                              <button
                                onClick={() => handleAddToCart(p)}
                                className="p-1 bg-slate-900 text-white hover:bg-slate-800 rounded-md cursor-pointer"
                              >
                                <Plus className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>

                {/* ACTIVE SHOPPING BASKET */}
                <div className="mt-5">
                  <h4 className="text-[10px] font-bold text-slate-500 uppercase tracking-wider font-mono border-b border-slate-100 pb-1 flex items-center justify-between">
                    <span>Pedido Actual</span>
                    <span className="text-slate-900 font-semibold">{currentCart.length} ítems</span>
                  </h4>
                  {currentCart.length === 0 ? (
                    <div className="py-8 text-center text-slate-400 text-xs flex flex-col items-center gap-1.5 opacity-60">
                      <Receipt className="w-6 h-6 text-slate-300" />
                      <span>El pedido está vacío</span>
                    </div>
                  ) : (
                    <div className="space-y-3 mt-3 max-h-40 overflow-y-auto pr-1">
                      {currentCart.map((item) => (
                        <div key={item.product.id} className="space-y-1">
                          <div className="flex justify-between items-center text-xs">
                            <span className="text-slate-800 font-medium">
                              <span className="font-bold text-slate-950 font-mono">{item.quantity}x</span> {item.product.name}
                            </span>
                            <span className="font-mono font-bold text-slate-900">${(item.product.price * item.quantity).toFixed(2)}</span>
                          </div>
                          <input
                            type="text"
                            placeholder="Notas (p. ej. sin cebolla, extra picante)..."
                            value={item.notes}
                            onChange={(e) => handleUpdateCartItemNotes(item.product.id, e.target.value)}
                            className="w-full border-b border-slate-100 focus:border-slate-300 focus:outline-none text-[10px] py-0.5 text-slate-500 font-medium"
                          />
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* NOTES ON COMMAND */}
                {!activeOrder && currentCart.length > 0 && (
                  <div className="mt-4">
                    <label className="text-[9.5px] font-bold text-slate-500 uppercase tracking-wider font-mono">Instrucciones Especiales</label>
                    <textarea
                      value={orderNotes}
                      onChange={(e) => setOrderNotes(e.target.value)}
                      placeholder="Notas de cocina para toda la mesa..."
                      className="w-full mt-1 p-2 bg-slate-50 border border-slate-200 rounded-lg text-xs"
                      rows={2}
                    ></textarea>
                  </div>
                )}
              </div>

              {/* ACTION GRAND FINALE */}
              <div className="border-t border-slate-100 pt-4 flex justify-between items-center bg-white">
                <div>
                  <p className="text-[10px] text-slate-405 font-bold uppercase tracking-wider font-mono">Total estimado</p>
                  <p className="text-xl font-extrabold text-slate-900 font-mono">
                    ${(currentCart.reduce((sum, item) => sum + item.product.price * item.quantity, 0)).toFixed(2)}
                  </p>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => {
                      setIsOpeningOrder(false);
                      setCurrentCart([]);
                    }}
                    className="px-3.5 py-2 text-xs font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-lg cursor-pointer"
                  >
                    Cancelar
                  </button>
                  <button
                    onClick={activeOrder ? handleAddItemsToActiveOrder : handleCreateOrder}
                    disabled={currentCart.length === 0}
                    className="px-4 py-2 text-xs font-bold text-white bg-slate-900 hover:bg-slate-800 disabled:opacity-40 disabled:pointer-events-none rounded-lg flex items-center gap-1.5 cursor-pointer"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                    {activeOrder ? 'Confirmar Adición' : 'Confirmar Comanda'}
                  </button>
                </div>
              </div>
            </motion.div>
          ) : activeOrder ? (
            /* C. DETAILS OF ACTIVE ORDER */
            <motion.div
              key="order-display"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="bg-white border border-slate-200 rounded-xl shadow-sm p-6 space-y-6 flex flex-col justify-between"
            >
              <div>
                <div className="flex justify-between items-start border-b border-slate-100 pb-4">
                  <div>
                    <span className="bg-rose-100 text-rose-800 text-[9.5px] font-extrabold tracking-widest uppercase px-2 py-0.5 rounded inline-block mb-1 font-mono">
                      MESA {selectedTable.number} • OCUPADA
                    </span>
                    <h3 className="text-lg font-bold text-slate-900 font-display">
                      Comanda {activeOrder.id}
                    </h3>
                    <div className="flex flex-col gap-0.5 text-xs text-slate-500 mt-2 font-medium">
                      <span className="flex items-center gap-1.5"><User className="w-3.5 h-3.5 text-slate-400" /> Mesero: <b>{activeOrder.waiterName}</b></span>
                      <span className="flex items-center gap-1.5"><Clock className="w-3.5 h-3.5 text-slate-400" /> Hora: {new Date(activeOrder.createdAt).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                      {activeOrder.customerName && (
                        <span className="text-indigo-600 font-bold flex items-center gap-1.5 mt-0.5">
                          <Users className="w-3.5 h-3.5" /> Cliente: {activeOrder.customerName}
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="text-[10px] font-bold text-slate-405 uppercase tracking-wider font-mono block">Estado</span>
                    <span className="inline-block mt-1 px-2.5 py-1 text-[11px] font-bold rounded bg-slate-900 text-white font-mono">
                      {activeOrder.status}
                    </span>
                  </div>
                </div>

                {/* THE PORTFOLIO OF DISHES ORDERED */}
                <div className="mt-5 space-y-4">
                  <div className="flex justify-between items-center border-b border-slate-100 pb-1.5 text-[10px] font-bold text-slate-400 uppercase tracking-wider font-mono">
                    <span>Artículo</span>
                    <div className="flex gap-12 text-right">
                      <span>Cocina</span>
                      <span>Total</span>
                    </div>
                  </div>

                  <div className="space-y-3 divide-y divide-slate-100 max-h-[300px] overflow-y-auto pr-1">
                    {activeOrder.items.map((item) => (
                      <div key={item.id} className="pt-2 flex justify-between items-center">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="h-5 w-5 bg-slate-100 rounded flex items-center justify-center font-bold text-slate-700 text-xs">
                              {item.quantity}
                            </span>
                            <span className="text-xs font-bold text-slate-900">{item.productName}</span>
                          </div>
                          {item.notes && (
                            <span className="text-[10px] text-amber-700 bg-amber-50 px-1.5 py-0.5 rounded inline-block mt-1 font-semibold">
                              Nota: {item.notes}
                            </span>
                          )}
                        </div>

                        <div className="flex gap-8 items-center text-right">
                          <span className={`text-[9.5px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded ${
                            item.status === 'Pendiente' ? 'bg-slate-100 text-slate-600' :
                            item.status === 'En Cocina' ? 'bg-amber-100 text-amber-800' :
                            item.status === 'Listo' ? 'bg-emerald-100 text-emerald-800' :
                            'bg-indigo-100 text-indigo-800'
                          }`}>
                            {item.status}
                          </span>
                          <span className="font-mono text-xs font-bold text-slate-900">
                            ${(item.price * item.quantity).toFixed(2)}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>

                  {activeOrder.notes && (
                    <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-150">
                      <p className="text-[9px] uppercase font-bold text-slate-400 tracking-wider font-mono">Comentarios Generales</p>
                      <p className="text-xs text-slate-650 font-medium italic mt-0.5">{activeOrder.notes}</p>
                    </div>
                  )}
                </div>
              </div>

              {/* COMMISSIONS FOOTER ACCORDION */}
              <div className="border-t border-slate-100 pt-5 space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-slate-500 font-bold text-xs uppercase tracking-wider font-mono">Subtotal</span>
                  <span className="font-mono font-extrabold text-slate-950 text-xl">
                    ${activeOrder.total.toFixed(2)}
                  </span>
                </div>

                {/* Restrict checkout if still preparing in kitchen */}
                {(activeOrder.status === 'Ordenado' || activeOrder.status === 'Preparando') && (
                  <div className="bg-amber-50 border border-amber-200 rounded-xl p-3.5 space-y-3 shadow-3xs">
                    <div className="flex items-start gap-2.5 text-amber-850 text-xs">
                      <Clock className="w-4 h-4 text-amber-600 mt-0.5 shrink-0 animate-spin" style={{ animationDuration: '6s' }} />
                      <div>
                        <p className="font-extrabold text-amber-900">Pedido en Cocina (Estado: {activeOrder.status})</p>
                        <p className="text-[10.5px] leading-relaxed text-amber-700 mt-0.5 font-medium">
                          El Chef debe preparar y despachar la comanda. Puedes simular el proceso de cocina ahora mismo:
                        </p>
                      </div>
                    </div>
                    
                    <button
                      type="button"
                      onClick={() => {
                        setKitchenWizardOrder(activeOrder);
                        setWizardStep('select-chef');
                        setSelectedChefForWizard(null);
                        setCookingProgress(0);
                      }}
                      className="w-full py-2 px-3 bg-amber-550 hover:bg-amber-600 hover:shadow-xs active:scale-[0.99] font-extrabold text-white text-xs rounded-lg flex items-center justify-center gap-1.5 transition-all cursor-pointer"
                    >
                      <ChefHat className="w-3.5 h-3.5 text-white animate-bounce" />
                      🍳 Ir a la Cocina (Simular de inmediato)
                    </button>
                  </div>
                )}

                {activeOrder.status === 'Listo para Servir' && (
                  <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-3 flex items-start gap-2.5 text-emerald-850 text-xs shadow-3xs animate-pulse">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 mt-0.5 shrink-0" />
                    <div>
                      <p className="font-extrabold text-emerald-900">¡Pedido Listo para Servir!</p>
                      <p className="text-[10.5px] leading-relaxed text-emerald-700 mt-0.5 font-medium">
                        El Chef terminó la comanda. Ahora puedes servir el pedido e ir a la Caja Registradora para el cobro.
                      </p>
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() => setIsOpeningOrder(true)}
                    className="py-2.5 px-3 bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 hover:text-slate-950 text-xs font-bold rounded-lg flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    Añadir Ítems
                  </button>
                  {((activeOrder.status === 'Ordenado' || activeOrder.status === 'Preparando') && currentUser?.role !== 'Administrador') ? (
                    <button
                      type="button"
                      disabled
                      title="Esperando que Cocina despache la orden"
                      className="py-2.5 px-3 bg-slate-100 border border-slate-200 text-slate-400 text-xs font-bold rounded-lg flex items-center justify-center gap-1.5 cursor-not-allowed opacity-75 animate-pulse"
                    >
                      <Clock className="w-3.5 h-3.5 text-amber-500" />
                      En Cocina...
                    </button>
                  ) : (
                    <button
                      onClick={() => onSelectTab('ventas', { activeBillingOrder: activeOrder })}
                      className="py-2.5 px-3 bg-slate-900 text-white hover:bg-slate-800 text-xs font-extrabold rounded-lg flex items-center justify-center gap-1.5 shadow-xs cursor-pointer"
                    >
                      <Receipt className="w-4 h-4 text-emerald-400" />
                      Ir a Cobrar
                    </button>
                  )}
                </div>
              </div>
            </motion.div>
          ) : (
            /* D. TABLE IS FREE OR FOR CLEANUP */
            <motion.div
              key="free-table"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              className="bg-white border border-slate-200 rounded-xl shadow-sm p-6 text-center space-y-5"
            >
              <div className="h-14 w-14 bg-emerald-50 text-emerald-600 border border-emerald-100 rounded-full flex items-center justify-center mx-auto shadow-xs">
                <Armchair className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-bold text-slate-950 text-lg font-display">Mesa {selectedTable.number} está Libre</h3>
                <p className="text-xs text-slate-500 max-w-xs mx-auto mt-1 leading-relaxed">
                  Esta mesa se encuentra disponible para registrar nuevos consumos. Haz clic abajo para sentar clientes o programar una reserva.
                </p>
              </div>

              <div className="p-3 bg-slate-50 border border-slate-100 rounded-xl flex justify-around text-xs">
                <div>
                  <span className="text-slate-400 block text-[9px] font-bold uppercase tracking-wider font-mono">Capacidad</span>
                  <span className="font-bold text-slate-800 mt-0.5 block">{selectedTable.capacity} Pax máximo</span>
                </div>
                <div className="w-[1px] bg-slate-200"></div>
                <div>
                  <span className="text-slate-400 block text-[9px] font-bold uppercase tracking-wider font-mono">Estado Actual</span>
                  <span className="font-bold text-emerald-600 mt-0.5 block">Disponible</span>
                </div>
              </div>

              <div className="flex gap-2">
                {selectedTable.status === 'Por Limpiar' ? (
                  <button
                    onClick={() => {
                      onUpdateTableStatus(selectedTable.id, 'Libre');
                      setSelectedTable({ ...selectedTable, status: 'Libre' });
                    }}
                    className="flex-1 py-3 bg-slate-900 text-white font-bold text-xs rounded-lg hover:bg-slate-800 transition cursor-pointer"
                  >
                    Confirmar Mesa Limpia y Lista
                  </button>
                ) : (
                  <>
                    <button
                      onClick={() => {
                        onUpdateTableStatus(selectedTable.id, 'Reservada');
                        setSelectedTable({ ...selectedTable, status: 'Reservada' });
                      }}
                      className="flex-1 py-3 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 font-bold text-xs rounded-lg transition cursor-pointer"
                    >
                      Reservarla
                    </button>
                    <button
                      onClick={() => setIsOpeningOrder(true)}
                      className="flex-1 py-3 bg-slate-900 text-white hover:bg-slate-800 font-bold text-xs rounded-lg transition cursor-pointer"
                    >
                      Tomar Pedido
                    </button>
                  </>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* KITCHEN SIMULATION WIZARD OVERLAY */}
      <AnimatePresence>
        {kitchenWizardOrder && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-slate-900/80 backdrop-blur-xs flex items-center justify-center p-4 z-50 overflow-y-auto"
            onClick={() => {
              // Non-dismissible on backdrop click to ensure flow safety
            }}
          >
            <motion.div
              initial={{ scale: 0.95, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 20 }}
              className="bg-white rounded-2xl shadow-xl border border-slate-100 max-w-lg w-full overflow-hidden flex flex-col"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Header */}
              <div className="bg-slate-950 text-white p-5 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-amber-500 rounded-lg text-slate-950 flex items-center justify-center">
                    <ChefHat className="w-5 h-5 text-slate-950" />
                  </div>
                  <div>
                    <h3 className="font-extrabold text-white text-sm tracking-tight font-display">🍳 Cocina GastroGestión (Simulador)</h3>
                    <p className="text-[10px] text-amber-400 font-bold uppercase tracking-widest font-mono">
                      Mesa {kitchenWizardOrder.tableNumber} • Comanda {kitchenWizardOrder.id}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setKitchenWizardOrder(null)}
                  className="p-1 px-2.5 rounded-lg text-slate-400 hover:text-white bg-slate-800 hover:bg-slate-700 text-xs font-bold font-mono transition-colors cursor-pointer"
                >
                  Cerrar
                </button>
              </div>

              {/* Wizard steps content */}
              <div className="p-6">
                {wizardStep === 'select-chef' && (
                  <div className="space-y-5">
                    <div className="text-center space-y-1.5">
                      <h4 className="font-extrabold text-slate-900 text-sm">Paso 1: Selecciona el Chef para Cocinar</h4>
                      <p className="text-xs text-slate-500 leading-relaxed max-w-sm mx-auto">
                        Selecciona uno de nuestros chefs expertos hoy activos para comenzar a cocinar esta comanda:
                      </p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                      {staff.filter(s => s.role === 'Chef' && s.active).length === 0 ? (
                        /* Fallback "Chef de Guardia" */
                        <div
                          onClick={() => {
                            const defaultChef = { id: 'chef-guard-system', name: 'Chef Carlos', role: 'Chef' as const, phone: '', email: '', active: true };
                            setSelectedChefForWizard(defaultChef);
                            setWizardStep('cooking');
                            setCookingProgress(0);
                          }}
                          className="col-span-2 p-4 rounded-xl border border-dashed border-amber-300 bg-amber-50/50 hover:bg-amber-50 hover:border-amber-400 text-center cursor-pointer transition-all duration-200"
                        >
                          <span className="text-2xl block mb-1">🧑‍🍳</span>
                          <span className="font-bold text-xs block text-slate-800">Usar Chef Carlos (Chef de Guardia)</span>
                          <span className="text-[10.5px] text-slate-500 mt-1 block">Asignar comanda al chef suplente del sistema.</span>
                        </div>
                      ) : (
                        staff.filter(s => s.role === 'Chef' && s.active).map((chef) => (
                          <button
                            type="button"
                            key={chef.id}
                            onClick={() => {
                              setSelectedChefForWizard(chef);
                              setWizardStep('cooking');
                              setCookingProgress(0);
                            }}
                            className="p-4 rounded-xl border border-slate-200/95 hover:border-amber-400 bg-slate-50/50 hover:bg-amber-50/30 text-left flex items-start gap-3 transition-all duration-200 group cursor-pointer"
                          >
                            <div className="p-2 bg-slate-100 group-hover:bg-amber-100 rounded-lg text-lg">
                              👨‍🍳
                            </div>
                            <div>
                              <span className="font-extrabold text-xs block text-slate-900 leading-tight group-hover:text-amber-950">{chef.name}</span>
                              <span className="text-[9px] text-slate-400 uppercase tracking-wider font-mono block mt-1">Chef de Cocina</span>
                            </div>
                          </button>
                        ))
                      )}
                    </div>
                  </div>
                )}

                {wizardStep === 'cooking' && (
                  <div className="space-y-6">
                    <div className="flex items-center gap-3 bg-amber-55/15 border border-amber-100 p-3.5 rounded-xl">
                      <span className="text-2.5xl animate-spin" style={{ animationDuration: '4s' }}>🍳</span>
                      <div>
                        <span className="text-[9px] text-amber-600 uppercase font-mono font-bold block leading-none">Asignado a:</span>
                        <span className="font-extrabold text-xs text-amber-900 block mt-1">{selectedChefForWizard?.name || 'Chef General'} 🧑‍🍳</span>
                      </div>
                    </div>

                    <div className="space-y-3">
                      <div className="flex justify-between items-center text-xs">
                        <span className="font-bold text-slate-700">Progreso de cocina:</span>
                        <span className="font-mono font-extrabold text-amber-600 animate-pulse">{cookingProgress}%</span>
                      </div>
                      <div className="w-full bg-slate-100 h-3 rounded-full overflow-hidden border border-slate-200 relative">
                        <div
                          className="bg-amber-500 h-full transition-all duration-150 ease-out"
                          style={{ width: `${cookingProgress}%` }}
                        ></div>
                      </div>
                      <p className="text-[10px] text-slate-400 italic text-center min-h-[15px]">
                        {cookingProgress < 30 ? '🔥 Precalentando parrilla y sartenes...' : 
                         cookingProgress < 70 ? '🥘 Preparando ingredientes y cocinando en wok...' :
                         cookingProgress < 95 ? '🍲 Emplatando y agregando decoración final...' :
                         '✨ ¡Plato listo en la mesa de despacho!'}
                      </p>
                    </div>

                    {/* Order items recap */}
                    <div className="bg-slate-50 border border-slate-150 rounded-xl p-4 space-y-2 max-h-40 overflow-y-auto">
                      <p className="text-[9.5px] font-bold text-slate-400 uppercase tracking-wider font-mono">Artículos a cocinar:</p>
                      {kitchenWizardOrder.items.map((item) => (
                        <div key={item.id} className="flex justify-between items-center text-xs pb-1.5 border-b border-slate-100 last:border-0 last:pb-0">
                          <span className="text-slate-800 font-medium">
                            <b className="font-mono">{item.quantity}x</b> {item.productName}
                          </span>
                          <span className="text-[9.5px] font-bold text-amber-600 flex items-center gap-1">
                            <Flame className="w-3 h-3 text-amber-500 animate-pulse" /> Cocinando
                          </span>
                        </div>
                      ))}
                    </div>

                    <div className="pt-1 flex justify-end">
                      <button
                        type="button"
                        onClick={() => {
                          setCookingProgress(100);
                          setWizardStep('done');
                        }}
                        className="py-1.5 px-3 bg-slate-900 hover:bg-slate-800 text-white text-[10.5px] font-extrabold rounded-lg flex items-center gap-1 transition-colors cursor-pointer shadow-sm"
                      >
                        ⚡ Despachar Inmediatamente
                      </button>
                    </div>
                  </div>
                )}

                {wizardStep === 'done' && (
                  <div className="space-y-6 text-center py-4">
                    <div className="h-16 w-16 bg-emerald-50 text-emerald-600 border border-emerald-150 rounded-full flex items-center justify-center mx-auto shadow-2xs">
                      <CheckCircle2 className="w-8 h-8 text-emerald-500" />
                    </div>

                    <div className="space-y-2">
                      <h4 className="font-extrabold text-slate-900 text-sm">¡Comanda Cocinada y Lista!</h4>
                      <p className="text-xs text-slate-550 leading-relaxed max-w-sm mx-auto">
                        Los platillos de la <b>Mesa {kitchenWizardOrder.tableNumber}</b> han sido despachados exitosamente por el chef. ¡Todo excelente!
                      </p>
                    </div>

                    <div className="bg-slate-55/50 p-4 rounded-xl border border-slate-200 text-left space-y-2 max-w-xs mx-auto">
                      <div className="flex justify-between text-xs">
                        <span className="text-slate-400 font-mono">Mesero:</span>
                        <span className="font-bold text-slate-800">{kitchenWizardOrder.waiterName}</span>
                      </div>
                      <div className="flex justify-between text-xs">
                        <span className="text-slate-400 font-mono">Cocinero:</span>
                        <span className="font-extrabold text-amber-700">{selectedChefForWizard?.name || 'Chef'}</span>
                      </div>
                      <div className="flex justify-between text-xs border-t border-slate-200 pt-2 font-bold">
                        <span className="text-slate-800">Total comanda:</span>
                        <span className="font-mono text-slate-950">${kitchenWizardOrder.total.toFixed(2)}</span>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        // Mark order as ready
                        const updatedOrder: Order = {
                          ...kitchenWizardOrder,
                          status: 'Listo para Servir',
                          chefId: selectedChefForWizard?.id || 'chef-default',
                          chefName: selectedChefForWizard?.name || 'Chef de Guardia',
                          items: kitchenWizardOrder.items.map(item => ({ ...item, status: 'Listo' }))
                        };
                        onUpdateOrder(updatedOrder);
                        setKitchenWizardOrder(null);
                      }}
                      className="w-full py-3 bg-slate-950 text-white font-extrabold text-xs rounded-xl hover:bg-slate-900 hover:shadow-md transition duration-200 cursor-pointer shadow-sm"
                    >
                      🚀 Confirmar Entrega a Mesa & Regresar
                    </button>
                  </div>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
