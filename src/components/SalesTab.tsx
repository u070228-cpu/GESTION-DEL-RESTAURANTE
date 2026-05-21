import React, { useState, useEffect } from 'react';
import { Sale, Order, PaymentMethod, Customer } from '../types';
import { DollarSign, Wallet, Percent, CreditCard, Receipt, FileText, CheckCircle, Search, Sparkles, TrendingUp, Users } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface SalesTabProps {
  sales: Sale[];
  orders: Order[];
  customers: Customer[];
  onRegisterSale: (sale: Sale, customerId?: string, pointsAdded?: number) => void;
  activeBillingOrder?: Order | null;
  onClearActiveBillingOrder: () => void;
}

export default function SalesTab({
  sales,
  orders,
  customers,
  onRegisterSale,
  activeBillingOrder,
  onClearActiveBillingOrder
}: SalesTabProps) {
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(activeBillingOrder || null);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('Tarjeta');
  const [tipPercent, setTipPercent] = useState<number>(10);
  const [discountAmount, setDiscountAmount] = useState<number>(0);
  const [searchHistory, setSearchHistory] = useState<string>('');
  const [invoiceDetail, setInvoiceDetail] = useState<Sale | null>(null);

  useEffect(() => {
    if (activeBillingOrder) {
      setSelectedOrder(activeBillingOrder);
    }
  }, [activeBillingOrder]);

  // Find other unpaid/open orders ready to be billed
  const openOrders = orders.filter((o) => o.status !== 'Pagado' && o.status !== 'Cancelado');

  const baseSubtotal = selectedOrder ? selectedOrder.total : 0;
  const computedTip = baseSubtotal * (tipPercent / 100);
  const computedTotal = Math.max(0, baseSubtotal + computedTip - discountAmount);

  const handleProcessPayment = () => {
    if (!selectedOrder) return;

    if (selectedOrder.status === 'Ordenado' || selectedOrder.status === 'Preparando') {
      const confirmOverride = window.confirm(
        `⚠️ ADVERTENCIA DE COCINA:\nLa comanda #${selectedOrder.id} de la Mesa ${selectedOrder.tableNumber} todavía está en estado de preparación: "${selectedOrder.status}" en la cocina.\n\n¿Estás seguro de que deseas forzar el cobro de esta comanda antes de que el Chef la termine?`
      );
      if (!confirmOverride) return;
    }

    const waiter = selectedOrder.waiterName;
    const customer = customers.find((c) => c.id === selectedOrder.customerId);
    
    // Add points: 1 point per $10 spent
    const pointsToAdd = Math.floor(computedTotal / 10);

    const newSale: Sale = {
      id: `sal-${Date.now().toString().slice(-4)}`,
      orderId: selectedOrder.id,
      tableNumber: selectedOrder.tableNumber,
      subtotal: baseSubtotal,
      tip: computedTip,
      discount: discountAmount,
      total: computedTotal,
      paymentMethod,
      timestamp: new Date().toISOString(),
      waiterName: waiter,
      customerName: selectedOrder.customerName
    };

    onRegisterSale(newSale, selectedOrder.customerId, pointsToAdd);
    
    // Success alerts
    alert(` Pago registrado con éxito!\nTotal cobrado: $${computedTotal.toFixed(2)}\nPago vía: ${paymentMethod}${pointsToAdd > 0 && customer ? `\n\n¡Felicidades! Se agregaron +${pointsToAdd} puntos de fidelidad al cliente ${customer.name}.` : ''}`);
    
    setSelectedOrder(null);
    onClearActiveBillingOrder();
    setTipPercent(10);
    setDiscountAmount(0);
  };

  // Analytics helper calculations
  const totalBilling = sales.reduce((sum, s) => sum + s.total, 0);
  const subtotalSum = sales.reduce((sum, s) => sum + s.subtotal, 0);
  const tipSum = sales.reduce((sum, s) => sum + s.tip, 0);
  const averageTicket = sales.length > 0 ? totalBilling / sales.length : 0;
  
  const paymentSplits = sales.reduce((acc: any, curr) => {
    acc[curr.paymentMethod] = (acc[curr.paymentMethod] || 0) + curr.total;
    return acc;
  }, {});

  const filteredHistory = sales.filter(
    (s) =>
      s.id.toLowerCase().includes(searchHistory.toLowerCase()) ||
      (s.customerName && s.customerName.toLowerCase().includes(searchHistory.toLowerCase())) ||
      (s.waiterName && s.waiterName.toLowerCase().includes(searchHistory.toLowerCase())) ||
      (s.tableNumber && s.tableNumber.toString().includes(searchHistory))
  );

  return (
    <div id="sales-tab-container" className="space-y-8">
      {/* 1. ANALYTICS HERO BAR */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 p-5 rounded-xl shadow-3xs">
          <p className="text-[10px] uppercase font-bold text-slate-400 tracking-wider font-mono">Ventas Totales</p>
          <p className="text-2xl font-extrabold text-slate-950 font-mono mt-1">${totalBilling.toFixed(2)}</p>
          <div className="mt-2 text-xs text-emerald-600 font-bold flex items-center gap-1">
            <TrendingUp className="w-3.5 h-3.5" /> +14.2% hoy vs ayer
          </div>
        </div>

        <div className="bg-white border border-slate-200 p-5 rounded-xl shadow-3xs">
          <p className="text-[10px] uppercase font-bold text-slate-400 tracking-wider font-mono">Ticket Promedio</p>
          <p className="text-2xl font-extrabold text-slate-950 font-mono mt-1">${averageTicket.toFixed(2)}</p>
          <div className="mt-2 text-xs text-slate-500 font-semibold">
            {sales.length} transacciones registradas
          </div>
        </div>

        <div className="bg-white border border-slate-200 p-5 rounded-xl shadow-3xs">
          <p className="text-[10px] uppercase font-bold text-slate-400 tracking-wider font-mono">Total Propinas</p>
          <p className="text-2xl font-extrabold text-teal-600 font-mono mt-1">${tipSum.toFixed(2)}</p>
          <p className="mt-2 text-xs text-slate-500 font-semibold">
            Promedio: {((tipSum / (subtotalSum || 1)) * 105).toFixed(1)}% del subtotal
          </p>
        </div>

        <div className="bg-white border border-slate-200 p-5 rounded-xl shadow-3xs">
          <p className="text-[10px] uppercase font-bold text-slate-400 tracking-wider font-mono">Método Preferido</p>
          <p className="text-xl font-extrabold text-slate-950 mt-1 font-display">
            {Object.keys(paymentSplits).length > 0 
              ? Object.entries(paymentSplits).sort((a: any, b: any) => b[1] - a[1])[0][0] 
              : 'N/A'}
          </p>
          <p className="mt-2 text-xs text-indigo-600 font-bold">
            Tarjeta / Pago electrónico lidera
          </p>
        </div>
      </div>

      {/* 2. SPLIT INTERACTION BAR: LEFT COBRO WORKSTATION, RIGHT HISTORIAL */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* LEFT WORKSTATION: BILLING GENERATION FORM */}
        <div className="lg:col-span-12 xl:col-span-5 bg-white border border-slate-200 rounded-xl shadow-xs p-6 space-y-6">
          <div className="border-b border-slate-100 pb-3">
            <h2 className="text-base font-extrabold text-slate-950 font-display flex items-center gap-1.5">
              <Receipt className="w-5 h-5 text-slate-750" />
              Caja Registradora
            </h2>
            <p className="text-xs text-slate-500">Procesa pagos de comensales sentados a la mesa</p>
          </div>

          <div className="space-y-4">
            {/* Choose Comanda */}
            <div>
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider font-mono">Selecciona Comanda Activa</label>
              <select
                id="billing-order-select"
                value={selectedOrder ? selectedOrder.id : ''}
                onChange={(e) => {
                  const ord = openOrders.find((o) => o.id === e.target.value);
                  setSelectedOrder(ord || null);
                }}
                className="w-full mt-1 p-2.5 bg-slate-50 border border-slate-200 rounded-lg text-xs font-bold text-slate-805 focus:ring-1 focus:ring-slate-900 focus:outline-none"
              >
                <option value="">-- Buscar Mesa / Comanda --</option>
                {openOrders.map((ord) => (
                  <option key={ord.id} value={ord.id}>
                    Mesa {ord.tableNumber} (Comanda {ord.id} - ${ord.total.toFixed(2)}) [{ord.status}]
                  </option>
                ))}
              </select>
            </div>

            {selectedOrder ? (
              <motion.div
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                className="space-y-4"
              >
                {/* Warning banner: Order still preparing in kitchen */}
                {(selectedOrder.status === 'Ordenado' || selectedOrder.status === 'Preparando') && (
                  <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 text-amber-850 text-xs shadow-3xs flex items-start gap-2">
                    <span className="text-sm shrink-0">⚠️</span>
                    <div>
                      <p className="font-extrabold text-amber-900">Mesa aún en preparación ({selectedOrder.status})</p>
                      <p className="text-[10.5px] leading-relaxed text-amber-700 mt-0.5">
                        Esta comanda está siendo cocinada por el Chef. Se sugiere esperar a que se despache antes de registrar el cobro definitivo.
                      </p>
                    </div>
                  </div>
                )}
                {/* Order Summary Recap */}
                <div className="bg-slate-50 border border-slate-150 rounded-lg p-4 text-xs space-y-2">
                  <div className="flex justify-between font-bold text-slate-800 font-mono text-[10px] uppercase tracking-wider">
                    <span>Mesa {selectedOrder.tableNumber} - Pedidos</span>
                    <span>Subtotal</span>
                  </div>
                  <div className="divide-y divide-slate-100 max-h-32 overflow-y-auto pr-1">
                    {selectedOrder.items.map((item) => (
                      <div key={item.id} className="py-1.5 flex justify-between font-medium">
                        <span className="text-slate-600">{item.quantity}x {item.productName}</span>
                        <span className="font-mono text-slate-700">${(item.price * item.quantity).toFixed(2)}</span>
                      </div>
                    ))}
                  </div>
                  {selectedOrder.customerName && (
                    <div className="pt-2 text-[10px] text-indigo-650 font-bold border-t border-slate-200 flex items-center gap-1 justify-between">
                      <span className="flex items-center gap-1"><Users className="w-3.5 h-3.5" /> Cliente Vinculado</span>
                      <span>{selectedOrder.customerName}</span>
                    </div>
                  )}
                </div>

                {/* Tip Percentage */}
                <div>
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider font-mono block">Propina Sugerida</label>
                  <div className="grid grid-cols-4 gap-2 mt-1.5">
                    {[0, 10, 15, 20].map((percent) => (
                      <button
                        key={percent}
                        onClick={() => setTipPercent(percent)}
                        className={`py-2 text-xs font-bold rounded-md border transition cursor-pointer ${
                          tipPercent === percent
                            ? 'bg-slate-900 text-white border-transparent'
                            : 'bg-slate-50 border-slate-200 hover:bg-slate-100 text-slate-600'
                        }`}
                      >
                        {percent}%
                      </button>
                    ))}
                  </div>
                </div>

                {/* Discount */}
                <div>
                  <div className="flex justify-between items-center">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider font-mono">Descuento Directo ($)</label>
                    <span className="text-[10px] text-emerald-600 font-bold flex items-center gap-0.5"><Sparkles className="w-3 h-3" /> Canjeable</span>
                  </div>
                  <input
                    type="number"
                    min="0"
                    placeholder="Descuento en dólares ($)"
                    value={discountAmount || ''}
                    onChange={(e) => setDiscountAmount(Math.max(0, parseFloat(e.target.value) || 0))}
                    className="w-full mt-1 p-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-semibold focus:ring-1 focus:ring-slate-900 focus:outline-none"
                  />
                </div>

                {/* Payment Methods */}
                <div>
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider font-mono">Método de Pago</label>
                  <div className="grid grid-cols-2 gap-2 mt-1.5">
                    {(['Tarjeta', 'Efectivo', 'Transferencia', 'Pago Móvil'] as PaymentMethod[]).map((method) => (
                      <button
                        key={method}
                        onClick={() => setPaymentMethod(method)}
                        className={`p-2.5 text-xs font-bold rounded-lg border flex items-center justify-center gap-1.5 transition cursor-pointer ${
                          paymentMethod === method
                            ? 'bg-slate-900 text-white border-transparent shadow-xs'
                            : 'bg-white border-slate-200 hover:bg-slate-50 text-slate-600'
                        }`}
                      >
                        {method === 'Efectivo' && <Wallet className="w-3.5 h-3.5" />}
                        {method === 'Tarjeta' && <CreditCard className="w-3.5 h-3.5 inline-block text-emerald-400" />}
                        {method === 'Transferencia' && <FileText className="w-3.5 h-3.5" />}
                        {method === 'Pago Móvil' && <Percent className="w-3.5 h-3.5" />}
                        {method}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Calculation Screen */}
                <div className="border-t border-dashed border-slate-200 pt-4 space-y-2 mt-4 text-xs font-semibold text-slate-500">
                  <div className="flex justify-between">
                    <span>Consumo</span>
                    <span className="font-mono">${baseSubtotal.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-teal-600">
                    <span>Propina ({tipPercent}%)</span>
                    <span className="font-mono">+${computedTip.toFixed(2)}</span>
                  </div>
                  {discountAmount > 0 && (
                    <div className="flex justify-between text-rose-600">
                      <span>Descuento aplicado</span>
                      <span className="font-mono">-${discountAmount.toFixed(2)}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-base font-extrabold text-slate-950 border-t border-slate-150 pt-2">
                    <span>Total a Cobrar</span>
                    <span className="font-mono text-lg text-emerald-600">${computedTotal.toFixed(2)}</span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleProcessPayment}
                  className="w-full mt-4 py-3 bg-slate-900 hover:bg-slate-800 text-white font-extrabold text-xs rounded-lg flex items-center justify-center gap-1.5 shadow-xs transition cursor-pointer"
                >
                  <CheckCircle className="w-4 h-4 text-emerald-400" /> Registrar Cobro e Imprimir Transacción
                </button>
              </motion.div>
            ) : (
              <div className="py-12 border-2 border-dashed border-slate-200 rounded-lg text-center text-slate-400 flex flex-col items-center justify-center space-y-2 select-none">
                <Receipt className="w-8 h-8 text-slate-300" />
                <p className="text-xs font-bold text-slate-700">No hay comandas seleccionadas para cobrar</p>
                <p className="text-[10px] text-slate-400 max-w-xs mx-auto leading-relaxed">
                  Elige una mesa activa de la lista desplegable de arriba para calcular el consumo, asignar propinas y cobrar.
                </p>
              </div>
            )}
          </div>
        </div>

        {/* RIGHT HISTORIAL PANEL */}
        <div className="lg:col-span-12 xl:col-span-7 bg-white border border-slate-200 rounded-xl shadow-xs p-6 flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4 border-b border-slate-100 pb-3">
              <div>
                <h2 className="text-base font-extrabold text-slate-950 font-display">Facturas / Historial de Ventas</h2>
                <p className="text-xs text-slate-500">Transacciones e ingresos devengados registrados</p>
              </div>
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-2.5 top-2.5" />
                <input
                  type="text"
                  placeholder="Mesa, cliente, mesero..."
                  value={searchHistory}
                  onChange={(e) => setSearchHistory(e.target.value)}
                  className="pl-8 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs w-[180px] focus:outline-none focus:ring-1 focus:ring-slate-900"
                />
              </div>
            </div>

            {/* List */}
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs divide-y divide-slate-100">
                <thead>
                  <tr className="text-slate-400 font-bold uppercase text-[9px] tracking-wider font-mono">
                    <th className="py-3 px-2">Factura</th>
                    <th className="py-3 px-2">Mesa</th>
                    <th className="py-3 px-2">Cliente</th>
                    <th className="py-3 px-2">Método</th>
                    <th className="py-3 px-2">Propina</th>
                    <th className="py-3 px-2 text-right">Monto Neto</th>
                    <th className="py-3 px-2 text-center">Acción</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {filteredHistory.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="py-12 text-center text-slate-400 font-mono text-xs">
                        No se encontraron registros de cobros.
                      </td>
                    </tr>
                  ) : (
                    filteredHistory.map((s) => (
                      <tr key={s.id} className="hover:bg-slate-50 transition font-medium text-slate-700">
                        <td className="py-3 px-2 font-mono text-slate-950 font-bold">{s.id}</td>
                        <td className="py-3 px-2 font-bold font-display text-slate-900">Mesa {s.tableNumber || 'N/A'}</td>
                        <td className="py-3 px-2 text-[11px] text-slate-500">{s.customerName || 'Consumidor Final'}</td>
                        <td className="py-3 px-2">
                          <span className={`px-2 py-0.5 text-[9px] font-bold tracking-wide uppercase rounded-md ${
                            s.paymentMethod === 'Tarjeta' ? 'bg-indigo-50 text-indigo-750 border border-indigo-100' :
                            s.paymentMethod === 'Efectivo' ? 'bg-emerald-50 text-emerald-800 border border-emerald-100' :
                            s.paymentMethod === 'Transferencia' ? 'bg-amber-50 text-amber-800 border border-amber-100' :
                            'bg-slate-50 text-slate-700 border border-slate-200'
                          }`}>
                            {s.paymentMethod}
                          </span>
                        </td>
                        <td className="py-3 px-2 font-mono text-teal-600 font-semibold">${s.tip.toFixed(2)}</td>
                        <td className="py-3 px-2 font-mono font-extrabold text-right text-slate-950">${s.total.toFixed(2)}</td>
                        <td className="py-3 px-2 text-center">
                          <button
                            onClick={() => setInvoiceDetail(s)}
                            className="p-1 bg-white border border-slate-200 text-slate-600 hover:bg-slate-900 hover:border-slate-900 hover:text-white rounded transition cursor-pointer"
                            title="Ver Detalle"
                          >
                            <FileText className="w-3.5 h-3.5 font-bold" />
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>

      {/* 3. ELECTRONIC BILL POPUP DETAILS */}
      <AnimatePresence>
        {invoiceDetail && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50 overflow-y-auto backdrop-blur-xs"
          >
            <motion.div
              initial={{ scale: 0.95, y: 15 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 15 }}
              className="bg-white rounded-xl p-6 border border-slate-200 shadow-xl max-w-sm w-full font-mono text-xs text-slate-600 space-y-4"
            >
              <div className="text-center border-b border-dashed border-slate-200 pb-4">
                <p className="font-extrabold tracking-widest text-slate-950 uppercase text-sm font-display">GastroGestión</p>
                <p className="text-[10px] text-slate-400 mt-1">Av. Gastronomía 101, Ciudad Sabor</p>
                <p className="text-[10px] text-slate-400">Tel: +34 600-000-000</p>
                <p className="font-bold text-slate-900 mt-4 text-[11px] uppercase tracking-wider">TICKET DE VENTA EMITIDO</p>
              </div>

              <div className="space-y-1.5 pb-2 border-b border-slate-100 text-[11px]">
                <div className="flex justify-between">
                  <span>Factura:</span>
                  <span className="font-bold text-slate-900">{invoiceDetail.id}</span>
                </div>
                <div className="flex justify-between">
                  <span>Mesa:</span>
                  <span className="font-bold">Mesa {invoiceDetail.tableNumber}</span>
                </div>
                <div className="flex justify-between">
                  <span>Atendido por:</span>
                  <span>{invoiceDetail.waiterName}</span>
                </div>
                <div className="flex justify-between">
                  <span>Cliente:</span>
                  <span className="font-bold text-indigo-650 truncate max-w-[180px]">
                    {invoiceDetail.customerName || 'Consumidor Final'}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Fecha:</span>
                  <span>{new Date(invoiceDetail.timestamp).toLocaleString()}</span>
                </div>
              </div>

              <div className="space-y-1.5 text-[11px]">
                <div className="flex justify-between">
                  <span>Subtotal consumo:</span>
                  <span className="font-bold">${invoiceDetail.subtotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-teal-600">
                  <span>Propina del servicio:</span>
                  <span>+${invoiceDetail.tip.toFixed(2)}</span>
                </div>
                {invoiceDetail.discount > 0 && (
                  <div className="flex justify-between text-rose-600 font-bold">
                    <span>Descuento fidelización:</span>
                    <span>-${invoiceDetail.discount.toFixed(2)}</span>
                  </div>
                )}
                <div className="flex justify-between text-sm font-extrabold text-slate-900 border-t border-dashed border-slate-200 pt-2">
                  <span>TOTAL COBRADO:</span>
                  <span>${invoiceDetail.total.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Método de pago:</span>
                  <span className="font-bold">{invoiceDetail.paymentMethod}</span>
                </div>
              </div>

              <div className="text-center pt-4 border-t border-dashed border-slate-200 text-[10px] text-slate-400 space-y-1">
                <p>¡Gracias por su visita!</p>
                <p className="font-sans font-bold text-slate-500">Software GastroGestión</p>
                <button
                  onClick={() => setInvoiceDetail(null)}
                  className="mt-4 px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs rounded-lg block w-full tracking-wider transition font-sans cursor-pointer"
                >
                  Cerrar Factura
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
