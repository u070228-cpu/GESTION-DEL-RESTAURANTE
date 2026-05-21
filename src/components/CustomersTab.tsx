import React, { useState } from 'react';
import { Customer } from '../types';
import { Users, Plus, Award, Search, Sparkles, Phone, Mail, CheckCircle, Tag } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface CustomersTabProps {
  customers: Customer[];
  onAddCustomer: (customer: Customer) => void;
  onUpdateCustomerPoints: (customerId: string, newPoints: number) => void;
}

export default function CustomersTab({
  customers,
  onAddCustomer,
  onUpdateCustomerPoints
}: CustomersTabProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);
  
  // Create client fields
  const [newCustomerName, setNewCustomerName] = useState('');
  const [newCustomerPhone, setNewCustomerPhone] = useState('');
  const [newCustomerEmail, setNewCustomerEmail] = useState('');
  const [newCustomerPoints, setNewCustomerPoints] = useState<number>(50); // Welcome bonus points!

  const filteredCustomers = customers.filter(
    (c) =>
      c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.phone.includes(searchQuery) ||
      c.email.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleCreateCustomer = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCustomerName.trim()) {
      alert('Especifica un nombre de cliente válido.');
      return;
    }

    const newCust: Customer = {
      id: `c-${Date.now().toString().slice(-4)}`,
      name: newCustomerName,
      phone: newCustomerPhone || '+34 600-000-000',
      email: newCustomerEmail || `${newCustomerName.replace(/\s+/g, '').toLowerCase()}@email.com`,
      points: newCustomerPoints,
      visits: 1
    };

    onAddCustomer(newCust);
    setNewCustomerName('');
    setNewCustomerPhone('');
    setNewCustomerEmail('');
    setNewCustomerPoints(50);
    setShowAddForm(false);
    alert('¡Cliente fidelizado con éxito en GastroGestión!');
  };

  const handleRedeemPoints = (customerId: string, rewardType: 'FreeCoffee' | 'FreeBurger') => {
    const cust = customers.find((c) => c.id === customerId);
    if (!cust) return;

    if (rewardType === 'FreeCoffee') {
      if (cust.points < 100) {
        alert('Este cliente no tiene suficientes puntos para canjear un Café Expresso Gratis (Se requieren 100 ptos).');
        return;
      }
      onUpdateCustomerPoints(customerId, cust.points - 100);
      alert(`🎉 ¡Canje exitoso! Se restaron 100 puntos de la cuenta de ${cust.name}.\nRecompensa entregada: Café Expresso Gratis.`);
    } else {
      if (cust.points < 250) {
        alert('Este cliente no tiene suficientes puntos para canjear una Hamburguesa Clásica Gratis (Se requieren 250 ptos).');
        return;
      }
      onUpdateCustomerPoints(customerId, cust.points - 250);
      alert(`🎉 ¡Canje exitoso! Se restaron 250 puntos de la cuenta de ${cust.name}.\nRecompensa entregada: Hamburguesa Clásica Gratis.`);
    }
  };

  return (
    <div id="customers-tab-container" className="space-y-6 font-sans">
      {/* 1. TOP HEADER & SEARCH */}
      <div className="bg-white border border-slate-200 p-5 rounded-xl flex flex-wrap gap-4 items-center justify-between shadow-3xs">
        <div>
          <h2 className="text-base font-extrabold text-slate-900 flex items-center gap-1.5 font-display">
            <Users className="w-5 h-5 text-slate-800" />
            Fidelización de Clientes
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">Administra cuentas, visitas frecuentes, y canje de cupones por puntos de fidelidad</p>
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <div className="relative flex-1 sm:flex-initial">
            <Search className="w-4 h-4 text-slate-400 absolute left-2.5 top-2.5" />
            <input
              type="text"
              placeholder="Buscar por teléfono o correo..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-8 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs w-full sm:w-56 focus:outline-none focus:ring-1 focus:ring-slate-900 focus:bg-white"
            />
          </div>

          <button
            onClick={() => setShowAddForm(!showAddForm)}
            className="p-2 bg-slate-900 font-extrabold text-xs hover:bg-slate-800 text-white rounded-lg flex items-center gap-1 shrink-0 shadow-xs cursor-pointer"
          >
            <Plus className="w-4 h-4 text-emerald-400" /> Registrar Cliente
          </button>
        </div>
      </div>

      {/* 2. ADD CLIENT DRAWER */}
      <AnimatePresence>
        {showAddForm && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="bg-slate-50 border border-slate-200 rounded-xl overflow-hidden p-6"
          >
            <form onSubmit={handleCreateCustomer} className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="md:col-span-2">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider font-mono block mb-1">Nombre Completo del Cliente</label>
                <input
                  type="text"
                  placeholder="Por ejemplo: Maria Laura Rosas..."
                  value={newCustomerName}
                  onChange={(e) => setNewCustomerName(e.target.value)}
                  className="w-full p-2 bg-white border border-slate-200 rounded-lg text-xs font-semibold focus:ring-1 focus:ring-slate-900 focus:outline-none"
                  required
                />
              </div>

              <div>
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider font-mono block mb-1">Teléfono</label>
                <input
                  type="text"
                  placeholder="+34 600-000-000"
                  value={newCustomerPhone}
                  onChange={(e) => setNewCustomerPhone(e.target.value)}
                  className="w-full p-2 bg-white border border-slate-200 rounded-lg text-xs font-semibold focus:ring-1 focus:ring-slate-900 focus:outline-none"
                />
              </div>

              <div>
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider font-mono block mb-1">Correo Electrónico</label>
                <input
                  type="email"
                  placeholder="correo@direccion.com"
                  value={newCustomerEmail}
                  onChange={(e) => setNewCustomerEmail(e.target.value)}
                  className="w-full p-2 bg-white border border-slate-200 rounded-lg text-xs font-semibold focus:ring-1 focus:ring-slate-900 focus:outline-none"
                />
              </div>

              <div>
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider font-mono block mb-1">Puntos de Bienvenida (Bono)</label>
                <input
                  type="number"
                  min="0"
                  value={newCustomerPoints || ''}
                  onChange={(e) => setNewCustomerPoints(Math.max(0, parseInt(e.target.value, 10) || 0))}
                  className="w-full p-2 bg-white border border-slate-200 rounded-lg text-xs font-semibold focus:ring-1 focus:ring-slate-900 focus:outline-none"
                />
              </div>

              <div className="col-span-1 md:col-span-4 flex justify-end gap-2 mt-2">
                <button
                  type="button"
                  onClick={() => setShowAddForm(false)}
                  className="px-4 py-2 bg-white border border-slate-200 text-slate-600 text-xs font-bold rounded-lg cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-slate-900 text-white text-xs font-extrabold rounded-lg cursor-pointer hover:bg-slate-800"
                >
                  Confirmar Registro
                </button>
              </div>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 3. LIST OF CUSTOMER AND REWARD POINTS SYSTEM */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* CUSTOMER DIRECTORY */}
        <div className="lg:col-span-2 bg-white border border-slate-200 rounded-xl shadow-xs overflow-hidden flex flex-col justify-between">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs divide-y divide-slate-200">
              <thead>
                <tr className="bg-slate-50 text-slate-400 font-bold uppercase text-[9px] tracking-wider font-mono">
                  <th className="py-3 px-4">Ref ID</th>
                  <th className="py-3 px-4">Cliente</th>
                  <th className="py-3 px-4">Contacto</th>
                  <th className="py-3 px-4 text-center">Frecuencia / Visitas</th>
                  <th className="py-3 px-4 text-right">Balance Puntos</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredCustomers.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-12 text-center text-slate-400 font-mono text-xs">
                      No se encontraron clientes registrados en la base de datos de fidelidad.
                    </td>
                  </tr>
                ) : (
                  filteredCustomers.map((c) => (
                    <tr key={c.id} className="hover:bg-slate-50/50 transition font-medium text-slate-700">
                      <td className="py-3 px-4 font-mono font-bold text-slate-500">#{c.id}</td>
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-2.5">
                          <div className="h-7 w-7 rounded-md bg-slate-100 text-slate-800 font-extrabold flex items-center justify-center text-[10px] font-display">
                            {c.name[0]}
                          </div>
                          <span className="font-extrabold text-slate-900 font-display">{c.name}</span>
                        </div>
                      </td>
                      <td className="py-3 px-4 space-y-0.5">
                        <p className="flex items-center gap-1 font-mono text-[10px] text-slate-500"><Phone className="w-3 h-3" /> {c.phone}</p>
                        <p className="flex items-center gap-1 text-[10px] text-slate-400"><Mail className="w-3 h-3" /> {c.email}</p>
                      </td>
                      <td className="py-3 px-4 text-center font-bold text-slate-800">
                        {c.visits} {c.visits === 1 ? 'visita' : 'visitas'}
                      </td>
                      <td className="py-3 px-4 text-right">
                        <div className="flex items-center gap-1.5 justify-end">
                          <Award className="w-4 h-4 text-amber-500 fill-amber-50" />
                          <span className="font-extrabold text-slate-900 font-mono text-xs">
                            {c.points} ptos
                          </span>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* LOYALTY EXCHANGE EXCHANGE CORNER */}
        <div className="bg-white border border-slate-200 rounded-xl shadow-xs p-5 space-y-5">
          <div className="border-b border-slate-100 pb-3">
            <h3 className="font-extrabold text-slate-900 flex items-center gap-1 font-display">
              <Sparkles className="w-4 h-4 text-amber-500 fill-amber-50" />
              Premios y Canje
            </h3>
            <p className="text-[10px] text-slate-500 mt-0.5">Simula la redención de recompensas aplicando puntos acumulados</p>
          </div>

          <div className="space-y-4">
            {/* Reward 1 */}
            <div className="bg-slate-50 rounded-xl p-3 border border-slate-150 flex justify-between items-start">
              <div className="flex-1 mr-2">
                <span className="bg-amber-50 text-amber-800 border border-amber-200 text-[8px] font-extrabold px-1.5 py-0.2 rounded inline-block mb-1 font-mono uppercase tracking-wider">100 ptos</span>
                <p className="text-xs font-extrabold text-slate-900">Café Expresso Gratis</p>
                <p className="text-[10px] text-slate-400 mt-0.5">Canjeable por café de grano</p>
              </div>
              <div className="flex flex-col gap-1 items-end shrink-0">
                <select 
                  id="redeem-coffee-select"
                  className="p-1 border border-slate-200 rounded bg-white text-[10px] max-w-[130px] font-bold focus:outline-none"
                  defaultValue=""
                >
                  <option value="" disabled>Elegir Cliente...</option>
                  {customers.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name.split(' ')[0]} ({c.points} ptos)
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={() => {
                    const sel = (document.getElementById('redeem-coffee-select') as HTMLSelectElement)?.value;
                    if (!sel) return alert('Por favor selecciona un cliente de la lista desplegable.');
                    handleRedeemPoints(sel, 'FreeCoffee');
                  }}
                  className="px-2.5 py-1 bg-slate-900 text-white font-extrabold text-[9px] tracking-wider rounded border border-slate-900 hover:bg-slate-800 cursor-pointer"
                >
                  Canjear
                </button>
              </div>
            </div>

            {/* Reward 2 */}
            <div className="bg-slate-50 rounded-xl p-3 border border-slate-150 flex justify-between items-start">
              <div className="flex-1 mr-2">
                <span className="bg-amber-50 text-amber-800 border border-amber-200 text-[8px] font-extrabold px-1.5 py-0.2 rounded inline-block mb-1 font-mono uppercase tracking-wider">250 ptos</span>
                <p className="text-xs font-extrabold text-slate-900">Hamburguesa Clásica</p>
                <p className="text-[10px] text-slate-400 mt-0.5">Canjeable por un plato clásico con papas</p>
              </div>
              <div className="flex flex-col gap-1 items-end shrink-0">
                <select 
                  id="redeem-burger-select"
                  className="p-1 border border-slate-200 rounded bg-white text-[10px] max-w-[130px] font-bold focus:outline-none"
                  defaultValue=""
                >
                  <option value="" disabled>Elegir Cliente...</option>
                  {customers.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name.split(' ')[0]} ({c.points} ptos)
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={() => {
                    const sel = (document.getElementById('redeem-burger-select') as HTMLSelectElement)?.value;
                    if (!sel) return alert('Por favor selecciona un cliente de la lista desplegable.');
                    handleRedeemPoints(sel, 'FreeBurger');
                  }}
                  className="px-2.5 py-1 bg-slate-900 text-white font-extrabold text-[9px] tracking-wider rounded border border-slate-900 hover:bg-slate-800 cursor-pointer"
                >
                  Canjear
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
