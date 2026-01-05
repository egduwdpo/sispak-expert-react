import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  FiSearch, 
  FiClock,
  FiCheckCircle,
  FiLayers,
  FiActivity,
  FiTrendingUp,
  FiArrowRight
} from 'react-icons/fi';
import Layout from '../layout/Layout';
import Card from '../ui/Card';
import Button from '../ui/Button';
import Input from '../ui/Input';
import { expertSystemAPI, consultationAPI } from '../../api/apiClient';
import { useAuth } from '../../hooks/useAuth';
const DashboardUser = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  
  const [systems, setSystems] = useState([]);
  const [consultations, setConsultations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [stats, setStats] = useState({
    totalConsultations: 0,
    thisMonth: 0,
    completed: 0,
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [systemsRes, consultationsRes] = await Promise.all([
        expertSystemAPI.getAll(),
        consultationAPI.getAll(),
      ]);

      // Filter only active systems
      const activeSystems = systemsRes.data.data.filter(s => s.status === 'active');
      setSystems(activeSystems);
      
      const consultationsData = consultationsRes.data.data || [];
      
      // Log untuk debug
      console.log('Raw consultations data:', consultationsData);
      
      setConsultations(consultationsData.slice(0, 5)); // Recent 5

      // Calculate stats
      const now = new Date();
      const thisMonthCount = consultationsData.filter(c => {
        const date = new Date(c.created_at);
        return date.getMonth() === now.getMonth() && date.getFullYear() === now.getFullYear();
      }).length;

      setStats({
        totalConsultations: consultationsData.length,
        thisMonth: thisMonthCount,
        completed: consultationsData.length,
      });
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredSystems = systems.filter(system =>
    system.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    system.field?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    system.description?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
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
          Dashboard User
        </h1>
        <p className="text-gray-600">
          Selamat datang, {user?.name}! Pilih sistem pakar untuk memulai konsultasi.
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <Card variant="elevated" padding="normal">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Konsultasi</p>
              <p className="text-3xl font-bold text-gray-900 mt-2">{stats.totalConsultations}</p>
            </div>
            <div className="p-3 bg-blue-100 rounded-lg">
              <FiActivity className="h-8 w-8 text-blue-600" />
            </div>
          </div>
        </Card>

        <Card variant="elevated" padding="normal">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Bulan Ini</p>
              <p className="text-3xl font-bold text-gray-900 mt-2">{stats.thisMonth}</p>
            </div>
            <div className="p-3 bg-green-100 rounded-lg">
              <FiTrendingUp className="h-8 w-8 text-green-600" />
            </div>
          </div>
        </Card>

        <Card variant="elevated" padding="normal">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Selesai</p>
              <p className="text-3xl font-bold text-gray-900 mt-2">{stats.completed}</p>
            </div>
            <div className="p-3 bg-purple-100 rounded-lg">
              <FiCheckCircle className="h-8 w-8 text-purple-600" />
            </div>
          </div>
        </Card>
      </div>

      {/* Available Systems */}
      <Card
        variant="elevated"
        title="Sistem Pakar Tersedia"
        subtitle="Pilih sistem pakar untuk memulai konsultasi"
        className="mb-8"
      >
        {/* Search */}
        <div className="mb-6">
          <Input
            placeholder="Cari sistem pakar..."
            icon={FiSearch}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        {filteredSystems.length === 0 ? (
          <div className="text-center py-12">
            <FiLayers className="h-16 w-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              {searchQuery ? 'Sistem Tidak Ditemukan' : 'Belum Ada Sistem Tersedia'}
            </h3>
            <p className="text-gray-600">
              {searchQuery 
                ? 'Coba kata kunci lain untuk mencari sistem pakar'
                : 'Belum ada sistem pakar yang aktif saat ini'
              }
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredSystems.map((system) => (
              <Card
                key={system.id}
                variant="outlined"
                hoverable
                clickable
                onClick={() => navigate(`/consultation/${system.id}`)}
                className="group"
              >
                <div className="mb-4">
                  <h3 className="text-lg font-semibold text-gray-900 group-hover:text-blue-600 transition-colors mb-2">
                    {system.name}
                  </h3>
                  
                  <p className="text-sm text-gray-600 line-clamp-3 mb-3">
                    {system.description || 'Tidak ada deskripsi'}
                  </p>

                  <div className="flex items-center gap-2 text-xs">
                    <span className="px-2 py-1 bg-blue-100 text-blue-800 rounded font-medium">
                      {system.field || 'Umum'}
                    </span>
                    {system.target_user && (
                      <span className="text-gray-500 truncate">
                        {system.target_user}
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex justify-between items-center pt-4 border-t border-gray-200">
                  <span className="text-sm text-gray-500">Mulai konsultasi</span>
                  <FiArrowRight className="h-5 w-5 text-gray-400 group-hover:text-blue-600 transition-colors" />
                </div>
              </Card>
            ))}
          </div>
        )}
      </Card>

      {/* Recent Consultations */}
      <Card
        variant="elevated"
        title="Riwayat Konsultasi Terakhir"
        subtitle="5 konsultasi terbaru Anda"
        headerAction={
          consultations.length > 0 && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => navigate('/history')}
            >
              Lihat Semua
            </Button>
          )
        }
      >
        {consultations.length === 0 ? (
          <div className="text-center py-12">
            <FiClock className="h-16 w-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              Belum Ada Riwayat Konsultasi
            </h3>
            <p className="text-gray-600 mb-6">
              Mulai konsultasi pertama Anda dengan memilih sistem pakar di atas
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {consultations.map((consultation) => {
              // Ambil hasil diagnosa dengan CF tertinggi (index 0 karena sudah sorted dari backend)
              const topResult = consultation.results?.[0];
              
              const diseaseName = topResult?.disease_name || 'Tidak Terdeteksi';
              const cfResult = topResult?.cf_value || 0;
              const systemName = consultation.expert_system?.name || 'Sistem Pakar';
              
              return (
                <Card
                  key={consultation.id}
                  variant="outlined"
                  padding="normal"
                  hoverable
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <h4 className="font-semibold text-gray-900 mb-1">
                        {systemName}
                      </h4>
                      <p className="text-sm text-gray-600 mb-2">
                        Hasil: <span className="font-medium text-gray-900">
                          {diseaseName}
                        </span>
                      </p>
                      <div className="flex items-center gap-4 text-xs text-gray-500">
                        <span className="flex items-center">
                          <FiClock className="mr-1 h-3 w-3" />
                          {formatDate(consultation.created_at)}
                        </span>
                        <span className={`px-2 py-0.5 rounded font-medium ${
                          cfResult >= 0.6 ? 'bg-green-100 text-green-800' :
                          cfResult >= 0.4 ? 'bg-yellow-100 text-yellow-800' :
                          cfResult > 0 ? 'bg-red-100 text-red-800' :
                          'bg-gray-100 text-gray-800'
                        }`}>
                          CF: {(cfResult * 100).toFixed(1)}%
                        </span>
                      </div>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      icon={FiArrowRight}
                      onClick={() => navigate(`/consultation/${consultation.expert_system_id}`)}
                    />
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </Card>
    </Layout>
  );
};

export default DashboardUser;