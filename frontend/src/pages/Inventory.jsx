import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { FiAlertTriangle, FiPlus, FiEdit2, FiTrash2, FiRotateCw, FiArrowLeft, FiX, FiCheckCircle } from 'react-icons/fi';
import { alertAPI, adjustmentAPI, transferAPI, productAPI } from '../services/api';
import LanguageSwitcher from '../components/LanguageSwitcher';
import ConfirmDialog from '../components/ConfirmDialog';
import { getApiErrorMessage } from '../utils/errors';

const FormModal = ({ title, onSave, onClose, children, submitLabel, cancelLabel }) => (
  <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
    <div className="bg-white rounded-xl shadow-2xl max-w-md w-full p-6">
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-xl font-bold text-gray-900">{title}</h3>
        <button onClick={onClose} className="text-gray-600 hover:text-gray-900">
          <FiX size={24} />
        </button>
      </div>
      <div className="space-y-4">{children}</div>
      <div className="flex gap-3 pt-4 border-t mt-6">
        <button onClick={onClose} className="flex-1 bg-gray-300 hover:bg-gray-400 text-gray-800 py-2 rounded-lg font-bold">
          {cancelLabel}
        </button>
        <button onClick={onSave} className="flex-1 bg-blue-600 hover:bg-blue-700 text-white py-2 rounded-lg font-bold">
          {submitLabel}
        </button>
      </div>
    </div>
  </div>
);

