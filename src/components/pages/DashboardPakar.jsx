import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  FiPlus, 
  FiEdit, 
  FiTrash2, 
  FiEye,
  FiLayers,
  FiActivity,
  FiUsers,
  FiTrendingUp
} from 'react-icons/fi';
import Layout from '../layout/Layout';
import Card from '../ui/Card';
import Button from '../ui/Button';
import { expertSystemAPI } from '@/api/apiClient';
import { useAuth } from '@/hooks/useAuth';

const DashboardPakar = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  
  const [systems, setSystems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalSystems: 0,
    activeSystems: 0,
    totalConsultations: 0,
    totalUsers: 0,
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [systemsRes] = await Promise.all([
        expertSystemAPI.getAll(),
      ]);

      setSystems(systemsRes.data.data);
      
      // Calculate stats
      const activeSystems = systemsRes.data.data.filter(s => s.status === 'active').length;
      setStats({
        totalSystems: systemsRes.data.data.length,
        activeSystems: activeSystems,
        totalConsultations: 0, // Will be updated from API
        totalUsers: 0, // Will be updated from API
      });
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id, name) => {
    if (window.confirm(`Apakah Anda yakin ingin menghapus sistem "${name}"?`)) {
      try {
        await expertSystemAPI.delete(id);
        loadData();
        alert('Sistem berhasil dihapus!');
      } catch (error) {
        console.error('Error deleting system:', error);
        alert('Gagal menghapus sistem!');
      }
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'active':
        return 'bg-green-100 text-green-800';
      case 'draft':
        return 'bg-yellow-100 text-yellow-800';
      case 'inactive':
        return 'bg-gray-100 text-gray-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  if (loading) {
    return (
      <Layout>
        <div className="flex items-center justify-center h-96">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
            <p className="mt-4 text-gray-600">Memuat data...</p>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">
          Dashboard Pakar
        </h1>
        <p className="text-gray-600">
          Selamat datang, {user?.name}! Kelola sistem pakar Anda di sini.
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <Card variant="elevated" padding="normal">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Sistem</p>
              <p className="text-3xl font-bold text-gray-900 mt-2">{stats.totalSystems}</p>
            </div>
            <div className="p-3 bg-blue-100 rounded-lg">
              <FiLayers className="h-8 w-8 text-blue-600" />
            </div>
          </div>
        </Card>

        <Card variant="elevated" padding="normal">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Sistem Aktif</p>
              <p className="text-3xl font-bold text-gray-900 mt-2">{stats.activeSystems}</p>
            </div>
            <div className="p-3 bg-green-100 rounded-lg">
              <FiActivity className="h-8 w-8 text-green-600" />
            </div>
          </div>
        </Card>

        <Card variant="elevated" padding="normal">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Konsultasi</p>
              <p className="text-3xl font-bold text-gray-900 mt-2">{stats.totalConsultations}</p>
            </div>
            <div className="p-3 bg-purple-100 rounded-lg">
              <FiTrendingUp className="h-8 w-8 text-purple-600" />
            </div>
          </div>
        </Card>

        <Card variant="elevated" padding="normal">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Pengguna</p>
              <p className="text-3xl font-bold text-gray-900 mt-2">{stats.totalUsers}</p>
            </div>
            <div className="p-3 bg-yellow-100 rounded-lg">
              <FiUsers className="h-8 w-8 text-yellow-600" />
            </div>
          </div>
        </Card>
      </div>

      {/* Systems List */}
      <Card 
        variant="elevated"
        title="Sistem Pakar Saya"
        subtitle="Kelola semua sistem pakar yang telah Anda buat"
        headerAction={
          <Button
            variant="primary"
            icon={FiPlus}
            onClick={() => navigate('/systems/create')}
          >
            Buat Sistem Baru
          </Button>
        }
      >
        {systems.length === 0 ? (
          <div className="text-center py-12">
            <FiLayers className="h-16 w-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              Belum Ada Sistem Pakar
            </h3>
            <p className="text-gray-600 mb-6">
              Mulai dengan membuat sistem pakar pertama Anda
            </p>
            <Button
              variant="primary"
              icon={FiPlus}
              onClick={() => navigate('/systems/create')}
            >
              Buat Sistem Pakar
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {systems.map((system) => (
              <Card
                key={system.id}
                variant="outlined"
                hoverable
                className="group"
              >
                <div className="mb-4">
                  <div className="flex items-start justify-between mb-2">
                    <h3 className="text-lg font-semibold text-gray-900 group-hover:text-blue-600 transition-colors">
                      {system.name}
                    </h3>
                    <span className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(system.status)}`}>
                      {system.status}
                    </span>
                  </div>
                  
                  <p className="text-sm text-gray-600 line-clamp-2 mb-3">
                    {system.description || 'Tidak ada deskripsi'}
                  </p>

                  <div className="flex items-center gap-3 text-xs text-gray-500">
                    <span className="px-2 py-1 bg-gray-100 rounded">
                      {system.field || 'Umum'}
                    </span>
                    {system.target_user && (
                      <span className="truncate">
                        Target: {system.target_user}
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex gap-2 pt-4 border-t border-gray-200">
                  <Button
                    variant="outline"
                    size="sm"
                    icon={FiEye}
                    fullWidth
                    onClick={() => navigate(`/systems/${system.id}`)}
                  >
                    Kelola
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    icon={FiEdit}
                    onClick={() => navigate(`/systems/${system.id}/edit`)}
                  />
                  <Button
                    variant="ghost"
                    size="sm"
                    icon={FiTrash2}
                    className="text-red-600 hover:bg-red-50"
                    onClick={() => handleDelete(system.id, system.name)}
                  />
                </div>
              </Card>
            ))}
          </div>
        )}
      </Card>

      {/* Quick Actions */}
      <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card variant="elevated" hoverable clickable onClick={() => navigate('/systems')}>
          <div className="flex items-center">
            <div className="p-3 bg-blue-100 rounded-lg">
              <FiLayers className="h-6 w-6 text-blue-600" />
            </div>
            <div className="ml-4">
              <h4 className="font-semibold text-gray-900">Lihat Semua Sistem</h4>
              <p className="text-sm text-gray-600">Kelola sistem pakar Anda</p>
            </div>
          </div>
        </Card>

        <Card variant="elevated" hoverable clickable>
          <div className="flex items-center">
            <div className="p-3 bg-green-100 rounded-lg">
              <FiActivity className="h-6 w-6 text-green-600" />
            </div>
            <div className="ml-4">
              <h4 className="font-semibold text-gray-900">Statistik</h4>
              <p className="text-sm text-gray-600">Lihat performa sistem</p>
            </div>
          </div>
        </Card>

        <Card variant="elevated" hoverable clickable>
          <div className="flex items-center">
            <div className="p-3 bg-purple-100 rounded-lg">
              <FiUsers className="h-6 w-6 text-purple-600" />
            </div>
            <div className="ml-4">
              <h4 className="font-semibold text-gray-900">Panduan</h4>
              <p className="text-sm text-gray-600">Cara membuat sistem pakar</p>
            </div>
          </div>
        </Card>
      </div>
    </Layout>
  );
};

export default DashboardPakar;