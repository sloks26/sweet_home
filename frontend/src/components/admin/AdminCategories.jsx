import React, { useState, useEffect } from 'react';
import { Plus, FolderTree, Layers, Sparkles } from 'lucide-react';
import Button from '../ui/Button';
import Modal from '../ui/Modal';
import AdminCategoryModal from './subcomponents/AdminCategoryModal';
import AdminCategoryRow from './subcomponents/AdminCategoryRow';

export const AdminCategories = () => {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  // Modal Categoría
  const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);

  // Acordeón de subcategorías desplegadas
  const [expandedCatId, setExpandedCatId] = useState(null);

  // Estado para agregar subcategoría
  const [newSubcatName, setNewSubcatName] = useState('');
  const [addingSubcatFor, setAddingSubcatFor] = useState(null);

  // Confirmación segura de eliminación (compatible con Safari iOS/iPadOS)
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const fetchCategories = () => {
    setLoading(true);
    fetch('/api/admin/categories', { credentials: 'include' })
      .then((res) => res.json())
      .then((res) => {
        if (res.success) setCategories(res.data);
      })
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  const openCreateModal = () => {
    setEditingCategory(null);
    setIsCategoryModalOpen(true);
  };

  const openEditModal = (cat) => {
    setEditingCategory(cat);
    setIsCategoryModalOpen(true);
  };

  const handleDeleteCategory = (id, catName) => {
    setDeleteTarget({ kind: 'category', id, name: catName || 'esta categoría' });
  };

  const handleMoveOrder = async (index, direction) => {
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= categories.length) return;

    const newCategories = [...categories];
    const temp = newCategories[index];
    newCategories[index] = newCategories[targetIndex];
    newCategories[targetIndex] = temp;

    setCategories(newCategories);

    try {
      const orderedIds = newCategories.map((c) => c.id);
      await fetch('/api/admin/categories/reorder', {
        method: 'PUT',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ orderedIds })
      });
    } catch (err) {
      console.error(err);
      fetchCategories();
    }
  };

  const handleAddSubcategory = async (catId) => {
    if (!newSubcatName.trim()) return;

    try {
      const res = await fetch(`/api/admin/categories/${catId}/subcategories`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: newSubcatName.trim() })
      });
      const data = await res.json();

      if (res.ok && data.success) {
        setNewSubcatName('');
        setAddingSubcatFor(null);
        fetchCategories();
      } else {
        alert((data && data.message) ? data.message : 'Error al crear subcategoría');
      }
    } catch (err) {
      console.error(err);
      alert('Error de conexión al crear la subcategoría');
    }
  };

  const handleDeleteSubcategory = (subId, subName) => {
    setDeleteTarget({ kind: 'subcategory', id: subId, name: subName || 'esta subcategoría' });
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget || !deleteTarget.id) return;
    setIsDeleting(true);
    const endpoint =
      deleteTarget.kind === 'category'
        ? `/api/admin/categories/${encodeURIComponent(deleteTarget.id)}`
        : `/api/admin/subcategories/${encodeURIComponent(deleteTarget.id)}`;

    try {
      const res = await fetch(endpoint, {
        method: 'DELETE',
        credentials: 'include',
        headers: { Accept: 'application/json' }
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setDeleteTarget(null);
        fetchCategories();
      } else {
        alert((data && data.message) ? data.message : 'Error al eliminar');
      }
    } catch (err) {
      console.error(err);
      alert('Error de conexión al eliminar');
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Encabezado Ejecutivo */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#1E1036] via-[#150A26] to-[#11071F] border border-white/[0.08] border-t-gold-DEFAULT/35 p-5 sm:p-7 shadow-[0_18px_45px_-12px_rgba(0,0,0,0.7)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-gold-DEFAULT/15 border border-gold-DEFAULT/35 text-gold-bright text-xs font-semibold mb-1">
            <FolderTree className="w-3.5 h-3.5" />
            <span>Estructura del Catálogo de la Tienda</span>
          </div>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-text-primary">
            Categorías y Subcategorías
          </h1>
          <p className="text-xs sm:text-sm text-text-secondary max-w-2xl">
            Aquí administras los departamentos del menú principal de tu tienda y las subcategorías
            internas donde se clasifican tus productos.
          </p>
        </div>

        <Button variant="primary" size="md" icon={Plus} onClick={openCreateModal}>
          Nueva Categoría
        </Button>
      </div>

      {/* Guía Visual Rápida de 3 Pasos para que sea 100% intuitivo */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
        <div className="p-4 rounded-2xl bg-[#140A24]/90 border border-white/[0.07] border-l-2 border-l-gold-DEFAULT flex items-start gap-3">
          <div className="p-2 rounded-xl bg-gold-DEFAULT/15 text-gold-bright shrink-0">
            <FolderTree className="w-4 h-4" />
          </div>
          <div className="text-xs space-y-0.5">
            <p className="font-bold text-text-primary">1. ¿Qué es una Categoría?</p>
            <p className="text-text-secondary leading-relaxed">
              Son los departamentos del menú principal de la web (ej. <em>Hogar, Moda, Perfumes</em>
              ). Usa las flechas <strong>↑ ↓</strong> para elegir cuál sale de primero.
            </p>
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-[#140A24]/90 border border-white/[0.07] border-l-2 border-l-emerald-400 flex items-start gap-3">
          <div className="p-2 rounded-xl bg-emerald-500/15 text-emerald-300 shrink-0">
            <Layers className="w-4 h-4" />
          </div>
          <div className="text-xs space-y-0.5">
            <p className="font-bold text-text-primary">2. ¿Qué son las Subcategorías?</p>
            <p className="text-text-secondary leading-relaxed">
              Son las divisiones dentro de cada categoría (ej. dentro de <em>Hogar</em> están{' '}
              <em>Cocina, Sala, Dormitorio</em>) para que el cliente filtre rápido.
            </p>
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-[#140A24]/90 border border-white/[0.07] border-l-2 border-l-sky-400 flex items-start gap-3">
          <div className="p-2 rounded-xl bg-sky-500/15 text-sky-300 shrink-0">
            <Sparkles className="w-4 h-4" />
          </div>
          <div className="text-xs space-y-0.5">
            <p className="font-bold text-text-primary">3. ¿Cómo agrego productos?</p>
            <p className="text-text-secondary leading-relaxed">
              Aquí creas los nombres de las secciones. Luego en la pestaña{' '}
              <strong className="text-gold-light">Productos</strong> eliges en cuál Categoría y
              Subcategoría va cada artículo.
            </p>
          </div>
        </div>
      </div>

      {/* Lista de Categorías con Reordenamiento y Subcategorías */}
      <div className="space-y-4">
        {loading ? (
          <div className="p-8 text-center text-text-muted text-xs">
            Cargando departamentos y categorías...
          </div>
        ) : categories.length === 0 ? (
          <div className="p-8 text-center text-text-muted text-xs">
            No hay categorías registradas.
          </div>
        ) : (
          categories.map((cat, index) => (
            <AdminCategoryRow
              key={cat.id}
              cat={cat}
              index={index}
              totalCount={categories.length}
              isExpanded={expandedCatId === cat.id}
              onToggleExpand={() => setExpandedCatId(expandedCatId === cat.id ? null : cat.id)}
              onMoveOrder={handleMoveOrder}
              onEdit={openEditModal}
              onDelete={handleDeleteCategory}
              addingSubcatFor={addingSubcatFor}
              setAddingSubcatFor={setAddingSubcatFor}
              newSubcatName={newSubcatName}
              setNewSubcatName={setNewSubcatName}
              onAddSubcategory={handleAddSubcategory}
              onDeleteSubcategory={handleDeleteSubcategory}
            />
          ))
        )}
      </div>

      {/* MODAL CREAR / EDITAR CATEGORÍA */}
      <AdminCategoryModal
        isOpen={isCategoryModalOpen}
        onClose={() => setIsCategoryModalOpen(false)}
        editingCategory={editingCategory}
        onSaveSuccess={fetchCategories}
      />

      {/* MODAL DE CONFIRMACIÓN COMPATIBLE CON SAFARI iOS/iPadOS */}
      <Modal
        isOpen={Boolean(deleteTarget)}
        onClose={() => !isDeleting && setDeleteTarget(null)}
        title={deleteTarget?.kind === 'category' ? '¿Eliminar Categoría?' : '¿Eliminar Subcategoría?'}
        subtitle={deleteTarget ? `Elemento: ${deleteTarget.name}` : 'Confirmación requerida'}
      >
        <div
          className="space-y-4 pb-2"
          style={{ paddingBottom: 'calc(0.5rem + env(safe-area-inset-bottom, 0px))' }}
        >
          <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-xs text-rose-200 leading-relaxed">
            {deleteTarget?.kind === 'category'
              ? '¿Segura(o) que deseas eliminar esta categoría permanentemente?'
              : '¿Segura(o) que deseas eliminar esta subcategoría? Los productos asociados conservarán su categoría principal.'}
          </div>
          <div className="flex items-center justify-end gap-3 pt-3 border-t border-night-700">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setDeleteTarget(null)}
              disabled={isDeleting}
            >
              Cancelar
            </Button>
            <button
              type="button"
              onClick={handleConfirmDelete}
              disabled={isDeleting}
              style={{
                touchAction: 'manipulation',
                WebkitTapHighlightColor: 'transparent',
                cursor: 'pointer'
              }}
              className="px-4 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold transition-all shadow-md shadow-rose-900/30 disabled:opacity-50 min-h-[44px] cursor-pointer"
            >
              {isDeleting ? 'Eliminando...' : 'Sí, Eliminar'}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default AdminCategories;
