import React, { useState } from 'react';
import { Product, ProductCategory } from '../types';
import { Package, Plus, Search, AlertTriangle, Hammer, Percent, Check, DollarSign, Activity } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface InventoryTabProps {
  products: Product[];
  onAddStock: (productId: string, amount: number) => void;
  onUpdatePricing: (productId: string, price: number, cost: number) => void;
  onCreateProduct: (product: Product) => void;
}

export default function InventoryTab({
  products,
  onAddStock,
  onUpdatePricing,
  onCreateProduct
}: InventoryTabProps) {
  const [selectedCategory, setSelectedCategory] = useState<ProductCategory | 'All'>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [replenishAmount, setReplenishAmount] = useState<{ [id: string]: number }>({});
  
  // Create state
  const [showAddForm, setShowAddForm] = useState(false);
  const [newProductName, setNewProductName] = useState('');
  const [newProductCategory, setNewProductCategory] = useState<ProductCategory>('Comidas');
  const [newProductPrice, setNewProductPrice] = useState<number>(10.00);
  const [newProductCost, setNewProductCost] = useState<number>(3.50);
  const [newProductStock, setNewProductStock] = useState<number>(50);
  const [newProductMinStock, setNewProductMinStock] = useState<number>(10);
  const [newProductUnit, setNewProductUnit] = useState<string>('unidades');

  // Filter low stock
  const lowStockItems = products.filter((p) => p.stock <= p.minStock);

  // Filtered ingredients/products to list
  const filteredProducts = products.filter((p) => {
    const matchesCategory = selectedCategory === 'All' || p.category === selectedCategory;
    const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const handleReplenish = (productId: string) => {
    const amt = replenishAmount[productId];
    if (!amt || amt <= 0) {
      alert('Ingresa una cantidad válida para reabastecer.');
      return;
    }
    onAddStock(productId, amt);
    setReplenishAmount({ ...replenishAmount, [productId]: 0 });
    alert('¡Stock incrementado con éxito!');
  };

  const handlePriceUpdate = (productId: string, newPrice: number, newCost: number) => {
    if (newPrice < 0 || newCost < 0) {
      alert('Los valores no pueden ser negativos.');
      return;
    }
    onUpdatePricing(productId, newPrice, newCost);
    alert('¡Precios actualizados con éxito!');
  };

  const handleCreateProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProductName.trim()) {
      alert('Por favor especifica un nombre válido.');
      return;
    }

    const newProd: Product = {
      id: `p-${Date.now().toString().slice(-4)}`,
      name: newProductName,
      category: newProductCategory,
      price: newProductCategory === 'Ingredientes' ? 0 : newProductPrice,
      cost: newProductCost,
      stock: newProductStock,
      minStock: newProductMinStock,
      unit: newProductUnit
    };

    onCreateProduct(newProd);
    
    // Clear state
    setNewProductName('');
    setNewProductPrice(10.00);
    setNewProductCost(3.50);
    setNewProductStock(50);
    setNewProductMinStock(10);
    setNewProductUnit('unidades');
    setShowAddForm(false);
    alert('¡Producto creado y agregado al inventario!');
  };

  return (
    <div id="inventory-tab-container" className="space-y-6 font-sans">
      {/* 1. WARNING BANNERS ON LOW STOCK */}
      {lowStockItems.length > 0 && (
        <div className="bg-rose-50 border border-rose-100 text-rose-800 p-4 rounded-xl flex items-start gap-3 shadow-3xs">
          <AlertTriangle className="w-5 h-5 text-rose-600 mt-0.5 shrink-0 animate-bounce" />
          <div className="flex-1">
            <h3 className="font-extrabold text-sm text-rose-950 font-display">Suministros en Estado Crítico / Bajo Stock</h3>
            <p className="text-xs text-rose-700 mt-0.5">
              Hay <b>{lowStockItems.length} materiales o insumos</b> por debajo del límite mínimo establecido. Por favor rellene los almacenes:
            </p>
            <div className="flex flex-wrap gap-2 mt-2.5">
              {lowStockItems.map((item) => (
                <span key={item.id} className="text-[10px] bg-white text-rose-850 px-2 py-1 select-none font-bold rounded-md border border-rose-200 shadow-3xs font-mono">
                  {item.name} ({item.stock} {item.unit} izq.)
                </span>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 2. TAB CONTROLS AND SEARCH */}
      <div className="bg-white border border-slate-200 p-4 rounded-xl flex flex-wrap gap-4 items-center justify-between shadow-3xs">
        <div className="flex items-center gap-1.5 overflow-x-auto pr-2">
          {(['All', 'Comidas', 'Bebidas', 'Postres', 'Ingredientes'] as const).map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3.5 py-2 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                selectedCategory === cat
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'bg-slate-50 text-slate-500 hover:bg-slate-100'
              }`}
            >
              {cat === 'All' ? 'Todos' : cat === 'Ingredientes' ? 'Ingredientes/Suministros' : cat}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <div className="relative flex-1 sm:flex-initial">
            <Search className="w-4 h-4 text-slate-400 absolute left-2.5 top-2.5" />
            <input
              type="text"
              placeholder="Buscar insumos..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-8 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs w-full sm:w-48 focus:outline-none focus:ring-1 focus:ring-slate-900 focus:bg-white"
            />
          </div>

          <button
            onClick={() => setShowAddForm(!showAddForm)}
            className="p-2 bg-slate-900 font-extrabold text-xs hover:bg-slate-800 text-white rounded-lg flex items-center gap-1 shrink-0 shadow-xs cursor-pointer"
          >
            <Plus className="w-4 h-4 text-emerald-400" /> Nuevo Artículo
          </button>
        </div>
      </div>

      {/* 3. NEW PRODUCT FORM */}
      <AnimatePresence>
        {showAddForm && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="bg-slate-50 border border-slate-200 rounded-xl overflow-hidden p-6"
          >
            <form onSubmit={handleCreateProduct} className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="col-span-1 md:col-span-2">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider font-mono block mb-1">Nombre del Artículo / Insumo</label>
                <input
                  type="text"
                  placeholder="Hamburguesa con Tocino, Tomates Frescos..."
                  value={newProductName}
                  onChange={(e) => setNewProductName(e.target.value)}
                  className="w-full p-2 bg-white border border-slate-200 rounded-lg text-xs font-semibold focus:ring-1 focus:ring-slate-900 focus:outline-none"
                  required
                />
              </div>

              <div>
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider font-mono block mb-1">Categoría</label>
                <select
                  value={newProductCategory}
                  onChange={(e: any) => setNewProductCategory(e.target.value)}
                  className="w-full p-2 bg-white border border-slate-200 rounded-lg text-xs font-bold text-slate-800 focus:outline-none focus:ring-1 focus:ring-slate-900"
                >
                  <option value="Comidas">Comida</option>
                  <option value="Bebidas">Bebida</option>
                  <option value="Postres">Postre</option>
                  <option value="Ingredientes">Materia Prima / Ingrediente</option>
                </select>
              </div>

              <div>
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider font-mono block mb-1">Unidad de Medida</label>
                <input
                  type="text"
                  placeholder="unidades, kg, litros..."
                  value={newProductUnit}
                  onChange={(e) => setNewProductUnit(e.target.value)}
                  className="w-full p-2 bg-white border border-slate-200 rounded-lg text-xs font-semibold focus:ring-1 focus:ring-slate-900 focus:outline-none"
                />
              </div>

              {newProductCategory !== 'Ingredientes' && (
                <div>
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider font-mono block mb-1">Precio Venta ($)</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={newProductPrice || ''}
                    onChange={(e) => setNewProductPrice(Math.max(0, parseFloat(e.target.value) || 0))}
                    className="w-full p-2 bg-white border border-slate-200 rounded-lg text-xs font-mono font-semibold"
                  />
                </div>
              )}

              <div>
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider font-mono block mb-1">Costo Adquisición ($)</label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  value={newProductCost || ''}
                  onChange={(e) => setNewProductCost(Math.max(0, parseFloat(e.target.value) || 0))}
                  className="w-full p-2 bg-white border border-slate-200 rounded-lg text-xs font-mono font-semibold focus:ring-1 focus:ring-slate-900 focus:outline-none"
                />
              </div>

              <div>
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider font-mono block mb-1">Stock Inicial</label>
                <input
                  type="number"
                  min="0"
                  value={newProductStock || ''}
                  onChange={(e) => setNewProductStock(Math.max(0, parseInt(e.target.value, 10) || 0))}
                  className="w-full p-2 bg-white border border-slate-200 rounded-lg text-xs font-mono font-semibold focus:ring-1 focus:ring-slate-900 focus:outline-none"
                />
              </div>

              <div>
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider font-mono block mb-1">Alerta Stock Mínimo</label>
                <input
                  type="number"
                  min="0"
                  value={newProductMinStock || ''}
                  onChange={(e) => setNewProductMinStock(Math.max(0, parseInt(e.target.value, 10) || 0))}
                  className="w-full p-2 bg-white border border-slate-200 rounded-lg text-xs font-mono font-semibold focus:ring-1 focus:ring-slate-900 focus:outline-none"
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
                  className="px-5 py-2 bg-slate-900 text-white hover:bg-slate-800 text-xs font-extrabold rounded-lg cursor-pointer"
                >
                  Guardar Producto
                </button>
              </div>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 4. STOCK & SUPPLY CARDS AND DETAILS */}
      <div className="bg-white border border-slate-200 rounded-xl shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs divide-y divide-slate-200">
            <thead>
              <tr className="bg-slate-50 text-slate-400 font-bold uppercase text-[9px] tracking-wider font-mono">
                <th className="py-3 px-4">Ref ID</th>
                <th className="py-3 px-4">Artículo</th>
                <th className="py-3 px-4">Categoría</th>
                <th className="py-3 px-4">Costo Adq.</th>
                <th className="py-3 px-4">Precio Venta</th>
                <th className="py-3 px-4 text-center">Nivel de Stock</th>
                <th className="py-3 px-4 text-center">Unidad</th>
                <th className="py-3 px-4 text-center">Reabastecer</th>
                <th className="py-3 px-4 text-right">Margen Neto</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredProducts.map((p) => {
                const isItemLowStock = p.stock <= p.minStock;
                const profitMargin = p.price > 0 ? ((p.price - p.cost) / p.price) * 100 : 0;
                
                return (
                  <tr key={p.id} className="hover:bg-slate-50/50 transition font-medium text-slate-700">
                    <td className="py-3.5 px-4 font-mono font-bold text-slate-500">#{p.id}</td>
                    <td className="py-3.5 px-4">
                      <div className="flex flex-col">
                        <span className="font-extrabold text-slate-900 font-display">{p.name}</span>
                        {isItemLowStock && (
                          <span className="text-[8px] font-extrabold text-rose-600 bg-rose-50 px-1 inline-block w-fit mt-0.5 rounded border border-rose-100 uppercase tracking-wider font-mono">
                            Crítico (Mín: {p.minStock})
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-slate-550 font-semibold">{p.category}</td>
                    <td className="py-3.5 px-4 font-mono">
                      <div className="flex items-center gap-1">
                        <span className="text-slate-400 font-mono font-bold">$</span>
                        <input
                          type="number"
                          step="0.01"
                          value={p.cost}
                          onChange={(e) => handlePriceUpdate(p.id, p.price, parseFloat(e.target.value) || 0)}
                          className="w-14 p-1 rounded border border-slate-200 text-center font-mono text-[11px] focus:outline-none focus:ring-1 focus:ring-slate-900 bg-slate-50"
                        />
                      </div>
                    </td>
                    <td className="py-3.5 px-4 font-mono">
                      {p.category === 'Ingredientes' ? (
                        <span className="text-slate-400 text-[10px] font-mono italic">No aplica</span>
                      ) : (
                        <div className="flex items-center gap-1">
                          <span className="text-emerald-500 font-mono font-bold">$</span>
                          <input
                            type="number"
                            step="0.01"
                            value={p.price}
                            onChange={(e) => handlePriceUpdate(p.id, parseFloat(e.target.value) || 0, p.cost)}
                            className="w-14 p-1 rounded border border-emerald-250 text-center font-mono font-bold text-emerald-800 text-[11px] focus:outline-none focus:ring-1 focus:ring-slate-900 bg-emerald-50/50"
                          />
                        </div>
                      )}
                    </td>
                    <td className="py-3.5 px-4 text-center">
                      <div className="flex items-center gap-2 justify-center w-36 mx-auto">
                        <div className="flex-1 bg-slate-100 rounded-full h-1.5 overflow-hidden">
                          <div
                            className={`h-full rounded-full ${
                              isItemLowStock ? 'bg-rose-500' : 'bg-emerald-500'
                            }`}
                            style={{ width: `${Math.min(100, (p.stock / (p.minStock * 2 || 1)) * 100)}%` }}
                          ></div>
                        </div>
                        <span className="font-mono text-xs font-bold text-slate-800">
                          {p.stock}
                        </span>
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-center font-mono text-slate-400 text-[11px] font-bold">{p.unit}</td>
                    <td className="py-3.5 px-4 text-center">
                      <div className="flex items-center gap-1 justify-center">
                        <input
                          id={`replenish-input-${p.id}`}
                          type="number"
                          placeholder="cant"
                          min="0"
                          value={replenishAmount[p.id] || ''}
                          onChange={(e) =>
                            setReplenishAmount({
                              ...replenishAmount,
                              [p.id]: Math.max(0, parseInt(e.target.value, 15) || 0)
                            })
                          }
                          className="w-12 p-1 rounded border border-slate-200 text-center font-mono text-[11px] focus:outline-none focus:ring-1 focus:ring-slate-900 bg-slate-50"
                        />
                        <button
                          onClick={() => handleReplenish(p.id)}
                          className="px-2 py-1 bg-slate-950 text-white font-extrabold text-[10px] rounded hover:bg-slate-800 transition uppercase tracking-wider flex items-center gap-0.5 cursor-pointer"
                        >
                          Modificar
                        </button>
                      </div>
                    </td>
                    <td className={`py-3.5 px-4 font-mono font-extrabold text-right ${profitMargin > 50 ? 'text-emerald-600' : 'text-slate-500'}`}>
                      {p.category === 'Ingredientes' ? '-' : `${profitMargin.toFixed(0)}%`}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
