import React, { useState, useEffect } from 'react';
import { Staff, Role } from '../types';
import { Shield, Key, Lock, Unlock, ArrowRight, Users, CheckCircle2, ChevronRight, AlertCircle, HelpCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface LoginScreenProps {
  staff: Staff[];
  onLogin: (employee: Staff) => void;
}

export default function LoginScreen({ staff, onLogin }: LoginScreenProps) {
  // Filter active staff
  const activeStaff = staff.filter((s) => s.active);

  // Set the first active staff member as selected by default to make the keypad ready immediately
  const [selectedStaff, setSelectedStaff] = useState<Staff | null>(
    activeStaff.length > 0 ? activeStaff[0] : null
  );
  const [pin, setPin] = useState<string>('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [showHelp, setShowHelp] = useState<boolean>(true);

  // Automatically reset PIN and errors when selected user shifts
  useEffect(() => {
    setPin('');
    setErrorMsg(null);
  }, [selectedStaff]);

  const handleKeyPress = (num: string) => {
    setErrorMsg(null);
    if (pin.length < 4) {
      const nextPin = pin + num;
      setPin(nextPin);

      // Auto-validate if 4 digits are completed
      if (nextPin.length === 4) {
        validatePin(selectedStaff, nextPin);
      }
    }
  };

  const handleDelete = () => {
    setErrorMsg(null);
    setPin(pin.slice(0, -1));
  };

  const handleClear = () => {
    setErrorMsg(null);
    setPin('');
  };

  // Physical keyboard support for natural user typing
  useEffect(() => {
    if (!selectedStaff) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      // Ignore key events if user is typing on target elements (just in case)
      if (
        document.activeElement?.tagName === 'INPUT' ||
        document.activeElement?.tagName === 'TEXTAREA'
      ) {
        return;
      }

      if (/^\d$/.test(e.key)) {
        e.preventDefault();
        handleKeyPress(e.key);
      } else if (e.key === 'Backspace') {
        e.preventDefault();
        handleDelete();
      } else if (e.key === 'Escape' || e.key.toLowerCase() === 'c') {
        e.preventDefault();
        handleClear();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [selectedStaff, pin]);

  const validatePin = (employee: Staff | null, typedPin: string) => {
    if (!employee) {
      setErrorMsg('Por favor, selecciona un empleado de la lista primero.');
      setPin('');
      return;
    }

    const correctPin = employee.pin || '0000'; // Fallback safely if none assigned
    if (correctPin === typedPin) {
      onLogin(employee);
    } else {
      setErrorMsg('PIN de acceso incorrecto. Por favor, reintente.');
      setPin('');
      // Trigger a light tactile vibrating sound or shake
      if (navigator.vibrate) {
        navigator.vibrate(100);
      }
    }
  };

  const handleAutoSelect = (employee: Staff) => {
    setSelectedStaff(employee);
    setPin(employee.pin || '0000');
    // Prompt login immediately upon click
    validatePin(employee, employee.pin || '0000');
  };

  const getRandomBg = (role: Role) => {
    switch (role) {
      case 'Chef': return 'bg-rose-50 text-rose-700 border-rose-100';
      case 'Mesero': return 'bg-sky-50 text-sky-700 border-sky-100';
      case 'Cajero': return 'bg-emerald-50 text-emerald-700 border-emerald-100';
      case 'Administrador': return 'bg-indigo-50 text-indigo-700 border-indigo-100';
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col justify-center items-center p-4 sm:p-6 font-sans antialiased">
      <div className="max-w-4xl w-full bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden shadow-2xl flex flex-col md:flex-row min-h-[580px]">
        
        {/* LEFT COLUMN: STAFF LIST */}
        <div className="w-full md:w-1/2 p-6 sm:p-8 border-b md:border-b-0 md:border-r border-slate-800 flex flex-col h-full justify-between">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="p-1.5 bg-emerald-500/10 text-emerald-400 rounded-lg border border-emerald-500/15">
                <Users className="w-5 h-5" />
              </span>
              <span className="text-[10px] uppercase font-bold tracking-widest text-emerald-400 font-mono">Control de Acceso</span>
            </div>
            <h2 className="text-xl font-extrabold text-white font-display">GastroGestión OS</h2>
            <p className="text-xs text-slate-400 mt-1 mb-6">
              Seleccione su cuenta de empleado para ingresar al sistema POS:
            </p>

            <div className="space-y-2.5 max-h-[320px] overflow-y-auto pr-1">
              {activeStaff.map((emp) => {
                const isSelected = selectedStaff?.id === emp.id;
                return (
                  <div
                    key={emp.id}
                    onClick={() => setSelectedStaff(emp)}
                    className={`w-full text-left p-3.5 rounded-2xl flex items-center justify-between border transition-all cursor-pointer select-none ${
                      isSelected
                        ? 'bg-slate-800 border-slate-600 shadow-inner'
                        : 'bg-slate-900/50 border-slate-800/80 hover:bg-slate-800/50 hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className={`h-9 w-9 rounded-full font-bold flex items-center justify-center text-[11px] border uppercase ${getRandomBg(emp.role)}`}>
                        {emp.name.split(' ').map((n) => n[0]).slice(0, 2).join('')}
                      </div>
                      <div>
                        <p className="text-sm font-bold text-white leading-tight">{emp.name}</p>
                        <span className="text-[10.5px] font-semibold text-slate-400 font-mono flex items-center gap-1 mt-0.5">
                          <Shield className="w-3 h-3 text-slate-500" />
                          {emp.role}
                        </span>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-1">
                      {/* Fast testing bypass */}
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleAutoSelect(emp);
                        }}
                        className="text-[9px] font-bold uppercase tracking-wider text-emerald-400 bg-emerald-500/10 hover:bg-emerald-500/20 active:bg-emerald-500/30 px-2 py-1 rounded-md border border-emerald-500/15 cursor-pointer"
                        title="Saltar ingreso manual introduciendo PIN directamente"
                      >
                        Autologin
                      </button>
                      <ChevronRight className={`w-4 h-4 text-slate-500 transition-transform ${isSelected ? 'translate-x-1 text-white' : ''}`} />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-slate-800/60 text-[10px] text-slate-500 font-mono flex items-center gap-1">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
            <span>ERP Híbrido Autenticado Localmente</span>
          </div>
        </div>

        {/* RIGHT COLUMN: PINENTRY KEYPAD */}
        <div className="w-full md:w-1/2 p-6 sm:p-8 bg-slate-900/45 flex flex-col justify-between items-center">
          
          <div className="w-full text-center mb-6">
            <div className="mx-auto w-12 h-12 bg-slate-800 rounded-full flex items-center justify-center text-slate-350 border border-slate-750 mb-3">
              {selectedStaff ? <Lock className="w-5 h-5 text-emerald-400" /> : <Lock className="w-5 h-5 text-slate-500 animate-pulse" />}
            </div>
            
            {selectedStaff ? (
              <div>
                <p className="text-xs font-bold text-slate-400 uppercase tracking-widest font-mono">Ingresar PIN de</p>
                <h3 className="text-base font-extrabold text-white mt-0.5">{selectedStaff.name}</h3>
                <p className="text-[10px] text-slate-500 font-medium font-mono">Rol: {selectedStaff.role}</p>
              </div>
            ) : (
              <div>
                <p className="text-sm font-extrabold text-slate-300">Esperando usuario...</p>
                <p className="text-xs text-slate-500 max-w-[200px] mx-auto mt-1">Seleccione un empleado del panel izquierdo para comenzar.</p>
              </div>
            )}

            {/* PIN Dots indicators */}
            <div className="flex justify-center gap-3.5 mt-6 mb-2">
              {[0, 1, 2, 3].map((index) => (
                <div
                  key={index}
                  className={`w-3.5 h-3.5 rounded-full transition-all duration-150 ${
                    index < pin.length
                      ? 'bg-emerald-400 scale-110 shadow-[0_0_10px_rgba(52,211,153,0.5)]'
                      : 'bg-slate-700'
                  }`}
                />
              ))}
            </div>

            {/* Error alerts block */}
            <div className="h-6">
              <AnimatePresence mode="wait">
                {errorMsg && (
                  <motion.div
                    initial={{ opacity: 0, y: -5 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -5 }}
                    className="flex justify-center items-center gap-1 text-[11px] text-rose-450 font-semibold"
                  >
                    <AlertCircle className="w-3.5 h-3.5 text-rose-500 shrink-0" />
                    <span>{errorMsg}</span>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>

          {/* POS KEYPAD GRID */}
          <div className="w-56 grid grid-cols-3 gap-3.5 mb-2">
            {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((num) => (
              <button
                key={num}
                type="button"
                disabled={!selectedStaff}
                onClick={() => handleKeyPress(num)}
                className="h-12 bg-slate-800 hover:bg-slate-750 active:bg-slate-700 disabled:opacity-40 text-lg font-extrabold rounded-2xl border border-slate-750 text-white select-none transition-all cursor-pointer shadow-3xs"
              >
                {num}
              </button>
            ))}
            
            {/* Row 4 */}
            <button
              type="button"
              disabled={!selectedStaff}
              onClick={handleClear}
              className="h-12 bg-slate-800/50 hover:bg-slate-800 text-xs font-bold rounded-2xl border border-slate-800/80 text-rose-400 uppercase tracking-widest select-none transition-all cursor-pointer"
            >
              C
            </button>
            
            <button
              type="button"
              disabled={!selectedStaff}
              onClick={() => handleKeyPress('0')}
              className="h-12 bg-slate-800 hover:bg-slate-750 active:bg-slate-700 disabled:opacity-40 text-lg font-extrabold rounded-2xl border border-slate-750 text-white select-none transition-all cursor-pointer"
            >
              0
            </button>
            
            <button
              type="button"
              disabled={!selectedStaff || pin.length === 0}
              onClick={handleDelete}
              className="h-12 bg-slate-800/50 hover:bg-slate-800 text-xs font-bold rounded-2xl border border-slate-800/80 text-slate-400 select-none transition-all cursor-pointer"
              title="Borrar dígito"
            >
              ←
            </button>
          </div>

        </div>

      </div>

      {/* QUICK TESTING ACCESS COMPANION BOX (Gives instructions of PIN numbers) */}
      <div className="mt-6 max-w-lg w-full bg-slate-900/60 border border-slate-800 rounded-2xl p-4 text-center">
        <button
          onClick={() => setShowHelp(!showHelp)}
          className="flex items-center gap-1.5 mx-auto text-xs font-bold text-slate-450 hover:text-slate-300 transition-colors uppercase tracking-wider font-mono cursor-pointer"
        >
          <HelpCircle className="w-4 h-4 text-emerald-400" />
          {showHelp ? 'Ocultar Guía de PINs de Prueba' : 'Mostrar Guía de PINs de Prueba'}
        </button>
        
        <AnimatePresence>
          {showHelp && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="overflow-hidden mt-3"
            >
              <div className="text-slate-400 text-xs py-1 text-left space-y-1.5 border-t border-slate-800/60 pt-3">
                <p className="font-semibold text-slate-300 text-center mb-1">Cuentas creadas y disponibles por defecto:</p>
                <div className="grid grid-cols-2 gap-2 text-[10.5px] font-mono bg-slate-950/40 p-2.5 rounded-lg border border-slate-800/50">
                  <div>
                    <span className="text-indigo-400 font-bold">● Administrador:</span> Mateo Sanz
                    <span className="block text-[9.5px] text-slate-500 ml-3">PIN: <b className="text-white">0000</b> (Acceso Total)</span>
                  </div>
                  <div>
                    <span className="text-sky-400 font-bold">● Mesera:</span> Ana Martínez
                    <span className="block text-[9.5px] text-slate-500 ml-3">PIN: <b className="text-white">1111</b> (Mesas / Caja)</span>
                  </div>
                  <div>
                    <span className="text-sky-400 font-bold">● Mesero:</span> Carlos Gómez
                    <span className="block text-[9.5px] text-slate-500 ml-3">PIN: <b className="text-white">2222</b> (Mesas / Caja)</span>
                  </div>
                  <div>
                    <span className="text-sky-400 font-bold">● Mesero:</span> Diego Torres
                    <span className="block text-[9.5px] text-slate-500 ml-3">PIN: <b className="text-white">3333</b> (Mesas / Caja)</span>
                  </div>
                </div>
                <p className="text-[10px] text-slate-500 italic text-center mt-1">
                  Nota: El Administrador puede crear más cuentas con PINs en la pestaña <b>"Personal & Turnos"</b>.
                </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

    </div>
  );
}
