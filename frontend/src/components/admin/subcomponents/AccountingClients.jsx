import React, { useState } from 'react';
import { Plus } from 'lucide-react';
import Button from '../../ui/Button';
import ApartadosTable from './ApartadosTable';
import ContraEntregaTable from './ContraEntregaTable';
import {
  CreateClientModal,
  AddPaymentModal,
  ConfirmDeleteClientModal,
  EditClientModal
} from './AccountingClientModals';

export const AccountingClients = ({ layaways = [], onRefresh }) => {
  const [filterMode, setFilterMode] = useState('both'); // 'both' | 'apartados' | 'contra_entrega'
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [createType, setCreateType] = useState('APARTADO');
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  const [selectedLayaway, setSelectedLayaway] = useState(null);
  const [paymentAmount, setPaymentAmount] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [clientToDelete, setClientToDelete] = useState(null);

  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [clientToEdit, setClientToEdit] = useState(null);
  const [editFormState, setEditFormState] = useState(null);

  const [formState, setFormState] = useState({
    name: '',
    phone: '',
    details: '',
    total: '',
    initialPaid: '',
    dueDate: '',
    notes: ''
  });

  const apartados = layaways.filter((l) => l.type === 'APARTADO');
  const contraEntrega = layaways.filter((l) => l.type === 'CONTRA_ENTREGA');

  const pendingApartadosSaldo = apartados.reduce(
    (sum, l) => sum + (l.status !== 'COMPLETED' ? l.remainingAmount || 0 : 0),
    0
  );
  const pendingContraEntregaSaldo = contraEntrega.reduce(
    (sum, l) => sum + (l.status !== 'COMPLETED' ? l.totalAmount || 0 : 0),
    0
  );

  const openCreateModal = (type) => {
    setCreateType(type);
    setFormState({
      name: '',
      phone: '',
      details: '',
      total: '',
      initialPaid: '',
      dueDate: new Date().toISOString().split('T')[0],
      notes: ''
    });
    setIsCreateModalOpen(true);
  };

  const handleCreateRecord = async (e) => {
    e.preventDefault();
    if (!formState.name || !formState.phone || !formState.total) return;

    setIsSubmitting(true);
    try {
      const res = await fetch('/api/admin/layaways', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerName: formState.name,
          customerPhone: formState.phone,
          productDetails: formState.details || 'Artículos varios',
          totalAmount: parseFloat(formState.total),
          paidAmount: parseFloat(formState.initialPaid) || 0,
          type: createType,
          dueDate: formState.dueDate || null,
          notes: formState.notes || null
        })
      });
      const data = await res.json();
      if (data.success) {
        setIsCreateModalOpen(false);
        if (onRefresh) onRefresh();
      } else {
        alert(data.message || 'Error al guardar');
      }
    } catch (err) {
      console.error(err);
      alert('Error de conexión');
    } finally {
      setIsSubmitting(false);
    }
  };

  const openAddPaymentModal = (layaway) => {
    setSelectedLayaway(layaway);
    setPaymentAmount('');
    setIsPaymentModalOpen(true);
  };

  const handleAddPayment = async (e) => {
    e.preventDefault();
    if (!selectedLayaway || !paymentAmount || Number(paymentAmount) <= 0) return;

    setIsSubmitting(true);
    try {
      const res = await fetch(`/api/admin/layaways/${selectedLayaway.id}`, {
        method: 'PUT',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ addPayment: parseFloat(paymentAmount) })
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setIsPaymentModalOpen(false);
        if (onRefresh) onRefresh();
      } else {
        alert(data.message || 'Error al abonar');
      }
    } catch (err) {
      console.error(err);
      alert('Error de conexión');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleMarkAsCompleted = async (item) => {
    try {
      const res = await fetch(`/api/admin/layaways/${item.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'COMPLETED', paidAmount: item.totalAmount })
      });
      const data = await res.json();
      if (data.success && onRefresh) onRefresh();
    } catch (err) {
      console.error(err);
    }
  };

  const openEditModal = (item) => {
    setClientToEdit(item);
    const formattedDate = item.dueDate
      ? new Date(item.dueDate).toISOString().split('T')[0]
      : '';
    setEditFormState({
      id: item.id,
      name: item.customerName || '',
      phone: item.customerPhone || '',
      details: item.productDetails || '',
      total: item.totalAmount || '',
      paidAmount: item.paidAmount !== undefined ? item.paidAmount : (item.status === 'COMPLETED' ? item.totalAmount : 0),
      dueDate: formattedDate,
      type: item.type || 'CONTRA_ENTREGA',
      status: item.status || 'ACTIVE',
      notes: item.notes || ''
    });
    setIsEditModalOpen(true);
  };

  const handleUpdateRecord = async (e) => {
    e.preventDefault();
    if (!editFormState || !editFormState.name || !editFormState.phone || !editFormState.total) return;

    setIsSubmitting(true);
    try {
      const totalNum = parseFloat(editFormState.total);
      const paidNum =
        editFormState.status === 'COMPLETED'
          ? totalNum
          : parseFloat(editFormState.paidAmount) || 0;

      const res = await fetch(`/api/admin/layaways/${editFormState.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerName: editFormState.name,
          customerPhone: editFormState.phone,
          productDetails: editFormState.details,
          totalAmount: totalNum,
          paidAmount: paidNum,
          type: editFormState.type,
          status: editFormState.status,
          dueDate: editFormState.dueDate || null,
          notes: editFormState.notes || null
        })
      });
      const data = await res.json();
      if (data.success) {
        setIsEditModalOpen(false);
        setClientToEdit(null);
        if (onRefresh) onRefresh();
      } else {
        alert(data.message || 'Error al actualizar registro');
      }
    } catch (err) {
      console.error(err);
      alert('Error de conexión al actualizar');
    } finally {
      setIsSubmitting(false);
    }
  };

  const openDeleteModal = (id) => {
    try {
      if (!id) {
        alert('Identificador de registro no válido.');
        return;
      }
      const target = (layaways || []).find((l) => l && l.id === id);
      const name = (target && target.customerName) ? target.customerName : 'este registro';
      setClientToDelete({ id: id, name: name });
      setIsDeleteModalOpen(true);
    } catch (err) {
      console.error(err);
      alert('Error abriendo confirmación: ' + (err.message || err));
    }
  };

  const handleConfirmDelete = async () => {
    if (!clientToDelete || !clientToDelete.id) return;
    setIsSubmitting(true);
    try {
      const res = await fetch('/api/admin/layaways/' + encodeURIComponent(clientToDelete.id), {
        method: 'DELETE',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        }
      });
      if (!res.ok) {
        const errText = await res.text();
        let errMsg = 'Error del servidor (' + res.status + ')';
        try {
          const errJson = JSON.parse(errText);
          if (errJson && errJson.message) errMsg = errJson.message;
        } catch (_) {}
        throw new Error(errMsg);
      }
      const data = await res.json();
      if (data && data.success) {
        setIsDeleteModalOpen(false);
        setClientToDelete(null);
        if (onRefresh) onRefresh();
      } else {
        alert((data && data.message) ? data.message : 'Error al eliminar registro');
      }
    } catch (err) {
      console.error(err);
      alert('No se pudo eliminar el registro: ' + (err.message || err));
    } finally {
      setIsSubmitting(false);
    }
  };

  const formatCleanPhone = (phone) => {
    const digits = (phone || '').replace(/\D/g, '');
    return digits.length === 8 ? `506${digits}` : digits;
  };

  const getApartadoWhatsAppLink = (item) => {
    const phone = formatCleanPhone(item.customerPhone);
    const msg = `¡Hola ${item.customerName}! 💕 Te saludamos de Sweet Home & Boutique CR ✨. Te recordamos tu apartado de "${item.productDetails}". Tienes un saldo de ₡${(item.remainingAmount || 0).toLocaleString('es-CR')}. Puedes abonar por SINPE Móvil al 6465-6625 (Maureen Sanchez). ¡Estamos a tu orden! 🌸`;
    return `https://wa.me/${phone}?text=${encodeURIComponent(msg)}`;
  };

  const getContraEntregaWhatsAppLink = (item) => {
    const phone = formatCleanPhone(item.customerPhone);
    const msg = `¡Hola ${item.customerName}! 💕 Te saludamos de Sweet Home & Boutique CR ✨. Tu pedido contra entrega de "${item.productDetails}" por ₡${(item.totalAmount || 0).toLocaleString('es-CR')} está listo. ¿Nos confirmas para coordinar la entrega? ¡Muchas gracias! 🌸`;
    return `https://wa.me/${phone}?text=${encodeURIComponent(msg)}`;
  };

  return (
    <div className="space-y-6">
      {/* BARRA SUPERIOR DE CONTROL */}
      <div className="p-5 sm:p-6 rounded-2xl bg-gradient-to-r from-[#180C2C] via-[#130922] to-[#180C2C] border border-white/[0.07] border-t-gold-DEFAULT/35 shadow-[0_12px_32px_-8px_rgba(0,0,0,0.55)] flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h3 className="font-serif text-lg sm:text-xl font-bold text-text-primary">
            Cartera de Clientes CRM: A Pagos y Contra Entrega
          </h3>
          <p className="text-xs text-text-secondary mt-0.5">
            Ambas listas visibles simultáneamente en pantalla para gestionar apartados, abonos y
            entregas con recordatorio directo a WhatsApp.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* Selector de Vista: Ver Ambos | Solo Apartados | Solo Contra Entrega */}
          <div className="flex rounded-xl bg-[#0A0412] p-1 border border-white/[0.07] text-xs shadow-inner">
            <button
              type="button"
              onClick={() => setFilterMode('both')}
              className={`px-3 py-1.5 rounded-lg font-medium transition-all cursor-pointer ${
                filterMode === 'both'
                  ? 'bg-gradient-to-r from-amber-300 to-amber-500 text-slate-950 font-bold shadow-sm'
                  : 'text-text-secondary hover:text-white'
              }`}
            >
              Ver Ambos
            </button>
            <button
              type="button"
              onClick={() => setFilterMode('apartados')}
              className={`px-3 py-1.5 rounded-lg font-medium transition-all cursor-pointer ${
                filterMode === 'apartados'
                  ? 'bg-amber-500 text-night-950 font-bold shadow-sm'
                  : 'text-text-secondary hover:text-white'
              }`}
            >
              A Pagos ({apartados.length})
            </button>
            <button
              type="button"
              onClick={() => setFilterMode('contra_entrega')}
              className={`px-3 py-1.5 rounded-lg font-medium transition-all cursor-pointer ${
                filterMode === 'contra_entrega'
                  ? 'bg-sky-500 text-white font-bold shadow-sm'
                  : 'text-text-secondary hover:text-white'
              }`}
            >
              Contra Entrega ({contraEntrega.length})
            </button>
          </div>

          {/* Botones Rápidos de Nuevo Registro */}
          <div className="flex items-center gap-2">
            <Button
              variant="primary"
              size="sm"
              icon={Plus}
              onClick={() => openCreateModal('APARTADO')}
            >
              + Apartado
            </Button>
            <Button
              variant="outline"
              size="sm"
              icon={Plus}
              onClick={() => openCreateModal('CONTRA_ENTREGA')}
              className="bg-sky-500/10 border-sky-400/40 text-sky-300 hover:bg-sky-500/20"
            >
              + Contra Entrega
            </Button>
          </div>
        </div>
      </div>

      {/* SECCIÓN 1: CLIENTES A PAGOS / APARTADOS */}
      {(filterMode === 'both' || filterMode === 'apartados') && (
        <ApartadosTable
          apartados={apartados}
          pendingSaldo={pendingApartadosSaldo}
          onOpenCreate={() => openCreateModal('APARTADO')}
          onOpenPayment={openAddPaymentModal}
          onEdit={openEditModal}
          onDelete={openDeleteModal}
          formatCleanPhone={formatCleanPhone}
          getWhatsAppLink={getApartadoWhatsAppLink}
        />
      )}

      {/* SECCIÓN 2: PEDIDOS CONTRA ENTREGA */}
      {(filterMode === 'both' || filterMode === 'contra_entrega') && (
        <ContraEntregaTable
          contraEntrega={contraEntrega}
          pendingSaldo={pendingContraEntregaSaldo}
          onOpenCreate={() => openCreateModal('CONTRA_ENTREGA')}
          onMarkAsCompleted={handleMarkAsCompleted}
          onEdit={openEditModal}
          onDelete={openDeleteModal}
          formatCleanPhone={formatCleanPhone}
          getWhatsAppLink={getContraEntregaWhatsAppLink}
        />
      )}

      {/* MODALES REUTILIZABLES */}
      <CreateClientModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        createType={createType}
        onSubmit={handleCreateRecord}
        isSubmitting={isSubmitting}
        formState={formState}
        setFormState={setFormState}
      />

      <EditClientModal
        isOpen={isEditModalOpen}
        onClose={() => {
          setIsEditModalOpen(false);
          setClientToEdit(null);
        }}
        onSubmit={handleUpdateRecord}
        isSubmitting={isSubmitting}
        formState={editFormState}
        setFormState={setEditFormState}
      />

      <AddPaymentModal
        isOpen={isPaymentModalOpen}
        onClose={() => setIsPaymentModalOpen(false)}
        selectedLayaway={selectedLayaway}
        paymentAmount={paymentAmount}
        setPaymentAmount={setPaymentAmount}
        onSubmit={handleAddPayment}
        isSubmitting={isSubmitting}
      />

      <ConfirmDeleteClientModal
        isOpen={isDeleteModalOpen}
        onClose={() => {
          setIsDeleteModalOpen(false);
          setClientToDelete(null);
        }}
        onConfirm={handleConfirmDelete}
        clientName={(clientToDelete && clientToDelete.name) ? clientToDelete.name : ''}
        isSubmitting={isSubmitting}
      />
    </div>
  );
};

export default AccountingClients;
