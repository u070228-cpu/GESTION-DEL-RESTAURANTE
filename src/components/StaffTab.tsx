import React, { useState } from 'react';
import { Staff, Schedule, Role } from '../types';
import { Users, Plus, Trash2, Calendar, UserX, UserCheck, Shield, Phone, Mail, Clock } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface StaffTabProps {
  staff: Staff[];
  schedules: Schedule[];
  onChangeStaffStatus: (staffId: string, active: boolean) => void;
  onAddEmployee: (employee: Staff) => void;
  onAddSchedule: (schedule: Schedule) => void;
  onDeleteSchedule: (scheduleId: string) => void;
}

export default function StaffTab({
  staff,
  schedules,
  onChangeStaffStatus,
  onAddEmployee,
  onAddSchedule,
  onDeleteSchedule
}: StaffTabProps) {
  // Navigation for Sub-sectors
  const [subTab, setSubTab] = useState<'personal' | 'horarios'>('personal');

  // Staff creation states
  const [showAddStaffForm, setShowAddStaffForm] = useState(false);
  const [newStaffName, setNewStaffName] = useState('');
  const [newStaffRole, setNewStaffRole] = useState<Role>('Mesero');
  const [newStaffPhone, setNewStaffPhone] = useState('');
  const [newStaffEmail, setNewStaffEmail] = useState('');
  const [newStaffPin, setNewStaffPin] = useState('');

  // Shift assignment states
  const [showAddShiftForm, setShowAddShiftForm] = useState(false);
  const [scheduledEmployeeId, setScheduledEmployeeId] = useState('');
  const [scheduledDay, setScheduledDay] = useState<'Lunes' | 'Martes' | 'Miércoles' | 'Jueves' | 'Viernes' | 'Sábado' | 'Domingo'>('Lunes');
  const [scheduledStart, setScheduledStart] = useState('08:00');
  const [scheduledEnd, setScheduledEnd] = useState('16:00');

  // Days list for the weekly roster grid
  const DAYS_OF_WEEK: ('Lunes' | 'Martes' | 'Miércoles' | 'Jueves' | 'Viernes' | 'Sábado' | 'Domingo')[] = [
    'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'
  ];

  const handleCreateStaff = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newStaffName.trim()) return;

    const pinToUse = newStaffPin.trim() || Math.floor(1000 + Math.random() * 9000).toString();
    if (newStaffPin.trim() && !/^\d{4}$/.test(newStaffPin.trim())) {
      alert('Por favor ingrese un PIN numérico de 4 dígitos (p. ej., 1234). El sistema lo autogenerará si lo deja en blanco.');
      return;
    }

    const newEmp: Staff = {
      id: `em-${Date.now().toString().slice(-4)}`,
      name: newStaffName,
      role: newStaffRole,
      phone: newStaffPhone || '+34 600-000-000',
      email: newStaffEmail || `${newStaffName.toLowerCase().replace(/\s+/g, '')}@restaurante.com`,
      active: true,
      pin: pinToUse
    };

    onAddEmployee(newEmp);
    // clean
    setNewStaffName('');
    setNewStaffPhone('');
    setNewStaffEmail('');
    setNewStaffPin('');
    setShowAddStaffForm(false);
    alert(`¡Empleado contratado con éxito con el PIN asignado (${pinToUse})!`);
  };

  const handleCreateShift = (e: React.FormEvent) => {
    e.preventDefault();
    if (!scheduledEmployeeId) {
      alert('Selecciona un empleado de la lista para otorgar un turno.');
      return;
    }

    const empObj = staff.find((e) => e.id === scheduledEmployeeId);
    if (!empObj) return;

    const newShift: Schedule = {
      id: `sc-${Date.now().toString().slice(-4)}`,
      employeeId: scheduledEmployeeId,
      employeeName: empObj.name,
      dayOfWeek: scheduledDay,
      startTime: scheduledStart,
      endTime: scheduledEnd
    };

    onAddSchedule(newShift);
    setShowAddShiftForm(false);
    alert('¡Turno de horario asignado exitosamente!');
  };

  const getRandomBg = (role: Role) => {
    switch (role) {
      case 'Chef': return 'bg-rose-50 text-rose-700 ring-rose-200/50';
      case 'Mesero': return 'bg-sky-50 text-sky-700 ring-sky-200/50';
      case 'Cajero': return 'bg-emerald-50 text-emerald-700 ring-emerald-200/50';
      case 'Administrador': return 'bg-indigo-50 text-indigo-700 ring-indigo-200/50';
    }
  };

  return (
    <div id="staff-tab-container" className="space-y-6 font-sans">
      {/* SECTOR SWITCH */}
      <div className="flex flex-col sm:flex-row justify-between items-center bg-white p-4 rounded-xl border border-slate-200 gap-4 shadow-3xs">
        <div className="flex gap-2">
          <button
            onClick={() => setSubTab('personal')}
            className={`px-4 py-2 text-xs font-bold rounded-lg transition-all cursor-pointer ${
              subTab === 'personal'
                ? 'bg-slate-900 text-white shadow-xs'
                : 'bg-slate-50 text-slate-500 hover:bg-slate-100'
            }`}
          >
            Directorio del Personal
          </button>
          <button
            onClick={() => setSubTab('horarios')}
            className={`px-4 py-2 text-xs font-bold rounded-lg transition-all cursor-pointer ${
              subTab === 'horarios'
                ? 'bg-slate-900 text-white shadow-xs'
                : 'bg-slate-50 text-slate-500 hover:bg-slate-100'
            }`}
          >
            Turnos y Horarios Semanales
          </button>
        </div>

        {subTab === 'personal' ? (
          <button
            onClick={() => setShowAddStaffForm(!showAddStaffForm)}
            className="px-3.5 py-2 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs rounded-lg flex items-center gap-1 shrink-0 shadow-xs cursor-pointer"
          >
            <Plus className="w-4 h-4 text-emerald-400" /> Registrar Empleado
          </button>
        ) : (
          <button
            onClick={() => setShowAddShiftForm(!showAddShiftForm)}
            className="px-3.5 py-2 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs rounded-lg flex items-center gap-1 shrink-0 shadow-xs cursor-pointer"
          >
            <Plus className="w-4 h-4 text-emerald-400" /> Asignar Turno / Horario
          </button>
        )}
      </div>

      <AnimatePresence mode="wait">
        {/* SUBTAB 1. TEAM DIRECTORY SUMMARY CARD GRID */}
        {subTab === 'personal' && (
          <motion.div
            key="personal-sector"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="space-y-6"
          >
            {/* INLINE NEW EMPLOYEE REGISTRATION FORM */}
            {showAddStaffForm && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                className="bg-slate-50 border border-slate-200 rounded-xl p-6"
              >
                <form onSubmit={handleCreateStaff} className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <div className="md:col-span-2">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider font-mono block mb-1">Nombre Completo</label>
                    <input
                      type="text"
                      placeholder="p. ej. Chef Juan Antonio..."
                      value={newStaffName}
                      onChange={(e) => setNewStaffName(e.target.value)}
                      className="w-full p-2 bg-white border border-slate-200 rounded-lg text-xs font-semibold focus:ring-1 focus:ring-slate-900 focus:outline-none"
                      required
                    />
                  </div>

                  <div>
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider font-mono block mb-1">Rol / Puesto</label>
                    <select
                      value={newStaffRole}
                      onChange={(e: any) => setNewStaffRole(e.target.value)}
                      className="w-full p-2 bg-white border border-slate-200 rounded-lg text-xs font-bold focus:outline-none"
                    >
                      <option value="Chef">Chef / Cocinero</option>
                      <option value="Mesero">Mesero / Camarero</option>
                      <option value="Cajero">Cajero</option>
                      <option value="Administrador">Administrador</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider font-mono block mb-1">Teléfono</label>
                    <input
                      type="text"
                      placeholder="+34 600-000-000..."
                      value={newStaffPhone}
                      onChange={(e) => setNewStaffPhone(e.target.value)}
                      className="w-full p-2 bg-white border border-slate-200 rounded-lg text-xs font-semibold focus:ring-1 focus:ring-slate-900 focus:outline-none"
                    />
                  </div>

                  <div className="md:col-span-1">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider font-mono block mb-1">Correo Electrónico</label>
                    <input
                      type="email"
                      placeholder="correo@restaurante.com..."
                      value={newStaffEmail}
                      onChange={(e) => setNewStaffEmail(e.target.value)}
                      className="w-full p-2 bg-white border border-slate-200 rounded-lg text-xs font-semibold focus:ring-1 focus:ring-slate-900 focus:outline-none"
                    />
                  </div>

                  <div className="md:col-span-1">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider font-mono block mb-1">PIN Acceso (4 Dígitos)</label>
                    <input
                      type="text"
                      maxLength={4}
                      placeholder="Ej. 1234 (opcional)"
                      value={newStaffPin}
                      onChange={(e) => setNewStaffPin(e.target.value.replace(/\D/g, ''))}
                      className="w-full p-2 bg-white border border-slate-200 rounded-lg text-xs font-mono font-bold text-center focus:ring-1 focus:ring-slate-900 focus:outline-none"
                    />
                  </div>

                  <div className="md:col-span-2 flex justify-end gap-2 items-end">
                    <button
                      type="button"
                      onClick={() => setShowAddStaffForm(false)}
                      className="px-4 py-2 bg-white border border-slate-200 text-slate-600 text-xs font-semibold rounded-lg cursor-pointer"
                    >
                      Cancelar
                    </button>
                    <button
                      type="submit"
                      className="px-5 py-2 bg-slate-900 text-white hover:bg-slate-800 text-xs font-bold rounded-lg cursor-pointer"
                    >
                      Dar de Alta Empleado
                    </button>
                  </div>
                </form>
              </motion.div>
            )}

            {/* EMPLOYEE CARDS BAR */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {staff.map((emp) => (
                <div
                  key={emp.id}
                  className={`bg-white border text-left p-5 rounded-xl flex flex-col justify-between shadow-3xs transition-all relative ${
                    emp.active ? 'border-slate-200 hover:border-slate-300' : 'border-slate-150 opacity-60 bg-slate-50/50'
                  }`}
                >
                  <div className="space-y-4">
                    {/* Header: Circle Avatar + Role Banner */}
                    <div className="flex justify-between items-start">
                      <div className="flex items-center gap-3">
                        <div className={`h-10 w-10 rounded-full font-extrabold flex items-center justify-center text-xs ring-1 font-display uppercase ${getRandomBg(emp.role)}`}>
                          {emp.name.split(' ').map((n) => n[0]).slice(0, 2).join('')}
                        </div>
                        <div>
                          <p className="font-extrabold text-slate-950 font-display text-sm">{emp.name}</p>
                          <span className="text-[10px] text-slate-400 font-mono">#{emp.id}</span>
                        </div>
                      </div>
                    </div>

                    {/* Role details */}
                    <div className="space-y-1.5 text-xs text-slate-500">
                      <div className="flex items-center gap-1.5">
                        <Shield className="w-3.5 h-3.5 text-emerald-500" />
                        <span className="font-bold text-slate-800">{emp.role}</span>
                      </div>
                      <div className="flex items-center gap-1.5 font-mono text-[11px]">
                        <Phone className="w-3.5 h-3.5 text-slate-400" />
                        <span>{emp.phone}</span>
                      </div>
                      <div className="flex items-center gap-1.5 text-[11px] truncate">
                        <Mail className="w-3.5 h-3.5 text-slate-400" />
                        <span className="truncate">{emp.email}</span>
                      </div>
                      <div className="flex items-center gap-1.5 text-[11px] font-mono border-t border-slate-100 pt-1.5 mt-1.5">
                        <span className="font-bold text-slate-400 whitespace-nowrap">PIN de Acceso:</span>
                        <span className="text-slate-800 font-extrabold bg-slate-100 border border-slate-200 px-1.5 py-0.5 rounded text-[10px] tracking-wider select-all">
                          {emp.pin || '---'}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Actions Footer */}
                  <div className="border-t border-slate-100 pt-3 mt-4 flex justify-between items-center text-xs">
                    <span className="flex items-center gap-1 font-bold">
                      <span className={`w-2 h-2 rounded-full ${emp.active ? 'bg-emerald-500' : 'bg-rose-500'}`}></span>
                      {emp.active ? 'Activo' : 'Inactivo'}
                    </span>
                    <button
                      type="button"
                      onClick={() => onChangeStaffStatus(emp.id, !emp.active)}
                      className={`px-3 py-1 font-bold text-[10px] rounded-md tracking-wider border cursor-pointer transition-all ${
                        emp.active
                          ? 'bg-rose-50 text-rose-700 border-rose-100 hover:bg-rose-100'
                          : 'bg-emerald-50 text-emerald-700 border-emerald-100 hover:bg-emerald-100'
                      }`}
                    >
                      {emp.active ? 'Suspender' : 'Reactivar'}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        )}

        {/* SUBTAB 2 WEEKLY SHIFTS CALENDAR GRID ROSTER */}
        {subTab === 'horarios' && (
          <motion.div
            key="schedules-sector"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="space-y-6"
          >
            {/* INLINE ASSIGN SHIFT FORM */}
            {showAddShiftForm && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                className="bg-slate-50 border border-slate-200 rounded-xl p-6"
              >
                <form onSubmit={handleCreateShift} className="grid grid-cols-1 md:grid-cols-5 gap-4">
                  <div>
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider font-mono block mb-1">Nombre del Personal</label>
                    <select
                      value={scheduledEmployeeId}
                      onChange={(e) => setScheduledEmployeeId(e.target.value)}
                      className="w-full p-2 bg-white border border-slate-200 rounded-lg text-xs font-semibold focus:ring-1 focus:ring-slate-900"
                    >
                      <option value="">Selecciona Personal...</option>
                      {staff
                        .filter((s) => s.active)
                        .map((s) => (
                          <option key={s.id} value={s.id}>
                            {s.name} ({s.role})
                          </option>
                        ))}
                    </select>
                  </div>

                  <div>
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider font-mono block mb-1">Día de la Semana</label>
                    <select
                      value={scheduledDay}
                      onChange={(e: any) => setScheduledDay(e.target.value)}
                      className="w-full p-2 bg-white border border-slate-200 rounded-lg text-xs font-bold"
                    >
                      {DAYS_OF_WEEK.map((d) => (
                        <option key={d} value={d}>
                          {d}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider font-mono block mb-1">Hora Inicio</label>
                    <input
                      type="time"
                      value={scheduledStart}
                      onChange={(e) => setScheduledStart(e.target.value)}
                      className="w-full p-2 bg-white border border-slate-200 rounded-lg text-xs font-mono font-semibold focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider font-mono block mb-1">Hora Salida</label>
                    <input
                      type="time"
                      value={scheduledEnd}
                      onChange={(e) => setScheduledEnd(e.target.value)}
                      className="w-full p-2 bg-white border border-slate-200 rounded-lg text-xs font-mono font-semibold focus:outline-none"
                    />
                  </div>

                  <div className="flex items-end gap-2 justify-end">
                    <button
                      type="button"
                      onClick={() => setShowAddShiftForm(false)}
                      className="px-3 py-2 bg-white border border-slate-200 text-slate-600 text-xs font-semibold rounded-lg cursor-pointer animate-fade"
                    >
                      Cerrar
                    </button>
                    <button
                      type="submit"
                      className="px-4 py-2 bg-slate-900 text-white text-xs font-extrabold rounded-lg hover:bg-slate-800 cursor-pointer"
                    >
                      Asignar Roster
                    </button>
                  </div>
                </form>
              </motion.div>
            )}

            {/* SEVEN-DAY TIMELINE GRID */}
            <div className="grid grid-cols-1 md:grid-cols-7 gap-4">
              {DAYS_OF_WEEK.map((day) => {
                const dayShifts = schedules.filter((sc) => sc.dayOfWeek === day);

                return (
                  <div key={day} className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col space-y-3 min-h-[350px]">
                    {/* Day Title */}
                    <div className="border-b border-slate-100 pb-2 text-center">
                      <span className="font-extrabold text-sm text-slate-905 tracking-wide uppercase inline-block block font-display">{day}</span>
                      <span className="text-[10px] font-bold text-slate-400 mt-0.5 inline-block font-mono">
                        {dayShifts.length} {dayShifts.length === 1 ? 'Turno' : 'Turnos'}
                      </span>
                    </div>

                    {/* Shifts for this specific day */}
                    <div className="space-y-3 flex-1 overflow-y-auto">
                      {dayShifts.length === 0 ? (
                        <div className="h-full py-12 flex flex-col items-center justify-center text-center text-slate-300 select-none">
                          <Clock className="w-5 h-5 text-slate-250 animate-pulse" />
                          <p className="text-[10px] font-bold tracking-wide mt-1 uppercase font-mono">S/ Turnos</p>
                        </div>
                      ) : (
                        dayShifts.map((sc) => {
                          const emp = staff.find((st) => st.id === sc.employeeId);
                          const roleLabel = emp ? emp.role : 'Staff';

                          return (
                            <div
                              key={sc.id}
                              className="bg-slate-50 border border-slate-150 rounded-lg p-3 space-y-1.5 text-xs hover:border-slate-250 transition group relative"
                            >
                              <div className="flex justify-between items-start">
                                <div>
                                  <p className="font-extrabold text-slate-900 leading-tight">
                                    {sc.employeeName.split(' ')[0]} {sc.employeeName.split(' ')[1]?.[0] || ''}.
                                  </p>
                                  <span className={`text-[9px] font-bold uppercase tracking-wider px-1 inline-block mt-1 rounded border ${getRandomBg(roleLabel as Role)}`}>
                                    {roleLabel}
                                  </span>
                                </div>
                                <button
                                  type="button"
                                  onClick={() => onDeleteSchedule(sc.id)}
                                  className="text-slate-300 hover:text-rose-600 focus:text-rose-600 transition cursor-pointer"
                                  title="Quitar turno"
                                >
                                  <Trash2 className="w-3 h-3" />
                                </button>
                              </div>

                              <div className="flex items-center gap-1 font-mono text-[10px] text-slate-550 pt-0.5">
                                <Clock className="w-3 h-3 text-slate-440 inline-block" />
                                <span>{sc.startTime} - {sc.endTime}</span>
                              </div>
                            </div>
                          );
                        })
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
