import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  FiArrowLeft, 
  FiCheckCircle,
  FiAlertTriangle,
  FiInfo,
  FiRefreshCw
} from 'react-icons/fi';
import Layout from '../layout/Layout';
import Card from '../ui/Card';
import Button from '../ui/Button';
import Select from '../ui/Select';
import { 
  expertSystemAPI, 
  symptomAPI, 
  confidenceScaleAPI,
  consultationAPI 
} from '../../api/apiClient';

const ConsultationPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [system, setSystem] = useState(null);
  const [symptoms, setSymptoms] = useState([]);
  const [scales, setScales] = useState([]);
  const [selectedSymptoms, setSelectedSymptoms] = useState({});
  const [loading, setLoading] = useState(true);
  const [diagnosing, setDiagnosing] = useState(false);
  const [result, setResult] = useState(null);

  useEffect(() => {
    loadData();
  }, [id]);

  const loadData = async () => {
    try {
      setLoading(true);
      const [systemRes, symptomsRes, scalesRes] = await Promise.all([
        expertSystemAPI.getById(id),
        symptomAPI.getAll(id),
        confidenceScaleAPI.getAll(id),
      ]);

      setSystem(systemRes.data.data);
      setSymptoms(symptomsRes.data.data || []);
      setScales(scalesRes.data.data || []);
    } catch (error) {
      console.error('Error loading data:', error);
      alert('Gagal memuat data sistem');
    } finally {
      setLoading(false);
    }
  };

  const handleSymptomToggle = (symptomId) => {
    setSelectedSymptoms(prev => {
      const newSelected = { ...prev };
      if (newSelected[symptomId]) {
        delete newSelected[symptomId];
      } else {
        // Set default confidence to first scale value
        newSelected[symptomId] = scales[0]?.value || 0.5;
      }
      return newSelected;
    });
  };

  const handleConfidenceChange = (symptomId, value) => {
    setSelectedSymptoms(prev => ({
      ...prev,
      [symptomId]: parseFloat(value)
    }));
  };

  const handleDiagnose = async () => {
    if (Object.keys(selectedSymptoms).length === 0) {
      alert('Pilih minimal satu gejala!');
      return;
    }

    setDiagnosing(true);
    try {
      const response = await consultationAPI.diagnose(id, selectedSymptoms);
      console.log('Full diagnose response:', response);
      console.log('Response data:', response.data);
      
      // Handle different response structures
      let resultData = response.data.data || response.data;
      
      // If resultData is not an array but has results property
      if (!Array.isArray(resultData) && resultData.results) {
        resultData = resultData.results;
      }
      
      // If resultData is still not an array, wrap it
      if (!Array.isArray(resultData)) {
        resultData = { results: [] };
      } else {
        resultData = { results: resultData };
      }
      
      console.log('Processed result data:', resultData);
      setResult(resultData);
      
      // Scroll to result
      setTimeout(() => {
        document.getElementById('result-section')?.scrollIntoView({ 
          behavior: 'smooth',
          block: 'start'
        });
      }, 100);
    } catch (error) {
      console.error('Error diagnosing:', error);
      alert('Gagal melakukan diagnosa. Silakan coba lagi.');
    } finally {
      setDiagnosing(false);
    }
  };

  const handleReset = () => {
    setSelectedSymptoms({});
    setResult(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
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
      <div className="mb-6">
        <Button
          variant="ghost"
          icon={FiArrowLeft}
          onClick={() => navigate('/dashboard')}
          className="mb-4"
        >
          Kembali
        </Button>

        <Card variant="elevated">
          <div className="flex items-start gap-4">
            <div className="flex items-center justify-center h-12 w-12 rounded-lg flex-shrink-0">
              <img src="../../public/logo.png"  alt="LOGO" />
            </div>
            <div className="flex-1">
              <h1 className="text-3xl font-bold text-gray-900 mb-2">{system?.name}</h1>
              <p className="text-gray-600">{system?.description || 'Tidak ada deskripsi'}</p>
              <div className="flex gap-2 mt-3">
                <span className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm font-medium">
                  {system?.field || 'Umum'}
                </span>
              </div>
            </div>
          </div>
        </Card>
      </div>

      {/* Consultation Form */}
      <Card variant="elevated" className="mb-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Pilih Gejala yang Dialami</h2>
        <p className="text-gray-600 mb-6">
          Centang gejala yang Anda alami dan tentukan tingkat keyakinan Anda
        </p>

        {symptoms.length === 0 ? (
          <div className="text-center py-12">
            <FiAlertTriangle className="h-16 w-16 text-yellow-500 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              Belum Ada Gejala Tersedia
            </h3>
            <p className="text-gray-600">
              Sistem pakar ini belum memiliki gejala yang dapat dipilih.
            </p>
          </div>
        ) : scales.length === 0 ? (
          <div className="text-center py-12">
            <FiAlertTriangle className="h-16 w-16 text-yellow-500 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              Belum Ada Skala Keyakinan
            </h3>
            <p className="text-gray-600">
              Sistem pakar ini belum memiliki skala keyakinan yang dikonfigurasi.
            </p>
          </div>
        ) : (
          <>
            <div className="space-y-4 mb-6">
              {symptoms.map((symptom) => (
                <Card
                  key={symptom.id}
                  variant="outlined"
                  className={selectedSymptoms[symptom.id] !== undefined ? 'border-blue-500 bg-blue-50' : ''}
                >
                  <div className="flex items-start gap-4">
                    <input
                      type="checkbox"
                      id={`symptom_${symptom.id}`}
                      checked={selectedSymptoms[symptom.id] !== undefined}
                      onChange={() => handleSymptomToggle(symptom.id)}
                      className="mt-1 h-5 w-5 text-blue-600 focus:ring-blue-500 border-gray-300 rounded cursor-pointer"
                    />
                    <div className="flex-1">
                      <label
                        htmlFor={`symptom_${symptom.id}`}
                        className="font-semibold text-gray-900 cursor-pointer block mb-1"
                      >
                        {symptom.name}
                      </label>
                      {symptom.description && (
                        <p className="text-sm text-gray-600 mb-3">{symptom.description}</p>
                      )}

                      {selectedSymptoms[symptom.id] !== undefined && (
                        <div className="mt-3">
                          <Select
                            label="Tingkat Keyakinan"
                            value={selectedSymptoms[symptom.id]}
                            onChange={(e) => handleConfidenceChange(symptom.id, e.target.value)}
                            options={scales.map(scale => ({
                              value: scale.value,
                              label: `${scale.label} (${scale.value})`
                            }))}
                          />
                        </div>
                      )}
                    </div>
                  </div>
                </Card>
              ))}
            </div>

            {/* Info Box */}
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
              <div className="flex gap-3">
                <FiInfo className="h-5 w-5 text-blue-600 flex-shrink-0 mt-0.5" />
                <div className="text-sm text-gray-700">
                  <p className="font-semibold mb-1">Tips Konsultasi:</p>
                  <ul className="list-disc list-inside space-y-1">
                    <li>Pilih semua gejala yang Anda alami</li>
                    <li>Tentukan tingkat keyakinan sesuai dengan kondisi Anda</li>
                    <li>Semakin tinggi tingkat keyakinan, semakin akurat hasil diagnosa</li>
                  </ul>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-3">
              <Button
                variant="primary"
                fullWidth
                onClick={handleDiagnose}
                loading={diagnosing}
                disabled={diagnosing || Object.keys(selectedSymptoms).length === 0}
              >
                {diagnosing ? 'Mendiagnosa...' : 'Diagnosa Sekarang'}
              </Button>
              {Object.keys(selectedSymptoms).length > 0 && (
                <Button
                  variant="outline"
                  onClick={handleReset}
                  disabled={diagnosing}
                >
                  Reset
                </Button>
              )}
            </div>

            {/* Selected Count */}
            {Object.keys(selectedSymptoms).length > 0 && (
              <p className="text-center text-sm text-gray-600 mt-4">
                {Object.keys(selectedSymptoms).length} gejala dipilih
              </p>
            )}
          </>
        )}
      </Card>

      {/* Result Section */}
      {result && (
        <div id="result-section">
          <DiagnoseResult 
            result={result} 
            systemId={id}
            onReset={handleReset}
            onViewHistory={() => navigate('/history')}
          />
        </div>
      )}
    </Layout>
  );
};

