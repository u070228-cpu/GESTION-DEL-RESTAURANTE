import React, { useState } from 'react';
import { Order, Staff, OrderItem, OrderItemStatus, OrderStatus } from '../types';
import { ChefHat, Check, Hourglass, BellRing, ClipboardList, CheckCircle } from 'lucide-react';
import { motion } from 'motion/react';

interface OrdersTabProps {
  orders: Order[];
  staff: Staff[];
  onUpdateOrderStatus: (orderId: string, status: OrderStatus) => void;
  onUpdateOrderItemStatus: (orderId: string, itemId: string, status: OrderItemStatus) => void;
  onAssignChefToOrder: (orderId: string, chefId: string, chefName: string) => void;
  currentUser?: Staff | null;
}

export default function OrdersTab({
  orders,
  staff,
  onUpdateOrderStatus,
  onUpdateOrderItemStatus,
  onAssignChefToOrder,
  currentUser
}: OrdersTabProps) {
  const activeChefs = staff.filter((s) => s.role === 'Chef' && s.active);
  const [selectedChefId, setSelectedChefId] = useState<string>(
    currentUser?.role === 'Chef' ? currentUser.id : ''
  );

  // Filter orders that are in production / not completed nor cancelled nor paid
  const productionOrders = orders.filter(
    (order) => order.status !== 'Pagado' && order.status !== 'Cancelado'
  );

  const handleClaimOrder = (orderId: string) => {
    if (!selectedChefId) {
      alert('Por favor, selecciona un chef en la sección superior para poder asignar el pedido.');
      return;
    }
    const chef = activeChefs.find((c) => c.id === selectedChefId);
    if (chef) {
      onAssignChefToOrder(orderId, chef.id, chef.name);
      onUpdateOrderStatus(orderId, 'Preparando');
      // Update all pending items in order to "En Cocina"
      const order = orders.find(o => o.id === orderId);
      if (order) {
        order.items.forEach(item => {
          if (item.status === 'Pendiente') {
            onUpdateOrderItemStatus(orderId, item.id, 'En Cocina');
          }
        });
      }
    }
  };

  const handleItemStatusChange = (orderId: string, itemId: string, currentStatus: OrderItemStatus) => {
    let nextStatus: OrderItemStatus = 'Pendiente';
    if (currentStatus === 'Pendiente') nextStatus = 'En Cocina';
    else if (currentStatus === 'En Cocina') nextStatus = 'Listo';
    else if (currentStatus === 'Listo') nextStatus = 'Entregado';
    else return; // Already delivered

    onUpdateOrderItemStatus(orderId, itemId, nextStatus);

    // Auto-update order status based on items status
    const order = orders.find((o) => o.id === orderId);
    if (order) {
      const itemsCopy = order.items.map(it => it.id === itemId ? { ...it, status: nextStatus } : it);
      const allDelivered = itemsCopy.every(it => it.status === 'Entregado');
      const allReadyOrDelivered = itemsCopy.every(it => it.status === 'Listo' || it.status === 'Entregado');
      const anyInCocinaOrReady = itemsCopy.some(it => it.status === 'En Cocina' || it.status === 'Listo');

      if (allDelivered) {
        onUpdateOrderStatus(orderId, 'Servido');
      } else if (allReadyOrDelivered) {
        onUpdateOrderStatus(orderId, 'Listo para Servir');
      } else if (anyInCocinaOrReady) {
        onUpdateOrderStatus(orderId, 'Preparando');
      }
    }
  };

  const handleMarkOrderReady = (orderId: string) => {
    onUpdateOrderStatus(orderId, 'Listo para Servir');
    // Set all items to "Listo" if they are not already
    const order = orders.find((o) => o.id === orderId);
    if (order) {
      order.items.forEach((item) => {
        if (item.status === 'Pendiente' || item.status === 'En Cocina') {
          onUpdateOrderItemStatus(orderId, item.id, 'Listo');
        }
      });
    }
  };

  const handleMarkOrderDelivered = (orderId: string) => {
    onUpdateOrderStatus(orderId, 'Servido');
    // Set all items to "Entregado"
    const order = orders.find((o) => o.id === orderId);
    if (order) {
      order.items.forEach((item) => {
        onUpdateOrderItemStatus(orderId, item.id, 'Entregado');
      });
    }
  };

  const getMinutesElapsed = (createdAtStr: string) => {
    const created = new Date(createdAtStr).getTime();
    const now = new Date('2026-05-20T18:11:28Z').getTime(); // Based on current local metadata
    const diff = Math.max(0, now - created);
    return Math.floor(diff / 60000);
  };
  return (
    <div id="orders-tab-container" className="space-y-6">
      {/* KITCHEN CHEF ASSIGNMENT BOX */}
      <div className="bg-white border border-slate-200 p-5 rounded-xl shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 bg-slate-900 text-white rounded-lg flex items-center justify-center font-display">
            <ChefHat className="w-5 h-5 text-emerald-400" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-950 font-display">Pantalla de Cocina / KDS</h2>
            <p className="text-xs text-slate-500">Selecciona el chef responsable para gestionar la preparación de comandas</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <label className="text-xs font-bold text-slate-500 whitespace-nowrap uppercase tracking-wider font-mono">Chef Activo:</label>
          <select
            id="chef-shift-select"
            value={selectedChefId}
            onChange={(e) => setSelectedChefId(e.target.value)}
            disabled={currentUser?.role === 'Chef'}
            className="p-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-bold text-slate-805 min-w-[180px] disabled:opacity-85 disabled:bg-slate-100"
          >
            <option value="">Selecciona Chef...</option>
            {activeChefs.map((chef) => (
              <option key={chef.id} value={chef.id}>
                {chef.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* ORDERS FLOW QUEUE */}
      {productionOrders.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-16 text-center space-y-4">
          <div className="h-14 w-14 bg-slate-50 border border-slate-100 text-slate-300 rounded-full flex items-center justify-center mx-auto">
            <ClipboardList className="w-6 h-6 text-slate-400" />
          </div>
          <h3 className="font-bold text-slate-805 text-base font-display">Sin comandas activas</h3>
          <p className="text-xs text-slate-500 max-w-xs mx-auto leading-relaxed">
            No hay ningún pedido activo en preparación. Las comandas aparecerán en cocina en tiempo real cuando sean tomadas en el croquis de mesas.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {productionOrders.map((order) => {
            const minutes = getMinutesElapsed(order.createdAt);
            const isDelayed = minutes > 15;
            
            return (
              <motion.div
                key={order.id}
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                className={`bg-white border rounded-xl overflow-hidden shadow-xs flex flex-col justify-between transition-all ${
                  order.status === 'Listo para Servir' 
                    ? 'border-emerald-500 ring-2 ring-emerald-50' 
                    : isDelayed 
                    ? 'border-rose-400 ring-2 ring-rose-50' 
                    : 'border-slate-200 hover:border-slate-300'
                }`}
              >
                {/* Header Card */}
                <div className={`p-4 ${
                  order.status === 'Listo para Servir' 
                    ? 'bg-emerald-50/50' 
                    : isDelayed 
                    ? 'bg-rose-50/30' 
                    : 'bg-slate-50/70'
                } border-b border-slate-100 flex justify-between items-start`}>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-display font-bold text-base text-slate-905">Mesa {order.tableNumber}</span>
                      <span className="bg-white border border-slate-200 text-slate-500 font-mono text-[9px] font-bold px-1.5 py-0.2 rounded shadow-3xs">
                        #{order.id}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-500 mt-1 font-medium">
                      Mesero: <b>{order.waiterName}</b>
                    </p>
                    {order.chefName && (
                      <p className="text-[11px] text-slate-700 font-semibold flex items-center gap-1 mt-1">
                        <ChefHat className="w-3.5 h-3.5 text-emerald-500" /> Chef: {order.chefName.split(' ')[1] || order.chefName}
                      </p>
                    )}
                  </div>

                  <div className="text-right">
                    <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded text-[10px] font-bold tracking-wider uppercase ${
                      order.status === 'Ordenado' ? 'bg-slate-100 text-slate-750' :
                      order.status === 'Preparando' ? 'bg-amber-100 text-amber-805' :
                      order.status === 'Listo para Servir' ? 'bg-emerald-100 text-emerald-805 font-bold animate-pulse' :
                      'bg-indigo-100 text-indigo-805'
                    }`}>
                      {order.status === 'Listo para Servir' && <BellRing className="w-3 h-3 text-emerald-500 animate-bounce" />}
                      {order.status === 'Listo para Servir' ? 'Listo' : order.status}
                    </span>
                    <span className={`block font-mono text-[11px] font-bold mt-1.5 ${isDelayed ? 'text-rose-600' : 'text-slate-450'}`}>
                      ⏰ {minutes} min
                    </span>
                  </div>
                </div>

                {/* Body - Order Lists */}
                <div className="p-4 flex-1 space-y-3">
                  <div className="space-y-2">
                    {order.items.map((item) => (
                      <div key={item.id} className="flex justify-between items-start text-xs border-b border-slate-50 pb-2">
                        <div className="flex-1 pr-2">
                          <div className="flex items-center gap-2 font-semibold text-slate-900">
                            <span className="h-4.5 w-4.5 bg-slate-100 text-slate-750 rounded flex items-center justify-center font-bold text-[11px] font-mono">{item.quantity}</span>
                            <span>{item.productName}</span>
                          </div>
                          {item.notes && (
                            <p className="text-[10px] text-amber-700 bg-amber-50 px-1.5 py-0.5 rounded inline-block mt-1 font-semibold">
                              Nota: "{item.notes}"
                            </p>
                          )}
                        </div>
                        <button
                          onClick={() => handleItemStatusChange(order.id, item.id, item.status)}
                          disabled={item.status === 'Entregado'}
                          className={`px-2 py-1 rounded text-[10px] font-bold tracking-wide transition flex items-center gap-1 cursor-pointer ${
                            item.status === 'Pendiente' ? 'bg-slate-100 text-slate-700 hover:bg-slate-200' :
                            item.status === 'En Cocina' ? 'bg-amber-105 bg-amber-100 text-amber-800 hover:bg-amber-150' :
                            item.status === 'Listo' ? 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200' :
                            'bg-slate-50 border border-slate-200 text-slate-400 cursor-not-allowed'
                          }`}
                        >
                          {item.status === 'Pendiente' && 'Cocinar'}
                          {item.status === 'En Cocina' && 'Listo'}
                          {item.status === 'Listo' && 'Entregar'}
                          {item.status === 'Entregado' && <Check className="w-3 h-3 text-emerald-600 font-bold" />}
                        </button>
                      </div>
                    ))}
                  </div>

                  {order.notes && (
                    <div className="text-[11px] bg-slate-50 p-2 border border-slate-150 text-slate-600 italic rounded">
                      <b>Glosa general:</b> "{order.notes}"
                    </div>
                  )}
                </div>

                {/* Footer Controls */}
                <div className="p-4 bg-slate-50 border-t border-slate-100 flex gap-2">
                  {!order.chefId ? (
                    <button
                      onClick={() => handleClaimOrder(order.id)}
                      className="w-full py-2.5 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs rounded-lg flex items-center justify-center gap-1.5 cursor-pointer shadow-3xs"
                    >
                      <ChefHat className="w-4 h-4 text-emerald-400" /> Tomar en Cocina
                    </button>
                  ) : order.status === 'Preparando' ? (
                    <button
                      onClick={() => handleMarkOrderReady(order.id)}
                      className="w-full py-2.5 bg-slate-900 text-white hover:bg-slate-800 font-bold text-xs rounded-lg flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <CheckCircle className="w-4 h-4 text-emerald-400" /> Todo Listo para Servir
                    </button>
                  ) : order.status === 'Listo para Servir' ? (
                    <button
                      onClick={() => handleMarkOrderDelivered(order.id)}
                      className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-lg flex items-center justify-center gap-1.5 cursor-pointer animate-pulse"
                    >
                      <CheckCircle className="w-4 h-4" /> Entregar todo a Mesa
                    </button>
                  ) : (
                    <div className="w-full text-center py-2.5 text-xs font-bold text-emerald-600 bg-emerald-50 rounded-lg flex items-center justify-center gap-1.5">
                      <Hourglass className="w-4 h-4" /> Servicio Completado
                    </div>
                  )}
                </div>
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
}
