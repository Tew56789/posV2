import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { FiPlus, FiEdit2, FiTrash2, FiSearch, FiAward } from 'react-icons/fi';
import LanguageSwitcher from '../components/LanguageSwitcher';
import { customerAPI } from '../services/api';

const Customers = () => {
  const { t } = useTranslation();
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [filteredCustomers, setFilteredCustomers] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({
    customer_name: '',
    phone: '',
    email: '',
    address: '',
    member_status: 'regular',
  });

  // Fetch customers
  const fetchCustomers = async () => {
    setLoading(true);
    try {
      const response = await customerAPI.getAll();
      const data = response.data;
      if (data.success) {
        setCustomers(data.data);
        setFilteredCustomers(data.data);
      }
    } catch (error) {
      console.error('Error fetching customers:', error);
      alert(t('customers.errorFetching'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCustomers();
  }, []);

  // Filter customers
  useEffect(() => {
    const filtered = customers.filter(
      (customer) =>
        customer.customer_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        customer.phone.includes(searchTerm) ||
        customer.email.toLowerCase().includes(searchTerm.toLowerCase())
    );
    setFilteredCustomers(filtered);
  }, [searchTerm, customers]);

  // Handle form change
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  // Handle submit
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.customer_name || !formData.phone) {
      alert(t('common.fillAllFields'));
      return;
    }

    try {
      const response = editingId
        ? await customerAPI.update(editingId, formData)
        : await customerAPI.create(formData);
      const data = response.data;

      if (data.success) {
        alert(editingId ? t('customers.updatedSuccess') : t('customers.createdSuccess'));
        setShowForm(false);
        setEditingId(null);
        setFormData({
          customer_name: '',
          phone: '',
          email: '',
          address: '',
          member_status: 'regular',
        });
        fetchCustomers();
      } else {
        alert(data.error || data.message || t('customers.errorSaving'));
      }
    } catch (error) {
      console.error('Error:', error);
      alert(error.response?.data?.error || error.response?.data?.message || t('customers.errorSaving'));
    }
  };

  // Handle edit
  const handleEdit = (customer) => {
    setFormData({
      customer_name: customer.customer_name,
      phone: customer.phone,
      email: customer.email,
      address: customer.address,
      member_status: customer.member_status,
    });
    setEditingId(customer._id);
    setShowForm(true);
  };

  // Handle delete
  const handleDelete = async (id) => {
    if (!window.confirm(t('customers.confirmDelete'))) {
      return;
    }

    try {
      const response = await customerAPI.delete(id);
      const data = response.data;

      if (data.success) {
        alert(t('customers.deletedSuccess'));
        fetchCustomers();
      } else {
        alert(data.error || data.message || t('customers.errorDeleting'));
      }
    } catch (error) {
      console.error('Error:', error);
      alert(error.response?.data?.error || error.response?.data?.message || t('customers.errorDeleting'));
    }
  };

  const getMemberStatusColor = (status) => {
    switch (status) {
      case 'vip':
        return 'bg-purple-100 text-purple-800';
      case 'gold':
        return 'bg-yellow-100 text-yellow-800';
      case 'silver':
        return 'bg-gray-100 text-gray-800';
      default:
        return 'bg-blue-100 text-blue-800';
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-800">
              {t('navigation.customers')}
            </h1>
            <p className="text-gray-600 mt-2">{t('customers.description')}</p>
          </div>
          <LanguageSwitcher />
        </div>

        {/* Add Button */}
        <button
          onClick={() => {
            setShowForm(!showForm);
            setEditingId(null);
            if (!showForm) {
              setFormData({
                customer_name: '',
                phone: '',
                email: '',
                address: '',
                member_status: 'regular',
              });
            }
          }}
          className="mb-6 flex items-center gap-2 bg-green-500 hover:bg-green-600 text-white px-6 py-3 rounded-lg transition"
        >
          <FiPlus /> {t('common.add')}
        </button>

        {/* Form */}
        {showForm && (
          <div className="bg-white rounded-lg shadow-md p-6 mb-6">
            <h2 className="text-xl font-bold mb-4">
              {editingId ? t('common.edit') : t('common.add')}
            </h2>
            <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <input
                type="text"
                name="customer_name"
                placeholder={t('customers.name')}
                value={formData.customer_name}
                onChange={handleChange}
                required
                className="border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <input
                type="text"
                name="phone"
                placeholder={t('customers.phone')}
                value={formData.phone}
                onChange={handleChange}
                required
                className="border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <input
                type="email"
                name="email"
                placeholder={t('customers.email')}
                value={formData.email}
                onChange={handleChange}
                className="border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <input
                type="text"
                name="address"
                placeholder={t('customers.address')}
                value={formData.address}
                onChange={handleChange}
                className="border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <select
                name="member_status"
                value={formData.member_status}
                onChange={handleChange}
                className="border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="regular">{t('customers.regular')}</option>
                <option value="silver">{t('customers.silver')}</option>
                <option value="gold">{t('customers.gold')}</option>
                <option value="vip">{t('customers.vip')}</option>
              </select>
              <div className="flex gap-2">
                <button
                  type="submit"
                  className="flex-1 bg-blue-500 hover:bg-blue-600 text-white py-2 rounded-lg transition"
                >
                  {t('common.save')}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowForm(false);
                    setEditingId(null);
                  }}
                  className="flex-1 bg-gray-400 hover:bg-gray-500 text-white py-2 rounded-lg transition"
                >
                  {t('common.cancel')}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Search */}
        <div className="mb-6 flex gap-4">
          <div className="flex-1 relative">
            <FiSearch className="absolute left-3 top-3 text-gray-400" />
            <input
              type="text"
              placeholder={t('common.search')}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>

        {/* Table */}
        {loading ? (
          <div className="text-center py-12">
            <p className="text-gray-600">{t('common.loading')}</p>
          </div>
        ) : (
          <div className="bg-white rounded-lg shadow-md overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-100 border-b">
                <tr>
                  <th className="px-6 py-3 text-left text-sm font-bold text-gray-700">
                    {t('customers.name')}
                  </th>
                  <th className="px-6 py-3 text-left text-sm font-bold text-gray-700">
                    {t('customers.phone')}
                  </th>
                  <th className="px-6 py-3 text-left text-sm font-bold text-gray-700">{t('customers.email')}</th>
                  <th className="px-6 py-3 text-left text-sm font-bold text-gray-700">
                    {t('customers.status')}
                  </th>
                  <th className="px-6 py-3 text-left text-sm font-bold text-gray-700">
                    <FiAward className="inline" /> {t('customers.points')}
                  </th>
                  <th className="px-6 py-3 text-left text-sm font-bold text-gray-700">
                    {t('common.actions')}
                  </th>
                </tr>
              </thead>
              <tbody>
                {filteredCustomers.length > 0 ? (
                  filteredCustomers.map((customer) => (
                    <tr key={customer._id} className="border-b hover:bg-gray-50">
                      <td className="px-6 py-3">{customer.customer_name}</td>
                      <td className="px-6 py-3">{customer.phone}</td>
                      <td className="px-6 py-3">{customer.email || '-'}</td>
                      <td className="px-6 py-3">
                        <span className={`px-3 py-1 rounded-full text-xs font-bold ${getMemberStatusColor(customer.member_status)}`}>
                          {t(`customers.${customer.member_status}`, customer.member_status.toUpperCase())}
                        </span>
                      </td>
                      <td className="px-6 py-3 font-bold text-blue-600">{customer.loyalty_points}</td>
                      <td className="px-6 py-3">
                        <div className="flex gap-2">
                          <button
                            onClick={() => handleEdit(customer)}
                            className="flex items-center gap-1 bg-blue-500 hover:bg-blue-600 text-white px-3 py-1 rounded transition text-sm"
                          >
                            <FiEdit2 size={14} /> {t('common.edit')}
                          </button>
                          <button
                            onClick={() => handleDelete(customer._id)}
                            className="flex items-center gap-1 bg-red-500 hover:bg-red-600 text-white px-3 py-1 rounded transition text-sm"
                          >
                            <FiTrash2 size={14} /> {t('common.delete')}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="6" className="px-6 py-8 text-center text-gray-500">
                      {t('customers.noCustomers')}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default Customers;