const Inventory = () => {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('alerts');
  const [alerts, setAlerts] = useState([]);
  const [adjustments, setAdjustments] = useState([]);
  const [transfers, setTransfers] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [message, setMessage] = useState({ type: '', text: '' });
  const [confirmDialog, setConfirmDialog] = useState({
    open: false,
    message: '',
    onConfirm: null,
  });

  const [alertForm, setAlertForm] = useState({
    product_id: '',
    minimum_level: '',
    maximum_level: '',
    reorder_quantity: '',
  });

  const [adjustmentForm, setAdjustmentForm] = useState({
    product_id: '',
    adjustment_type: 'increase',
    quantity_changed: '',
    reason: 'manual_adjustment',
  });

  const [transferForm, setTransferForm] = useState({
    product_id: '',
    from_location: '',
    to_location: '',
    quantity: '',
    transfer_reason: 'other',
  });

  const adjustmentReasons = ['damaged', 'loss', 'return', 'expired', 'physical_inventory', 'manual_adjustment', 'correction'];
  const transferReasons = ['rebalance', 'store_opening', 'store_closing', 'seasonal', 'customer_request', 'other'];

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      try {
        const productsRes = await productAPI.getAll();
        setProducts(productsRes.data.data);

        if (activeTab === 'alerts') {
          loadAlerts();
        } else if (activeTab === 'adjustments') {
          loadAdjustments();
        } else if (activeTab === 'transfers') {
          loadTransfers();
        }
      } catch (error) {
        console.error('Failed to load data:', error);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, [activeTab]);

  const loadAlerts = async () => {
    try {
      const response = await alertAPI.getAll();
      setAlerts(response.data.data);
    } catch (error) {
      console.error('Failed to load alerts:', error);
    }
  };

  const loadAdjustments = async () => {
    try {
      const response = await adjustmentAPI.getAll();
      setAdjustments(response.data.data);
    } catch (error) {
      console.error('Failed to load adjustments:', error);
    }
  };

  const loadTransfers = async () => {
    try {
      const response = await transferAPI.getAll();
      setTransfers(response.data.data);
    } catch (error) {
      console.error('Failed to load transfers:', error);
    }
  };

  const handleSaveAlert = async () => {
    if (!alertForm.product_id || !alertForm.minimum_level || !alertForm.maximum_level || !alertForm.reorder_quantity) {
      setMessage({ type: 'error', text: t('common.fillAllFields') });
      setTimeout(() => setMessage({ type: '', text: '' }), 3000);
      return;
    }

    try {
      if (editingId) {
        await alertAPI.update(editingId, alertForm);
        setMessage({ type: 'success', text: t('inventory.alertUpdated') });
      } else {
        await alertAPI.create(alertForm);
        setMessage({ type: 'success', text: t('inventory.alertCreated') });
      }
      setTimeout(() => setMessage({ type: '', text: '' }), 3000);
      setShowForm(false);
      setEditingId(null);
      setAlertForm({ product_id: '', minimum_level: '', maximum_level: '', reorder_quantity: '' });
      await loadAlerts();
    } catch (error) {
      setMessage({ type: 'error', text: getApiErrorMessage(error, t('inventory.failedSaveAlert'), i18n.language) });
      setTimeout(() => setMessage({ type: '', text: '' }), 3000);
    }
  };

  const handleDeleteAlert = async (id) => {
    try {
      await alertAPI.delete(id);
      setMessage({ type: 'success', text: t('inventory.alertDeleted') });
      setTimeout(() => setMessage({ type: '', text: '' }), 3000);
      await loadAlerts();
    } catch (error) {
      setMessage({ type: 'error', text: t('inventory.failedDelete') });
      setTimeout(() => setMessage({ type: '', text: '' }), 3000);
    }
  };

  const handleEditAlert = (alert) => {
    setAlertForm({
      product_id: alert.product_id?._id || alert.product_id,
      minimum_level: alert.minimum_level,
      maximum_level: alert.maximum_level,
      reorder_quantity: alert.reorder_quantity,
    });
    setEditingId(alert._id);
    setShowForm(true);
  };

  const handleSaveAdjustment = async () => {
    if (!adjustmentForm.product_id || !adjustmentForm.quantity_changed || !adjustmentForm.reason) {
      setMessage({ type: 'error', text: t('common.fillAllFields') });
      setTimeout(() => setMessage({ type: '', text: '' }), 3000);
      return;
    }

    try {
      if (editingId) {
        await adjustmentAPI.update(editingId, adjustmentForm);
        setMessage({ type: 'success', text: t('inventory.adjustmentUpdated') });
      } else {
        await adjustmentAPI.create(adjustmentForm);
        setMessage({ type: 'success', text: t('inventory.adjustmentCreated') });
      }
      setTimeout(() => setMessage({ type: '', text: '' }), 3000);
      setShowForm(false);
      setEditingId(null);
      setAdjustmentForm({ product_id: '', adjustment_type: 'increase', quantity_changed: '', reason: 'manual_adjustment' });
      await loadAdjustments();
    } catch (error) {
      setMessage({ type: 'error', text: getApiErrorMessage(error, t('inventory.failedSave'), i18n.language) });
      setTimeout(() => setMessage({ type: '', text: '' }), 3000);
    }
  };

  const handleDeleteAdjustment = async (id) => {
    try {
      await adjustmentAPI.delete(id);
      setMessage({ type: 'success', text: t('inventory.deleted') });
      setTimeout(() => setMessage({ type: '', text: '' }), 3000);
      await loadAdjustments();
    } catch (error) {
      setMessage({ type: 'error', text: t('inventory.failedDelete') });
      setTimeout(() => setMessage({ type: '', text: '' }), 3000);
    }
  };

  const handleEditAdjustment = (adjustment) => {
    setAdjustmentForm({
      product_id: adjustment.product_id?._id || adjustment.product_id,
      adjustment_type: adjustment.adjustment_type,
      quantity_changed: adjustment.quantity_changed,
      reason: adjustment.reason,
    });
    setEditingId(adjustment._id);
    setShowForm(true);
  };

  const handleSaveTransfer = async () => {
    if (!transferForm.product_id || !transferForm.from_location || !transferForm.to_location || !transferForm.quantity) {
      setMessage({ type: 'error', text: t('common.fillAllFields') });
      setTimeout(() => setMessage({ type: '', text: '' }), 3000);
      return;
    }

    try {
      if (editingId) {
        await transferAPI.update(editingId, transferForm);
        setMessage({ type: 'success', text: t('inventory.transferUpdated') });
      } else {
        await transferAPI.create(transferForm);
        setMessage({ type: 'success', text: t('inventory.transferCreated') });
      }
      setTimeout(() => setMessage({ type: '', text: '' }), 3000);
      setShowForm(false);
      setEditingId(null);
      setTransferForm({ product_id: '', from_location: '', to_location: '', quantity: '', transfer_reason: 'other' });
      await loadTransfers();
    } catch (error) {
      setMessage({ type: 'error', text: getApiErrorMessage(error, t('inventory.failedSave'), i18n.language) });
      setTimeout(() => setMessage({ type: '', text: '' }), 3000);
    }
  };

  const handleDeleteTransfer = async (id) => {
    try {
      await transferAPI.delete(id);
      setMessage({ type: 'success', text: t('inventory.deleted') });
      setTimeout(() => setMessage({ type: '', text: '' }), 3000);
      await loadTransfers();
    } catch (error) {
      setMessage({ type: 'error', text: t('inventory.failedDelete') });
      setTimeout(() => setMessage({ type: '', text: '' }), 3000);
    }
  };

  const openDeleteConfirm = (deleteAction) => {
    setConfirmDialog({
      open: true,
      message: t('common.confirmDelete'),
      onConfirm: deleteAction,
    });
  };

  const handleEditTransfer = (transfer) => {
    setTransferForm({
      product_id: transfer.product_id?._id || transfer.product_id,
      from_location: transfer.from_location,
      to_location: transfer.to_location,
      quantity: transfer.quantity,
      transfer_reason: transfer.transfer_reason || 'other',
    });
    setEditingId(transfer._id);
    setShowForm(true);
  };

  const handleCloseForm = () => {
    setShowForm(false);
    setEditingId(null);
    setAlertForm({ product_id: '', minimum_level: '', maximum_level: '', reorder_quantity: '' });
    setAdjustmentForm({ product_id: '', adjustment_type: 'increase', quantity_changed: '', reason: 'manual_adjustment' });
    setTransferForm({ product_id: '', from_location: '', to_location: '', quantity: '', transfer_reason: 'other' });
  };

  const getAlertColor = (status) => {
    switch (status) {
      case 'critical': return 'bg-red-100 text-red-800 border-red-300';
      case 'warning': return 'bg-yellow-100 text-yellow-800 border-yellow-300';
      case 'overstock': return 'bg-blue-100 text-blue-800 border-blue-300';
      default: return 'bg-green-100 text-green-800 border-green-300';
    }
  };

  const getTransferColor = (status) => {
    switch (status) {
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'in_transit': return 'bg-blue-100 text-blue-800';
      case 'completed': return 'bg-green-100 text-green-800';
      case 'cancelled': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-gray-100">
      <header className="bg-gradient-to-r from-blue-600 to-blue-700 text-white p-4 flex items-center justify-between shadow-lg">
        <div className="flex items-center gap-4">
          <button onClick={() => navigate('/dashboard')} className="hover:bg-blue-700 p-2 rounded-lg"><FiArrowLeft size={24} /></button>
          <h1 className="text-2xl font-bold">{t('inventory.title')}</h1>
        </div>
        <LanguageSwitcher />
      </header>

      <div className="p-6 max-w-7xl mx-auto">
        {message.text && (
          <div className={`mb-4 p-4 rounded-lg border-2 flex items-center gap-3 ${
            message.type === 'success' ? 'bg-green-50 border-green-200 text-green-800' : 'bg-red-50 border-red-200 text-red-800'
          }`}>
            {message.type === 'success' ? <FiCheckCircle size={20} /> : <FiAlertTriangle size={20} />}
            <p className="font-medium">{message.text}</p>
          </div>
        )}

        <div className="flex justify-between items-center mb-8">
          <h2 className="text-3xl font-bold text-gray-900">{t('inventory.title')}</h2>
          <button onClick={() => window.location.reload()} className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 font-bold shadow-md">
            <FiRotateCw /> {t('common.refresh')}
          </button>
        </div>

        <div className="flex gap-4 mb-6 border-b-2 border-gray-200 flex-wrap">
          {['alerts', 'adjustments', 'transfers'].map((tab) => (
            <button key={tab} onClick={() => { setActiveTab(tab); setShowForm(false); setEditingId(null); }}
              className={`px-6 py-3 font-bold border-b-4 transition-colors ${
                activeTab === tab ? 'border-blue-600 text-blue-600' : 'border-transparent text-gray-600 hover:text-gray-900'
              }`}>
              {tab === 'alerts' && `${t('inventory.alerts')} (${alerts.length})`}
              {tab === 'adjustments' && `${t('inventory.adjustments')} (${adjustments.length})`}
              {tab === 'transfers' && `${t('inventory.transfers')} (${transfers.length})`}
            </button>
          ))}
        </div>

        {/* ALERTS */}
        {activeTab === 'alerts' && (
          <div>
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-2xl font-bold text-gray-900">{t('inventory.stockAlerts')}</h3>
              <button onClick={() => { setShowForm(true); setEditingId(null); setAlertForm({ product_id: '', minimum_level: '', maximum_level: '', reorder_quantity: '' }); }}
                className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 font-bold shadow-md">
                <FiPlus /> {t('inventory.newAlert')}
              </button>
            </div>

            {loading ? (
              <div className="text-center py-12"><p className="text-gray-600">{t('common.loading')}</p></div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {alerts.length > 0 ? alerts.map((alert) => (
                  <div key={alert._id} className={`p-4 rounded-lg border-2 ${getAlertColor(alert.alert_status)} shadow-md`}>
                    <div className="flex justify-between items-start mb-3">
                      <div><h4 className="font-bold text-lg">{alert.product_id?.product_name}</h4></div>
                      <div className="flex gap-2">
                        <button onClick={() => handleEditAlert(alert)} className="bg-blue-600 hover:bg-blue-700 text-white p-2 rounded"><FiEdit2 size={16} /></button>
                        <button onClick={() => openDeleteConfirm(() => handleDeleteAlert(alert._id))} className="bg-red-600 hover:bg-red-700 text-white p-2 rounded"><FiTrash2 size={16} /></button>
                      </div>
                    </div>
                    <div className="space-y-1 text-sm"><p>{t('inventory.minimumLevel')}: {alert.minimum_level}</p><p>{t('inventory.maximumLevel')}: {alert.maximum_level}</p><p>{t('inventory.reorderQuantity')}: {alert.reorder_quantity}</p></div>
                  </div>
                )) : <div className="col-span-3 text-center py-12 text-gray-600">{t('inventory.noAlerts')}</div>}
              </div>
            )}

            {showForm && activeTab === 'alerts' && (
              <FormModal title={editingId ? t('inventory.editAlert') : t('inventory.newAlert')} onSave={handleSaveAlert} onClose={handleCloseForm} submitLabel={editingId ? t('common.edit') : t('common.add')} cancelLabel={t('common.cancel')}>
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-1">{t('inventory.product')} *</label>
                  <select value={alertForm.product_id} onChange={(e) => setAlertForm({ ...alertForm, product_id: e.target.value })}
                    className="w-full px-3 py-2 border-2 border-gray-300 rounded-lg">
                    <option value="">{t('common.select')}</option>
                    {products.map((p) => <option key={p._id} value={p._id}>{p.product_name}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-1">{t('inventory.minimumLevel')} *</label>
                  <input type="number" value={alertForm.minimum_level} onChange={(e) => setAlertForm({ ...alertForm, minimum_level: e.target.value })}
                    className="w-full px-3 py-2 border-2 border-gray-300 rounded-lg" min="0" />
                </div>
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-1">{t('inventory.maximumLevel')} *</label>
                  <input type="number" value={alertForm.maximum_level} onChange={(e) => setAlertForm({ ...alertForm, maximum_level: e.target.value })}
                    className="w-full px-3 py-2 border-2 border-gray-300 rounded-lg" min="0" />
                </div>
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-1">{t('inventory.reorderQuantity')} *</label>
                  <input type="number" value={alertForm.reorder_quantity} onChange={(e) => setAlertForm({ ...alertForm, reorder_quantity: e.target.value })}
                    className="w-full px-3 py-2 border-2 border-gray-300 rounded-lg" min="0" />
                </div>
              </FormModal>
            )}
          </div>
        )}

        {/* ADJUSTMENTS */}
        {activeTab === 'adjustments' && (
          <div>
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-2xl font-bold text-gray-900">{t('inventory.stockAdjustments')}</h3>
              <button onClick={() => { setShowForm(true); setEditingId(null); setAdjustmentForm({ product_id: '', adjustment_type: 'increase', quantity_changed: '', reason: 'manual_adjustment' }); }}
                className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 font-bold shadow-md">
                <FiPlus /> {t('inventory.newAdjustment')}
              </button>
            </div>

            {loading ? (
              <div className="text-center py-12"><p className="text-gray-600">{t('common.loading')}</p></div>
            ) : (
              <div className="bg-white rounded-lg overflow-hidden shadow-md">
                <div className="md:hidden p-4 space-y-3">
                  {adjustments.length ? adjustments.map((adj) => (
                    <div key={adj._id} className="rounded-lg border border-gray-200 p-3 bg-gray-50">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="text-sm text-gray-500">{t('inventory.product')}</p>
                          <p className="font-semibold text-gray-900">{adj.product_id?.product_name}</p>
                        </div>
                        <span className={`px-2 py-1 rounded text-xs font-bold ${adj.adjustment_type === 'increase' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                          {t(`inventory.${adj.adjustment_type}`, adj.adjustment_type)}
                        </span>
                      </div>
                      <div className="mt-2 grid grid-cols-2 gap-2 text-sm">
                        <p><span className="text-gray-500">{t('inventory.quantity')}: </span><span className="font-bold">{adj.quantity_changed}</span></p>
                        <p><span className="text-gray-500">{t('inventory.reason')}: </span>{t(`inventory.${adj.reason}`, adj.reason)}</p>
                      </div>
                      <div className="mt-3 flex gap-2">
                        <button onClick={() => handleEditAdjustment(adj)} className="flex-1 bg-blue-600 hover:bg-blue-700 text-white px-3 py-2 rounded text-sm font-semibold">{t('common.edit')}</button>
                        <button onClick={() => openDeleteConfirm(() => handleDeleteAdjustment(adj._id))} className="flex-1 bg-red-600 hover:bg-red-700 text-white px-3 py-2 rounded text-sm font-semibold">{t('common.delete')}</button>
                      </div>
                    </div>
                  )) : <p className="text-center py-8 text-gray-600">{t('inventory.noAdjustments')}</p>}
                </div>
                <div className="hidden md:block overflow-x-auto">
                  <table className="w-full min-w-[720px]">
                    <thead className="bg-gray-100 border-b-2 border-gray-200">
                      <tr>
                        <th className="px-6 py-3 text-left text-sm font-bold">{t('inventory.product')}</th>
                        <th className="px-6 py-3 text-left text-sm font-bold">{t('inventory.type')}</th>
                        <th className="px-6 py-3 text-left text-sm font-bold">{t('inventory.quantity')}</th>
                        <th className="px-6 py-3 text-left text-sm font-bold">{t('inventory.reason')}</th>
                        <th className="px-6 py-3 text-left text-sm font-bold">{t('common.actions')}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y">
                      {adjustments.length ? adjustments.map((adj) => (
                        <tr key={adj._id} className="hover:bg-gray-50">
                          <td className="px-6 py-4 text-sm font-medium">{adj.product_id?.product_name}</td>
                          <td className="px-6 py-4 text-sm"><span className={`px-3 py-1 rounded text-xs font-bold ${adj.adjustment_type === 'increase' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>{t(`inventory.${adj.adjustment_type}`, adj.adjustment_type)}</span></td>
                          <td className="px-6 py-4 text-sm font-bold">{adj.quantity_changed}</td>
                          <td className="px-6 py-4 text-sm text-gray-600">{t(`inventory.${adj.reason}`, adj.reason)}</td>
                          <td className="px-6 py-4 text-sm flex gap-2">
                            <button onClick={() => handleEditAdjustment(adj)} className="bg-blue-600 hover:bg-blue-700 text-white p-2 rounded"><FiEdit2 size={16} /></button>
                            <button onClick={() => openDeleteConfirm(() => handleDeleteAdjustment(adj._id))} className="bg-red-600 hover:bg-red-700 text-white p-2 rounded"><FiTrash2 size={16} /></button>
                          </td>
                        </tr>
                      )) : <tr><td colSpan="5" className="px-6 py-12 text-center text-gray-600">{t('inventory.noAdjustments')}</td></tr>}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {showForm && activeTab === 'adjustments' && (
              <FormModal title={editingId ? t('inventory.editAdjustment') : t('inventory.newAdjustment')} onSave={handleSaveAdjustment} onClose={handleCloseForm} submitLabel={editingId ? t('common.edit') : t('common.add')} cancelLabel={t('common.cancel')}>
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-1">{t('inventory.product')} *</label>
                  <select value={adjustmentForm.product_id} onChange={(e) => setAdjustmentForm({ ...adjustmentForm, product_id: e.target.value })}
                    className="w-full px-3 py-2 border-2 border-gray-300 rounded-lg">
                    <option value="">{t('common.select')}</option>
                    {products.map((p) => <option key={p._id} value={p._id}>{p.product_name}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-1">{t('inventory.type')} *</label>
                  <select value={adjustmentForm.adjustment_type} onChange={(e) => setAdjustmentForm({ ...adjustmentForm, adjustment_type: e.target.value })}
                    className="w-full px-3 py-2 border-2 border-gray-300 rounded-lg">
                    <option value="increase">{t('inventory.increase')}</option>
                    <option value="decrease">{t('inventory.decrease')}</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-1">{t('inventory.quantity')} *</label>
                  <input type="number" value={adjustmentForm.quantity_changed} onChange={(e) => setAdjustmentForm({ ...adjustmentForm, quantity_changed: e.target.value })}
                    className="w-full px-3 py-2 border-2 border-gray-300 rounded-lg" min="0" />
                </div>
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-1">{t('inventory.reason')} *</label>
                  <select
                    value={adjustmentForm.reason}
                    onChange={(e) => setAdjustmentForm({ ...adjustmentForm, reason: e.target.value })}
                    className="w-full px-3 py-2 border-2 border-gray-300 rounded-lg"
                  >
                    {adjustmentReasons.map((reason) => (
                      <option key={reason} value={reason}>{t(`inventory.${reason}`, reason)}</option>
                    ))}
                  </select>
                </div>
              </FormModal>
            )}
          </div>
        )}

        {/* TRANSFERS */}
        {activeTab === 'transfers' && (
          <div>
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-2xl font-bold text-gray-900">{t('inventory.stockTransfers')}</h3>
              <button onClick={() => { setShowForm(true); setEditingId(null); setTransferForm({ product_id: '', from_location: '', to_location: '', quantity: '', transfer_reason: 'other' }); }}
                className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 font-bold shadow-md">
                <FiPlus /> {t('inventory.newTransfer')}
              </button>
            </div>

            {loading ? (
              <div className="text-center py-12"><p className="text-gray-600">{t('common.loading')}</p></div>
            ) : (
              <div className="bg-white rounded-lg overflow-hidden shadow-md">
                <div className="md:hidden p-4 space-y-3">
                  {transfers.length ? transfers.map((tr) => (
                    <div key={tr._id} className="rounded-lg border border-gray-200 p-3 bg-gray-50">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="text-sm text-gray-500">{t('inventory.reference')}</p>
                          <p className="font-semibold text-gray-900">{tr.reference_number}</p>
                        </div>
                        <span className={`px-2 py-1 rounded text-xs font-bold ${getTransferColor(tr.transfer_status)}`}>
                          {t(`inventory.${tr.transfer_status}`, tr.transfer_status)}
                        </span>
                      </div>
                      <div className="mt-2 space-y-1 text-sm">
                        <p><span className="text-gray-500">{t('inventory.product')}: </span>{tr.product_id?.product_name}</p>
                        <p><span className="text-gray-500">{t('inventory.from')}: </span>{tr.from_location}</p>
                        <p><span className="text-gray-500">{t('inventory.to')}: </span>{tr.to_location}</p>
                        <p><span className="text-gray-500">{t('inventory.quantity')}: </span><span className="font-bold">{tr.quantity}</span></p>
                      </div>
                      <div className="mt-3 flex gap-2">
                        <button onClick={() => handleEditTransfer(tr)} className="flex-1 bg-blue-600 hover:bg-blue-700 text-white px-3 py-2 rounded text-sm font-semibold">{t('common.edit')}</button>
                        <button onClick={() => openDeleteConfirm(() => handleDeleteTransfer(tr._id))} className="flex-1 bg-red-600 hover:bg-red-700 text-white px-3 py-2 rounded text-sm font-semibold">{t('common.delete')}</button>
                      </div>
                    </div>
                  )) : <p className="text-center py-8 text-gray-600">{t('inventory.noTransfers')}</p>}
                </div>
                <div className="hidden md:block overflow-x-auto">
                  <table className="w-full min-w-[900px]">
                    <thead className="bg-gray-100 border-b-2 border-gray-200">
                      <tr>
                        <th className="px-6 py-3 text-left text-sm font-bold">{t('inventory.reference')}</th>
                        <th className="px-6 py-3 text-left text-sm font-bold">{t('inventory.product')}</th>
                        <th className="px-6 py-3 text-left text-sm font-bold">{t('inventory.from')}</th>
                        <th className="px-6 py-3 text-left text-sm font-bold">{t('inventory.to')}</th>
                        <th className="px-6 py-3 text-left text-sm font-bold">{t('inventory.quantity')}</th>
                        <th className="px-6 py-3 text-left text-sm font-bold">{t('inventory.status')}</th>
                        <th className="px-6 py-3 text-left text-sm font-bold">{t('common.actions')}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y">
                      {transfers.length ? transfers.map((tr) => (
                        <tr key={tr._id} className="hover:bg-gray-50">
                          <td className="px-6 py-4 text-sm font-medium">{tr.reference_number}</td>
                          <td className="px-6 py-4 text-sm">{tr.product_id?.product_name}</td>
                          <td className="px-6 py-4 text-sm text-gray-600">{tr.from_location}</td>
                          <td className="px-6 py-4 text-sm text-gray-600">{tr.to_location}</td>
                          <td className="px-6 py-4 text-sm font-bold">{tr.quantity}</td>
                          <td className="px-6 py-4 text-sm"><span className={`px-3 py-1 rounded text-xs font-bold ${getTransferColor(tr.transfer_status)}`}>{t(`inventory.${tr.transfer_status}`, tr.transfer_status)}</span></td>
                          <td className="px-6 py-4 text-sm flex gap-2">
                            <button onClick={() => handleEditTransfer(tr)} className="bg-blue-600 hover:bg-blue-700 text-white p-2 rounded"><FiEdit2 size={16} /></button>
                            <button onClick={() => openDeleteConfirm(() => handleDeleteTransfer(tr._id))} className="bg-red-600 hover:bg-red-700 text-white p-2 rounded"><FiTrash2 size={16} /></button>
                          </td>
                        </tr>
                      )) : <tr><td colSpan="7" className="px-6 py-12 text-center text-gray-600">{t('inventory.noTransfers')}</td></tr>}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {showForm && activeTab === 'transfers' && (
              <FormModal title={editingId ? t('inventory.editTransfer') : t('inventory.newTransfer')} onSave={handleSaveTransfer} onClose={handleCloseForm} submitLabel={editingId ? t('common.edit') : t('common.add')} cancelLabel={t('common.cancel')}>
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-1">{t('inventory.product')} *</label>
                  <select value={transferForm.product_id} onChange={(e) => setTransferForm((prev) => ({ ...prev, product_id: e.target.value }))}
                    className="w-full px-3 py-2 border-2 border-gray-300 rounded-lg">
                    <option value="">{t('common.select')}</option>
                    {products.map((p) => <option key={p._id} value={p._id}>{p.product_name}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-1">{t('inventory.from')} *</label>
                  <input type="text" value={transferForm.from_location} onChange={(e) => setTransferForm((prev) => ({ ...prev, from_location: e.target.value }))}
                    placeholder={t('inventory.fromPlaceholder')} className="w-full px-3 py-2 border-2 border-gray-300 rounded-lg" />
                </div>
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-1">{t('inventory.to')} *</label>
                  <input type="text" value={transferForm.to_location} onChange={(e) => setTransferForm((prev) => ({ ...prev, to_location: e.target.value }))}
                    placeholder={t('inventory.toPlaceholder')} className="w-full px-3 py-2 border-2 border-gray-300 rounded-lg" />
                </div>
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-1">{t('inventory.quantity')} *</label>
                  <input type="number" value={transferForm.quantity} onChange={(e) => setTransferForm((prev) => ({ ...prev, quantity: e.target.value }))}
                    className="w-full px-3 py-2 border-2 border-gray-300 rounded-lg" min="0" />
                </div>
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-1">{t('inventory.reason')} *</label>
                  <select
                    value={transferForm.transfer_reason}
                    onChange={(e) => setTransferForm((prev) => ({ ...prev, transfer_reason: e.target.value }))}
                    className="w-full px-3 py-2 border-2 border-gray-300 rounded-lg"
                  >
                    {transferReasons.map((reason) => (
                      <option key={reason} value={reason}>{t(`inventory.${reason}`, reason)}</option>
                    ))}
                  </select>
                </div>
              </FormModal>
            )}
          </div>
        )}
      </div>
      <ConfirmDialog
        open={confirmDialog.open}
        title={t('common.confirmDelete')}
        message={confirmDialog.message}
        confirmLabel={t('common.delete')}
        cancelLabel={t('common.cancel')}
        onConfirm={async () => {
          if (confirmDialog.onConfirm) {
            await confirmDialog.onConfirm();
          }
          setConfirmDialog({ open: false, message: '', onConfirm: null });
        }}
        onCancel={() => setConfirmDialog({ open: false, message: '', onConfirm: null })}
      />
    </div>
  );
};

export default Inventory;