// Diagnose Result Component
const DiagnoseResult = ({ result, systemId, onReset, onViewHistory }) => {
  const navigate = useNavigate();
  
  console.log('DiagnoseResult received:', result);
  
  // Handle berbagai struktur response
  let results = [];
  
  if (Array.isArray(result)) {
    results = result;
  } else if (result?.results && Array.isArray(result.results)) {
    results = result.results;
  } else if (result?.data?.results && Array.isArray(result.data.results)) {
    results = result.data.results;
  } else if (result?._name || result?.disease_name) {
    // Single result
    results = [result];
  }
  
  console.log('Processed results array:', results);

  // Helper functions
  const getCF = (item) => {
    // Try different property names
    return item.cf_value || item.cf_result || item.cf || item.certainty_factor || item.confidence || 0;
  };

  const getDiseaseName = (item) => {
    // Try different property names
    return item._name || item.disease_name || item.disease?.name || item.name || 'Unknown';
  };

  const getCategory = (item) => {
    return item.category || item.disease?.category || '';
  };

  const getDescription = (item) => {
    return item.description || item.disease?.description || '';
  };

  // No results
  if (results.length === 0) {
    return (
      <Card variant="elevated">
        <div className="text-center py-12">
          <FiAlertTriangle className="h-20 w-20 text-yellow-500 mx-auto mb-4" />
          <h3 className="text-2xl font-bold text-gray-900 mb-2">
            Tidak Dapat Menentukan Diagnosa
          </h3>
          <p className="text-gray-600 mb-4">
            Tidak ada aturan yang cocok dengan gejala yang Anda pilih
          </p>
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 text-left max-w-2xl mx-auto mb-6">
            <p className="text-sm font-semibold text-gray-900 mb-2">Kemungkinan Penyebab:</p>
            <ul className="text-sm text-gray-700 space-y-1 list-disc list-inside">
              <li>Belum ada aturan yang menghubungkan gejala ini dengan penyakit</li>
              <li>Gejala yang dipilih tidak cukup untuk menentukan diagnosa</li>
              <li>Coba pilih gejala lain atau kombinasi gejala yang berbeda</li>
            </ul>
          </div>
          <div className="flex gap-3 justify-center">
            <Button variant="primary" icon={FiRefreshCw} onClick={onReset}>
              Coba Lagi
            </Button>
            <Button variant="outline" onClick={() => navigate('/dashboard')}>
              Kembali ke Dashboard
            </Button>
          </div>
        </div>
      </Card>
    );
  }

  const topResult = results[0];
  const topCF = getCF(topResult);
  const topName = getDiseaseName(topResult);
  const topCategory = getCategory(topResult);
  const topDescription = getDescription(topResult);

  // Very low CF
  if (topCF === 0 || topCF < 0.01) {
    return (
      <Card variant="elevated">
        <div className="text-center py-12">
          <FiAlertTriangle className="h-20 w-20 text-orange-500 mx-auto mb-4" />
          <h3 className="text-2xl font-bold text-gray-900 mb-2">
            Tingkat Kepastian Sangat Rendah
          </h3>
          <p className="text-gray-600 mb-4">
            Hasil diagnosa: <strong>{topName}</strong>
          </p>
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-left max-w-2xl mx-auto mb-6">
            <p className="text-sm font-semibold text-gray-900 mb-2">Peringatan:</p>
            <p className="text-sm text-gray-700 mb-3">
              Sistem mendeteksi kemungkinan penyakit <strong>{topName}</strong>, 
              namun dengan tingkat kepastian <strong>0%</strong>.
            </p>
            <p className="text-sm font-semibold text-gray-900 mb-2">Saran:</p>
            <ul className="text-sm text-gray-700 space-y-1 list-disc list-inside">
              <li>Coba pilih tingkat keyakinan yang lebih tinggi untuk gejala yang Anda alami</li>
              <li>Pastikan Anda memilih semua gejala yang relevan</li>
              <li>Konsultasi dengan tenaga medis profesional untuk diagnosa yang lebih akurat</li>
            </ul>
          </div>
          <div className="flex gap-3 justify-center">
            <Button variant="primary" icon={FiRefreshCw} onClick={onReset}>
              Coba Lagi
            </Button>
            <Button variant="outline" onClick={onViewHistory}>
              Lihat Riwayat
            </Button>
          </div>
        </div>
      </Card>
    );
  }

  // Success result
  return (
    <Card variant="elevated">
      <div className="text-center mb-6">
        <div className="inline-flex items-center justify-center h-16 w-16 rounded-full bg-green-100 mb-4">
          <FiCheckCircle className="h-8 w-8 text-green-600" />
        </div>
        <h2 className="text-3xl font-bold text-gray-900 mb-2">Hasil Diagnosa</h2>
        <p className="text-gray-600">Berikut adalah hasil diagnosa berdasarkan gejala yang Anda pilih</p>
      </div>

      {/* Top Result */}
      <Card variant="outlined" className="mb-6 border-2 border-blue-500 bg-gradient-to-br from-blue-50 to-purple-50">
        <div className="text-center mb-4">
          <span className="inline-block px-3 py-1 bg-blue-600 text-white text-sm font-semibold rounded-full mb-3">
            Diagnosa Utama
          </span>
          <h3 className="text-3xl font-bold text-gray-900 mb-2">{topName}</h3>
          {topCategory && (
            <p className="text-gray-600 text-lg mb-4">{topCategory}</p>
          )}
          
          {/* CF Score */}
          <div className="flex items-center justify-center gap-4 mb-4">
            <div className="text-center">
              <div className="text-5xl font-bold text-blue-600 mb-1">
                {(topCF * 100).toFixed(1)}%
              </div>
              <p className="text-sm text-gray-600">Tingkat Kepastian</p>
              <p className="text-xs text-gray-500 mt-1">CF: {topCF.toFixed(4)}</p>
            </div>
          </div>

          {/* Description */}
          {topDescription && (
            <div className="bg-white rounded-lg p-4 text-left border border-blue-200">
              <p className="text-sm font-semibold text-gray-900 mb-2 flex items-center gap-2">
                <FiInfo className="h-4 w-4 text-blue-600" />
                Solusi:
              </p>
              <p className="text-gray-700 leading-relaxed">{topDescription}</p>
            </div>
          )}
        </div>

        {/* Confidence Interpretation */}
        <div className="bg-white rounded-lg p-4 border border-blue-200">
          <p className="text-sm font-semibold text-gray-900 mb-2">Interpretasi Hasil:</p>
          <p className="text-sm text-gray-700">
            {topCF >= 0.8 ? (
              <>Tingkat kepastian <strong>sangat tinggi</strong>. Hasil diagnosa ini memiliki akurasi yang baik berdasarkan gejala yang Anda pilih.</>
            ) : topCF >= 0.6 ? (
              <>Tingkat kepastian <strong>tinggi</strong>. Kemungkinan besar Anda mengalami kondisi ini.</>
            ) : topCF >= 0.4 ? (
              <>Tingkat kepastian <strong>sedang</strong>. Ada kemungkinan Anda mengalami kondisi ini.</>
            ) : (
              <>Tingkat kepastian <strong>rendah</strong>. Hasil ini perlu diverifikasi lebih lanjut.</>
            )}
          </p>
        </div>
      </Card>

      {/* Other Results */}
      {results.length > 1 && (
        <div className="mb-6">
          <h4 className="text-xl font-bold text-gray-900 mb-4">Kemungkinan Diagnosa Lainnya</h4>
          <div className="space-y-3">
            {results.slice(1).map((item, index) => {
              const cf = getCF(item);
              const name = getDiseaseName(item);
              const category = getCategory(item);
              const description = getDescription(item);

              return (
                <Card key={index} variant="outlined" hoverable>
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1">
                      <h5 className="text-lg font-semibold text-gray-900 mb-1">{name}</h5>
                      {category && (
                        <p className="text-sm text-gray-600 mb-2">{category}</p>
                      )}
                      {description && (
                        <p className="text-sm text-gray-700 mt-2 p-3 bg-gray-50 rounded border border-gray-200">
                          {description}
                        </p>
                      )}
                    </div>
                    <div className="text-right flex-shrink-0">
                      <div className="text-2xl font-bold text-gray-900">
                        {(cf * 100).toFixed(1)}%
                      </div>
                      <p className="text-xs text-gray-500 mt-1">CF: {cf.toFixed(4)}</p>
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        </div>
      )}

      {/* Disclaimer */}
      <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6">
        <p className="text-sm font-semibold text-gray-900 mb-2 flex items-center gap-2">
          <FiAlertTriangle className="h-4 w-4 text-yellow-600" />
          Disclaimer:
        </p>
        <p className="text-sm text-gray-700">
          Hasil diagnosa ini bersifat sebagai referensi dan tidak menggantikan diagnosis medis profesional. 
          Untuk diagnosis yang akurat dan penanganan yang tepat, silakan konsultasikan dengan dokter atau 
          tenaga medis profesional.
        </p>
      </div>

      {/* Action Buttons */}
      <div className="flex flex-col sm:flex-row gap-3">
        <Button
          variant="primary"
          fullWidth
          onClick={onViewHistory}
        >
          Lihat Riwayat Konsultasi
        </Button>
        <Button
          variant="outline"
          fullWidth
          icon={FiRefreshCw}
          onClick={onReset}
        >
          Konsultasi Ulang
        </Button>
      </div>
    </Card>
  );
};

export default ConsultationPage;