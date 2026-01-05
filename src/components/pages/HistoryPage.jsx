import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  FiArrowLeft, 
  FiClock,
  FiCalendar,
  FiSearch,
  FiRefreshCw,
  FiCheckCircle,
  FiAlertCircle
} from 'react-icons/fi';
import Layout from '../layout/Layout';
import Card from '../ui/Card';
import Button from '../ui/Button';
import Input from '../ui/Input';
import { consultationAPI } from '../../api/apiClient';

const HistoryPage = () => {
  const navigate = useNavigate();

  const [consultations, setConsultations] = useState([]);
  const [filteredConsultations, setFilteredConsultations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedConsultation, setSelectedConsultation] = useState(null);

  useEffect(() => {
    loadConsultations();
  }, []);

  useEffect(() => {
    filterConsultations();
  }, [searchQuery, consultations]);

  const loadConsultations = async () => {
    try {
      setLoading(true);
      const response = await consultationAPI.getAll();
      const data = response.data.data || [];
      
      // Sort by newest first
      const sorted = data.sort((a, b) => 
        new Date(b.created_at) - new Date(a.created_at)
      );
      
      setConsultations(sorted);
      setFilteredConsultations(sorted);
    } catch (error) {
      console.error('Error loading consultations:', error);
    } finally {
      setLoading(false);
    }
  };

  const filterConsultations = () => {
    if (!searchQuery.trim()) {
      setFilteredConsultations(consultations);
      return;
    }

    const query = searchQuery.toLowerCase();
    const filtered = consultations.filter(c => {
      const systemName = c.expert_system?.name?.toLowerCase() || '';
      const diseaseName = (c.disease?.name || c._name || c.disease_name || '').toLowerCase();
      const category = (c.disease?.category || c.category || '').toLowerCase();
      
      return systemName.includes(query) || 
             diseaseName.includes(query) || 
             category.includes(query);
    });

    setFilteredConsultations(filtered);
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('id-ID', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const formatDateShort = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getCFColor = (cf) => {
    if (cf >= 0.8) return 'text-green-600 bg-green-100';
    if (cf >= 0.6) return 'text-blue-600 bg-blue-100';
    if (cf >= 0.4) return 'text-yellow-600 bg-yellow-100';
    if (cf > 0) return 'text-red-600 bg-red-100';
    return 'text-gray-600 bg-gray-100';
  };

  const getCFLabel = (cf) => {
    if (cf >= 0.8) return 'Sangat Tinggi';
    if (cf >= 0.6) return 'Tinggi';
    if (cf >= 0.4) return 'Sedang';
    if (cf > 0) return 'Rendah';
    return 'Tidak Valid';
  };

  if (loading) {
    return (
      <Layout>
        <div className="flex items-center justify-center h-96">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
            <p className="mt-4 text-gray-600">Memuat riwayat...</p>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      {/* Header */}
      <div className="mb-6">
        <Button
          variant="ghost"
          icon={FiArrowLeft}
          onClick={() => navigate('/dashboard')}
          className="mb-4"
        >
          Kembali
        </Button>

        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">
              Riwayat Konsultasi
            </h1>
            <p className="text-gray-600">
              {consultations.length} konsultasi tercatat
            </p>
          </div>
          <Button
            variant="outline"
            icon={FiRefreshCw}
            onClick={loadConsultations}
          >
            Refresh
          </Button>
        </div>
      </div>

      {/* Search & Filter */}
      <Card variant="elevated" className="mb-6">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1">
            <Input
              placeholder="Cari berdasarkan sistem, penyakit, atau kategori..."
              icon={FiSearch}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </div>
        {searchQuery && (
          <p className="text-sm text-gray-600 mt-3">
            Menampilkan {filteredConsultations.length} dari {consultations.length} konsultasi
          </p>
        )}
      </Card>

      {/* Consultations List */}
      {filteredConsultations.length === 0 ? (
        <Card variant="elevated">
          <div className="text-center py-16">
            <FiClock className="h-20 w-20 text-gray-300 mx-auto mb-4" />
            <h3 className="text-2xl font-bold text-gray-900 mb-2">
              {searchQuery ? 'Tidak Ada Hasil' : 'Belum Ada Riwayat Konsultasi'}
            </h3>
            <p className="text-gray-600 mb-6">
              {searchQuery 
                ? 'Coba kata kunci lain untuk mencari riwayat konsultasi'
                : 'Mulai konsultasi pertama Anda untuk melihat riwayat di sini'
              }
            </p>
            {!searchQuery && (
              <Button
                variant="primary"
                onClick={() => navigate('/dashboard')}
              >
                Mulai Konsultasi
              </Button>
            )}
          </div>
        </Card>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* List */}
          <div className="lg:col-span-2 space-y-4">
            {filteredConsultations.map((consultation) => {
              const topResult = consultation.results?.[0];
              // Safe data extraction
              const diseaseName = topResult?.disease?.name || 
                                  consultation._name || 
                                  consultation.disease_name || 
                                  'Tidak Terdeteksi';
              const diseaseCategory = consultation.disease?.category || 
                                      consultation.category || 
                                      '';
              const cfResult = topResult?.cf_value || 
                              consultation.cf_result || 
                              consultation.cf || 
                              0;
              const systemName = consultation.expert_system?.name || 'Sistem Pakar';
              
              return (
                <Card
                  key={consultation.id}
                  variant="outlined"
                  hoverable
                  clickable
                  onClick={() => setSelectedConsultation(consultation)}
                  className={`transition-all ${
                    selectedConsultation?.id === consultation.id 
                      ? 'border-blue-500 bg-blue-50' 
                      : ''
                  }`}
                >
                  <div className="flex items-start gap-4">
                    <div className={`flex items-center justify-center h-12 w-12 rounded-lg flex-shrink-0 ${
                      cfResult >= 0.6 ? 'bg-green-100' : 
                      cfResult >= 0.4 ? 'bg-yellow-100' : 
                      'bg-red-100'
                    }`}>
                      {cfResult >= 0.6 ? (
                        <FiCheckCircle className="h-6 w-6 text-green-600" />
                      ) : (
                        <FiAlertCircle className="h-6 w-6 text-yellow-600" />
                      )}
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2 mb-2">
                        <h3 className="font-bold text-gray-900 text-lg truncate">
                          {systemName}
                        </h3>
                        <span className={`px-3 py-1 rounded-full text-sm font-semibold whitespace-nowrap ${getCFColor(cfResult)}`}>
                          {cfResult > 0 ? (cfResult * 100).toFixed(1) : '0'}%
                        </span>
                      </div>

                      <div className="mb-3">
                        <p className="text-sm text-gray-600 mb-1">
                          Hasil Diagnosa:
                        </p>
                        <p className="font-semibold text-gray-900">
                          {diseaseName}
                        </p>
                        {diseaseCategory && (
                          <p className="text-sm text-gray-600">
                            {diseaseCategory}
                          </p>
                        )}
                      </div>

                      <div className="flex items-center gap-4 text-xs text-gray-500">
                        <span className="flex items-center gap-1">
                          <FiCalendar className="h-3 w-3" />
                          {formatDateShort(consultation.created_at)}
                        </span>
                        <span className={`px-2 py-0.5 rounded font-medium ${getCFColor(cfResult)}`}>
                          {getCFLabel(cfResult)}
                        </span>
                      </div>
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>

          {/* Detail */}
          <div className="lg:col-span-1">
            <div className="sticky top-20">
              {selectedConsultation ? (
                <ConsultationDetail 
                  consultation={selectedConsultation}
                  onClose={() => setSelectedConsultation(null)}
                  onConsultAgain={() => navigate(`/consultation/${selectedConsultation.expert_system_id}`)}
                />
              ) : (
                <Card variant="elevated">
                  <div className="text-center py-12">
                    <FiSearch className="h-16 w-16 text-gray-300 mx-auto mb-4" />
                    <p className="text-gray-600">
                      Pilih konsultasi untuk melihat detail
                    </p>
                  </div>
                </Card>
              )}
            </div>
          </div>
        </div>
      )}
    </Layout>
  );
};

// Consultation Detail Component
const ConsultationDetail = ({ consultation, onClose, onConsultAgain }) => {
  // Safe data extraction
  const diseaseName = consultation.disease?.name || 
                      consultation._name || 
                      consultation.disease_name || 
                      'Tidak Terdeteksi';
  const diseaseCategory = consultation.disease?.category || 
                          consultation.category || 
                          '';
  const diseaseDescription = consultation.disease?.description || 
                            consultation.description || 
                            '';
  const cfResult = consultation.cf_result || 
                  consultation.cf_value || 
                  consultation.cf || 
                  0;
  const systemName = consultation.expert_system?.name || 'Sistem Pakar';
  const systemField = consultation.expert_system?.field || '';
  
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('id-ID', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getCFColor = (cf) => {
    if (cf >= 0.8) return 'text-green-600 bg-green-100';
    if (cf >= 0.6) return 'text-blue-600 bg-blue-100';
    if (cf >= 0.4) return 'text-yellow-600 bg-yellow-100';
    if (cf > 0) return 'text-red-600 bg-red-100';
    return 'text-gray-600 bg-gray-100';
  };

  return (
    <Card variant="elevated">
      <div className="mb-4 pb-4 border-b">
        <h3 className="text-xl font-bold text-gray-900 mb-2">
          Detail Konsultasi
        </h3>
        <p className="text-sm text-gray-500 flex items-center gap-2">
          <FiClock className="h-4 w-4" />
          {formatDate(consultation.created_at)}
        </p>
      </div>

      {/* System Info */}
      <div className="mb-6">
        <h4 className="text-sm font-semibold text-gray-700 mb-2">Sistem Pakar</h4>
        <div className="bg-gray-50 rounded-lg p-3">
          <p className="font-semibold text-gray-900">
            {systemName}
          </p>
          {systemField && (
            <p className="text-sm text-gray-600 mt-1">
              {systemField}
            </p>
          )}
        </div>
      </div>

      {/* Result */}
      <div className="mb-6">
        <h4 className="text-sm font-semibold text-gray-700 mb-2">Hasil Diagnosa</h4>
        <div className="bg-gradient-to-br from-blue-50 to-purple-50 rounded-lg p-4 border border-blue-200">
          <div className="flex items-center justify-between mb-3">
            <p className="font-bold text-gray-900 text-lg">
              {diseaseName}
            </p>
            <span className={`px-3 py-1 rounded-full text-sm font-bold ${getCFColor(cfResult)}`}>
              {cfResult > 0 ? (cfResult * 100).toFixed(1) : '0'}%
            </span>
          </div>
          
          {diseaseCategory && (
            <p className="text-sm text-gray-700 mb-2">
              {diseaseCategory}
            </p>
          )}

          {diseaseDescription && (
            <div className="mt-3 pt-3 border-t border-blue-200">
              <p className="text-sm font-semibold text-gray-700 mb-1">Deskripsi:</p>
              <p className="text-sm text-gray-700">
                {diseaseDescription}
              </p>
            </div>
          )}

          <div className="mt-3 pt-3 border-t border-blue-200">
            <div className="flex justify-between text-xs text-gray-600">
              <span>Certainty Factor</span>
              <span className="font-mono">{cfResult > 0 ? cfResult.toFixed(4) : '0.0000'}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="space-y-2">
        <Button
          variant="primary"
          fullWidth
          icon={FiRefreshCw}
          onClick={onConsultAgain}
        >
          Konsultasi Ulang
        </Button>
      </div>
    </Card>
  );
};

export default HistoryPage;