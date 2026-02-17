import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { FiMenu, FiLogOut, FiShoppingCart, FiUpload, FiSettings, FiBarChart2, FiUsers, FiPackage } from 'react-icons/fi';
import LanguageSwitcher from '../components/LanguageSwitcher';

const Dashboard = () => {
  const [user, setUser] = useState(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const navigate = useNavigate();
  const { t } = useTranslation();

  useEffect(() => {
    const userData = localStorage.getItem('user');
    if (!userData) {
      navigate('/login');
    } else {
      setUser(JSON.parse(userData));
    }
  }, [navigate]);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  const menuItems = [
    { label: t('navigation.sales'), icon: FiShoppingCart, path: '/sales', color: 'bg-blue-500' },
    { label: t('navigation.stockIn'), icon: FiUpload, path: '/stock-in', color: 'bg-green-500', adminOnly: true },
    { label: t('navigation.products'), icon: FiSettings, path: '/products', color: 'bg-purple-500', adminOnly: true },
    { label: t('navigation.customers'), icon: FiUsers, path: '/customers', color: 'bg-pink-500', adminOnly: true },
    { label: t('navigation.inventory'), icon: FiPackage, path: '/inventory', color: 'bg-indigo-500', adminOnly: true },
    { label: t('navigation.reports'), icon: FiBarChart2, path: '/reports', color: 'bg-orange-500' },
  ];

  const filteredMenuItems = menuItems.filter((item) => !item.adminOnly || user?.role === 'admin');
  const roleLabel = user?.role ? t(`roles.${user.role}`, user.role) : '-';

  return (
    <div className="flex h-screen bg-gray-100">
      {/* Sidebar */}
      <aside className={`bg-gray-900 text-white transition-all duration-300 ${isSidebarOpen ? 'w-64' : 'w-20'}`}>
        <div className="p-4 border-b border-gray-700">
          <div className="flex items-center justify-between">
            {isSidebarOpen && <h2 className="text-xl font-bold">{t('dashboard.pos')}</h2>}
            <button
              onClick={() => setIsSidebarOpen(!isSidebarOpen)}
              className="p-2 hover:bg-gray-800 rounded-lg"
            >
              <FiMenu size={24} />
            </button>
          </div>
        </div>

        <nav className="p-4 space-y-2">
          {filteredMenuItems.map((item) => (
            <button
              key={item.label}
              onClick={() => navigate(item.path)}
              className="w-full flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-gray-800 transition group"
            >
              <item.icon size={24} className={`flex-shrink-0 ${item.color}`} style={{ color: item.color.split('-')[1] === '500' ? '#3b82f6' : item.color }} />
              {isSidebarOpen && <span className="text-sm font-medium">{item.label}</span>}
            </button>
          ))}
        </nav>

        <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-gray-700">
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-gray-800 transition text-red-400"
          >
            <FiLogOut size={24} />
            {isSidebarOpen && <span className="text-sm font-medium">{t('navigation.logout')}</span>}
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col">
        {/* Header */}
        <header className="bg-white border-b border-gray-200 px-8 py-4 flex items-center justify-between">
          <h1 className="text-2xl font-bold text-gray-800">{t('dashboard.hello')}, {user?.name || t('dashboard.defaultUser')}</h1>
          <div className="flex items-center gap-6">
            <div className="text-right">
              <p className="text-sm text-gray-600">{t('dashboard.user')}: <span className="font-semibold capitalize">{roleLabel}</span></p>
            </div>
            <LanguageSwitcher />
          </div>
        </header>

        {/* Dashboard Content */}
        <section className="flex-1 p-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            {filteredMenuItems.map((item) => (
              <button
                key={item.label}
                onClick={() => navigate(item.path)}
                className={`${item.color} rounded-lg shadow-lg p-6 text-white hover:shadow-xl transition transform hover:scale-105 cursor-pointer`}
              >
                <item.icon size={40} className="mb-4" />
                <h3 className="text-lg font-bold">{item.label}</h3>
                <p className="text-sm text-white text-opacity-80">{t('dashboard.clickToAccess')}</p>
              </button>
            ))}
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-xl font-bold text-gray-800 mb-4">{t('dashboard.systemInformation')}</h2>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4 text-gray-600">
              <div>
                <p className="text-sm">{t('dashboard.user')}</p>
                <p className="font-semibold text-gray-800">{user?.name}</p>
              </div>
              <div>
                <p className="text-sm">{t('dashboard.role')}</p>
                <p className="font-semibold text-gray-800 capitalize">{roleLabel}</p>
              </div>
              <div>
                <p className="text-sm">{t('dashboard.status')}</p>
                <p className="font-semibold text-green-600">{t('dashboard.active')}</p>
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
};

export default Dashboard;
