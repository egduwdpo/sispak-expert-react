import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  FiArrowLeft, 
  FiEdit, 
  FiTrash2, 
  FiPlus,
  FiActivity
} from 'react-icons/fi';
import Layout from '../layout/Layout';
import Card from '../ui/Card';
import Button from '../ui/Button';
import Input from '../ui/Input';
import Select from '../ui/Select';
import Textarea from '../ui/Textarea';
import { 
  expertSystemAPI, 
  diseaseAPI, 
  symptomAPI, 
  ruleAPI,
  confidenceScaleAPI 
} from '../../api/apiClient';

const SystemDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [system, setSystem] = useState(null);
  const [activeTab, setActiveTab] = useState('diseases');
  const [loading, setLoading] = useState(true);

  // Data states
  const [diseases, setDiseases] = useState([]);
  const [symptoms, setSymptoms] = useState([]);
  const [rules, setRules] = useState([]);
  const [scales, setScales] = useState([]);

  // Modal states
  const [showModal, setShowModal] = useState(false);
  const [modalMode, setModalMode] = useState('create'); // create or edit
  const [modalType, setModalType] = useState(''); // disease, symptom, rule, scale
  const [modalData, setModalData] = useState({});

  useEffect(() => {
    loadSystemData();
  }, [id]);

  const loadSystemData = async () => {
    try {
      setLoading(true);
      const [systemRes, diseasesRes, symptomsRes, rulesRes, scalesRes] = await Promise.all([
        expertSystemAPI.getById(id),
        diseaseAPI.getAll(id),
        symptomAPI.getAll(id),
        ruleAPI.getAll(id),
        confidenceScaleAPI.getAll(id),
      ]);

      setSystem(systemRes.data.data);
      setDiseases(diseasesRes.data.data || []);
      setSymptoms(symptomsRes.data.data || []);
      setRules(rulesRes.data.data || []);
      setScales(scalesRes.data.data || []);
    } catch (error) {
      console.error('Error loading system data:', error);
      alert('Gagal memuat data sistem');
    } finally {
      setLoading(false);
    }
  };

  // Modal handlers
  const openModal = (type, mode = 'create', data = {}) => {
    setModalType(type);
    setModalMode(mode);
    setModalData(data);
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setModalData({});
  };

  // Disease handlers
  const handleSaveDisease = async (formData) => {
    try {
      if (modalMode === 'create') {
        await diseaseAPI.create(id, formData);
      } else {
        await diseaseAPI.update(id, modalData.id, formData);
      }
      await loadSystemData();
      closeModal();
      alert('Penyakit berhasil disimpan!');
    } catch (error) {
      console.error('Error saving disease:', error);
      alert('Gagal menyimpan penyakit!');
    }
  };

  const handleDeleteDisease = async (diseaseId, name) => {
    if (window.confirm(`Hapus penyakit "${name}"?`)) {
      try {
        await diseaseAPI.delete(id, diseaseId);
        await loadSystemData();
        alert('Penyakit berhasil dihapus!');
      } catch (error) {
        console.error('Error deleting disease:', error);
        alert('Gagal menghapus penyakit!');
      }
    }
  };

  // Symptom handlers
  const handleSaveSymptom = async (formData) => {
    try {
      if (modalMode === 'create') {
        await symptomAPI.create(id, formData);
      } else {
        await symptomAPI.update(id, modalData.id, formData);
      }
      await loadSystemData();
      closeModal();
      alert('Gejala berhasil disimpan!');
    } catch (error) {
      console.error('Error saving symptom:', error);
      alert('Gagal menyimpan gejala!');
    }
  };

  const handleDeleteSymptom = async (symptomId, name) => {
    if (window.confirm(`Hapus gejala "${name}"?`)) {
      try {
        await symptomAPI.delete(id, symptomId);
        await loadSystemData();
        alert('Gejala berhasil dihapus!');
      } catch (error) {
        console.error('Error deleting symptom:', error);
        alert('Gagal menghapus gejala!');
      }
    }
  };

  // Rule handlers
  const handleSaveRule = async (formData) => {
    try {
      await ruleAPI.create(id, formData);
      await loadSystemData();
      closeModal();
      alert('Aturan berhasil disimpan!');
    } catch (error) {
      console.error('Error saving rule:', error);
      alert('Gagal menyimpan aturan!');
    }
  };

  const handleDeleteRule = async (ruleId) => {
    if (window.confirm('Hapus aturan ini?')) {
      try {
        await ruleAPI.delete(id, ruleId);
        await loadSystemData();
        alert('Aturan berhasil dihapus!');
      } catch (error) {
        console.error('Error deleting rule:', error);
        alert('Gagal menghapus aturan!');
      }
    }
  };

  // Scale handlers
  const handleSaveScales = async (scalesData) => {
    try {
      await confidenceScaleAPI.bulkUpsert(id, scalesData);
      await loadSystemData();
      closeModal();
      alert('Skala keyakinan berhasil disimpan!');
    } catch (error) {
      console.error('Error saving scales:', error);
      alert('Gagal menyimpan skala!');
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
          <div className="flex justify-between items-start">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">{system?.name}</h1>
              <p className="text-gray-600 mb-3">{system?.description || 'Tidak ada deskripsi'}</p>
              <div className="flex gap-2">
                <span className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm font-medium">
                  {system?.field || 'Umum'}
                </span>
                <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                  system?.status === 'active' ? 'bg-green-100 text-green-800' :
                  system?.status === 'draft' ? 'bg-yellow-100 text-yellow-800' :
                  'bg-gray-100 text-gray-800'
                }`}>
                  {system?.status}
                </span>
              </div>
            </div>
            <Button
              variant="outline"
              icon={FiEdit}
              onClick={() => navigate(`/systems/${id}/edit`)}
            >
              Edit Sistem
            </Button>
          </div>
        </Card>
      </div>

      {/* Tabs */}
      <div className="bg-white rounded-lg shadow-sm mb-6">
        <div className="flex border-b overflow-x-auto">
          <button
            onClick={() => setActiveTab('diseases')}
            className={`px-6 py-4 font-semibold whitespace-nowrap transition-colors ${
              activeTab === 'diseases'
                ? 'border-b-2 border-blue-600 text-blue-600'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            Penyakit
          </button>
          <button
            onClick={() => setActiveTab('symptoms')}
            className={`px-6 py-4 font-semibold whitespace-nowrap transition-colors ${
              activeTab === 'symptoms'
                ? 'border-b-2 border-blue-600 text-blue-600'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            Gejala
          </button>
          <button
            onClick={() => setActiveTab('rules')}
            className={`px-6 py-4 font-semibold whitespace-nowrap transition-colors ${
              activeTab === 'rules'
                ? 'border-b-2 border-blue-600 text-blue-600'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            Aturan
          </button>
          <button
            onClick={() => setActiveTab('scales')}
            className={`px-6 py-4 font-semibold whitespace-nowrap transition-colors ${
              activeTab === 'scales'
                ? 'border-b-2 border-blue-600 text-blue-600'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            Skala Keyakinan
          </button>
        </div>
      </div>

      {/* Tab Content */}
      {activeTab === 'diseases' && (
        <DiseasesTab
          diseases={diseases}
          onAdd={() => openModal('disease', 'create')}
          onEdit={(disease) => openModal('disease', 'edit', disease)}
          onDelete={handleDeleteDisease}
        />
      )}

      {activeTab === 'symptoms' && (
        <SymptomsTab
          symptoms={symptoms}
          onAdd={() => openModal('symptom', 'create')}
          onEdit={(symptom) => openModal('symptom', 'edit', symptom)}
          onDelete={handleDeleteSymptom}
        />
      )}

      {activeTab === 'rules' && (
        <RulesTab
          rules={rules}
          diseases={diseases}
          symptoms={symptoms}
          onAdd={() => openModal('rule', 'create')}
          onDelete={handleDeleteRule}
        />
      )}

      {activeTab === 'scales' && (
        <ScalesTab
          scales={scales}
          onManage={() => openModal('scale', 'edit', scales)}
        />
      )}

      {/* Modal */}
      {showModal && (
        <Modal
          type={modalType}
          mode={modalMode}
          data={modalData}
          diseases={diseases}
          symptoms={symptoms}
          onClose={closeModal}
          onSaveDisease={handleSaveDisease}
          onSaveSymptom={handleSaveSymptom}
          onSaveRule={handleSaveRule}
          onSaveScales={handleSaveScales}
        />
      )}
    </Layout>
  );
};

// Diseases Tab Component
const DiseasesTab = ({ diseases, onAdd, onEdit, onDelete }) => (
  <Card variant="elevated">
    <div className="flex justify-between items-center mb-6">
      <h3 className="text-xl font-bold text-gray-900">Daftar Penyakit</h3>
      <Button variant="primary" icon={FiPlus} onClick={onAdd}>
        Tambah Penyakit
      </Button>
    </div>

    {diseases.length === 0 ? (
      <div className="text-center py-12">
        <p className="text-gray-500">Belum ada penyakit. Klik tombol di atas untuk menambahkan.</p>
      </div>
    ) : (
      <div className="space-y-3">
        {diseases.map((disease) => (
          <Card key={disease.id} variant="outlined">
            <div className="flex justify-between items-start">
              <div className="flex-1">
                <h4 className="font-semibold text-gray-900 text-lg">{disease.name}</h4>
                {disease.category && (
                  <p className="text-sm text-gray-600 mt-1">{disease.category}</p>
                )}
                {disease.description && (
                  <p className="text-sm text-gray-500 mt-2">{disease.description}</p>
                )}
              </div>
              <div className="flex gap-2 ml-4">
                <Button
                  variant="ghost"
                  size="sm"
                  icon={FiEdit}
                  onClick={() => onEdit(disease)}
                />
                <Button
                  variant="ghost"
                  size="sm"
                  icon={FiTrash2}
                  className="text-red-600 hover:bg-red-50"
                  onClick={() => onDelete(disease.id, disease.name)}
                />
              </div>
            </div>
          </Card>
        ))}
      </div>
    )}
  </Card>
);

// Symptoms Tab Component
const SymptomsTab = ({ symptoms, onAdd, onEdit, onDelete }) => (
  <Card variant="elevated">
    <div className="flex justify-between items-center mb-6">
      <h3 className="text-xl font-bold text-gray-900">Daftar Gejala</h3>
      <Button variant="primary" icon={FiPlus} onClick={onAdd}>
        Tambah Gejala
      </Button>
    </div>

    {symptoms.length === 0 ? (
      <div className="text-center py-12">
        <p className="text-gray-500">Belum ada gejala. Klik tombol di atas untuk menambahkan.</p>
      </div>
    ) : (
      <div className="space-y-3">
        {symptoms.map((symptom) => (
          <Card key={symptom.id} variant="outlined">
            <div className="flex justify-between items-start">
              <div className="flex-1">
                <h4 className="font-semibold text-gray-900 text-lg">{symptom.name}</h4>
                {symptom.description && (
                  <p className="text-sm text-gray-500 mt-2">{symptom.description}</p>
                )}
              </div>
              <div className="flex gap-2 ml-4">
                <Button
                  variant="ghost"
                  size="sm"
                  icon={FiEdit}
                  onClick={() => onEdit(symptom)}
                />
                <Button
                  variant="ghost"
                  size="sm"
                  icon={FiTrash2}
                  className="text-red-600 hover:bg-red-50"
                  onClick={() => onDelete(symptom.id, symptom.name)}
                />
              </div>
            </div>
          </Card>
        ))}
      </div>
    )}
  </Card>
);

// Rules Tab Component
const RulesTab = ({ rules, diseases, symptoms, onAdd, onDelete }) => (
  <Card variant="elevated">
    <div className="flex justify-between items-center mb-6">
      <h3 className="text-xl font-bold text-gray-900">Daftar Aturan</h3>
      <Button variant="primary" icon={FiPlus} onClick={onAdd}>
        Tambah Aturan
      </Button>
    </div>

    {rules.length === 0 ? (
      <div className="text-center py-12">
        <p className="text-gray-500">Belum ada aturan. Klik tombol di atas untuk menambahkan.</p>
      </div>
    ) : (
      <div className="space-y-3">
        {rules.map((rule) => {
          const disease = diseases.find(d => d.id === rule.disease_id);
          const symptom = symptoms.find(s => s.id === rule.symptom_id);
          const cf = (rule.mb - rule.md).toFixed(2);

          return (
            <Card key={rule.id} variant="outlined">
              <div className="flex justify-between items-center">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <span className="font-semibold text-gray-900">{disease?.name || 'Unknown'}</span>
                    <FiActivity className="h-4 w-4 text-gray-400" />
                    <span className="font-semibold text-gray-900">{symptom?.name || 'Unknown'}</span>
                  </div>
                  <div className="flex gap-4 text-sm text-gray-600">
                    <span>MB: <strong>{rule.mb}</strong></span>
                    <span>MD: <strong>{rule.md}</strong></span>
                    <span>CF: <strong className="text-blue-600">{cf}</strong></span>
                  </div>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  icon={FiTrash2}
                  className="text-red-600 hover:bg-red-50"
                  onClick={() => onDelete(rule.id)}
                />
              </div>
            </Card>
          );
        })}
      </div>
    )}
  </Card>
);

// Scales Tab Component
const ScalesTab = ({ scales, onManage }) => (
  <Card variant="elevated">
    <div className="flex justify-between items-center mb-6">
      <div>
        <h3 className="text-xl font-bold text-gray-900">Skala Tingkat Keyakinan User</h3>
        <p className="text-sm text-gray-600 mt-1">Skala ini digunakan user saat melakukan konsultasi</p>
      </div>
      <Button variant="primary" onClick={onManage}>
        Kelola Skala
      </Button>
    </div>

    {scales.length === 0 ? (
      <div className="text-center py-12">
        <p className="text-gray-500">Belum ada skala keyakinan. Klik "Kelola Skala" untuk menambahkan.</p>
      </div>
    ) : (
      <div className="space-y-3">
        {scales.map((scale, index) => (
          <div key={index} className="flex justify-between items-center p-4 bg-gray-50 rounded-lg">
            <span className="font-semibold text-gray-900">{scale.label}</span>
            <span className="text-blue-600 font-bold text-lg">{scale.value}</span>
          </div>
        ))}
      </div>
    )}
  </Card>
);

// Modal Component
const Modal = ({ type, mode, data, diseases, symptoms, onClose, onSaveDisease, onSaveSymptom, onSaveRule, onSaveScales }) => {
  const [formData, setFormData] = useState(data);

  useEffect(() => {
    if (type === 'scale' && mode === 'edit' && data.length === 0) {
      // Default scales
      setFormData([
        { label: 'Tidak Yakin', value: 0, order: 1 },
        { label: 'Kurang Yakin', value: 0.2, order: 2 },
        { label: 'Cukup Yakin', value: 0.4, order: 3 },
        { label: 'Yakin', value: 0.6, order: 4 },
        { label: 'Sangat Yakin', value: 0.8, order: 5 },
        { label: 'Pasti', value: 1, order: 6 },
      ]);
    } else if (type === 'scale') {
      // Add order if not exists
      const scalesWithOrder = data.map((scale, index) => ({
        ...scale,
        order: scale.order || index + 1
      }));
      setFormData(scalesWithOrder);
    }
  }, [type, mode, data]);

  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (type === 'disease') {
      onSaveDisease(formData);
    } else if (type === 'symptom') {
      onSaveSymptom(formData);
    } else if (type === 'rule') {
      onSaveRule({
        disease_id: parseInt(formData.disease_id),
        symptom_id: parseInt(formData.symptom_id),
        mb: parseFloat(formData.mb),
        md: parseFloat(formData.md),
      });
    } else if (type === 'scale') {
      // Ensure all scales have order
      const scalesWithOrder = formData.map((scale, index) => ({
        label: scale.label,
        value: parseFloat(scale.value),
        order: scale.order || index + 1
      }));
      onSaveScales(scalesWithOrder);
    }
  };

  const updateScale = (index, field, value) => {
    const newScales = [...formData];
    if (field === 'value') {
      newScales[index][field] = parseFloat(value);
    } else {
      newScales[index][field] = value;
    }
    setFormData(newScales);
  };

  const addScale = () => {
    setFormData([...formData, { 
      label: '', 
      value: 0, 
      order: formData.length + 1 
    }]);
  };

  const removeScale = (index) => {
    const newScales = formData.filter((_, i) => i !== index);
    // Re-order
    const reordered = newScales.map((scale, i) => ({
      ...scale,
      order: i + 1
    }));
    setFormData(reordered);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-lg max-w-lg w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          <h3 className="text-xl font-bold text-gray-900 mb-4">
            {mode === 'create' ? 'Tambah' : 'Edit'}{' '}
            {type === 'disease' ? 'Penyakit' : 
             type === 'symptom' ? 'Gejala' : 
             type === 'rule' ? 'Aturan' : 
             'Skala Keyakinan'}
          </h3>

          <form onSubmit={handleSubmit} className="space-y-4">
            {type === 'disease' && (
              <>
                <Input
                  label="Nama Penyakit"
                  value={formData.name || ''}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                />
                <Input
                  label="Kategori"
                  value={formData.category || ''}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                />
                <Textarea
                  label="Solusi"
                  value={formData.description || ''}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  rows={3}
                />
              </>
            )}

            {type === 'symptom' && (
              <>
                <Input
                  label="Nama Gejala"
                  value={formData.name || ''}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                />
                <Textarea
                  label="Deskripsi"
                  value={formData.description || ''}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  rows={3}
                />
              </>
            )}

            {type === 'rule' && (
              <>
                <Select
                  label="Penyakit"
                  value={formData.disease_id || ''}
                  onChange={(e) => setFormData({ ...formData, disease_id: e.target.value })}
                  options={diseases.map(d => ({ value: d.id, label: d.name }))}
                  required
                />
                <Select
                  label="Gejala"
                  value={formData.symptom_id || ''}
                  onChange={(e) => setFormData({ ...formData, symptom_id: e.target.value })}
                  options={symptoms.map(s => ({ value: s.id, label: s.name }))}
                  required
                />
                <div className="grid grid-cols-2 gap-4">
                  <Input
                    label="MB (Measure of Belief)"
                    type="number"
                    step="0.1"
                    min="0"
                    max="1"
                    value={formData.mb || 0.8}
                    onChange={(e) => setFormData({ ...formData, mb: e.target.value })}
                    required
                  />
                  <Input
                    label="MD (Measure of Disbelief)"
                    type="number"
                    step="0.1"
                    min="0"
                    max="1"
                    value={formData.md || 0.2}
                    onChange={(e) => setFormData({ ...formData, md: e.target.value })}
                    required
                  />
                </div>
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 text-sm">
                  <p className="text-gray-700"><strong>Info:</strong> CF = MB - MD</p>
                  <p className="text-gray-600 mt-1">MB: tingkat kepercayaan gejala menunjukkan penyakit</p>
                  <p className="text-gray-600">MD: tingkat ketidakpercayaan</p>
                </div>
              </>
            )}

            {type === 'scale' && (
              <>
                <div className="space-y-3">
                  {formData.map((scale, index) => (
                    <div key={index} className="flex gap-2 items-center">
                      <span className="text-gray-500 font-semibold w-8">{index + 1}.</span>
                      <Input
                        placeholder="Label"
                        value={scale.label}
                        onChange={(e) => updateScale(index, 'label', e.target.value)}
                        required
                      />
                      <Input
                        type="number"
                        step="0.1"
                        min="0"
                        max="1"
                        placeholder="0.8"
                        value={scale.value}
                        onChange={(e) => updateScale(index, 'value', e.target.value)}
                        className="w-32"
                        required
                      />
                      {formData.length > 1 && (
                        <button
                          type="button"
                          onClick={() => removeScale(index)}
                          className="p-2 text-red-600 hover:bg-red-50 rounded"
                        >
                          <FiTrash2 className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
                <Button
                  type="button"
                  variant="outline"
                  icon={FiPlus}
                  onClick={addScale}
                  fullWidth
                >
                  Tambah Skala
                </Button>
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 text-sm">
                  <p className="text-gray-700"><strong>Info:</strong></p>
                  <p className="text-gray-600 mt-1">Nilai harus antara 0 dan 1</p>
                  <p className="text-gray-600">Urutan otomatis berdasarkan posisi</p>
                </div>
              </>
            )}

            <div className="flex justify-end gap-2 pt-4">
              <Button type="button" variant="ghost" onClick={onClose}>
                Batal
              </Button>
              <Button type="submit" variant="primary">
                Simpan
              </Button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default SystemDetailPage;