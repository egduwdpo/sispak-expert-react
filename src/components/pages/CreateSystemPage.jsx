import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FiArrowLeft, FiSave, FiInfo } from 'react-icons/fi';
import Layout from '../layout/Layout';
import Card from '../ui/Card';
import Button from '../ui/Button';
import Input from '../ui/Input';
import Textarea from '../ui/Textarea';
import Select from '../ui/Select';
import { expertSystemAPI } from '../../api/apiClient';

const CreateSystemPage = () => {
  const navigate = useNavigate();
  
  const [formData, setFormData] = useState({
    name: '',
    field: '',
    description: '',
    target_user: '',
    status: 'draft',
  });

  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    
    // Clear error for this field
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.name.trim()) {
      newErrors.name = 'Nama sistem harus diisi';
    }

    if (!formData.field.trim()) {
      newErrors.field = 'Bidang/kategori harus diisi';
    }

    if (!formData.description.trim()) {
      newErrors.description = 'Deskripsi harus diisi';
    } else if (formData.description.trim().length < 20) {
      newErrors.description = 'Deskripsi minimal 20 karakter';
    }

    if (!formData.status) {
      newErrors.status = 'Status harus dipilih';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    setLoading(true);

    try {
      const response = await expertSystemAPI.create(formData);
      const systemId = response.data.data.id;
      
      alert('Sistem pakar berhasil dibuat!');
      navigate(`/systems/${systemId}`);
    } catch (error) {
      console.error('Error creating system:', error);
      
      if (error.response?.data?.errors) {
        setErrors(error.response.data.errors);
      } else {
        alert(error.response?.data?.message || 'Gagal membuat sistem pakar. Silakan coba lagi.');
      }
    } finally {
      setLoading(false);
    }
  };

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

        <div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Buat Sistem Pakar Baru
          </h1>
          <p className="text-gray-600">
            Isi informasi dasar untuk sistem pakar Anda
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Form */}
        <div className="lg:col-span-2">
          <Card variant="elevated">
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* System Name */}
              <Input
                label="Nama Sistem Pakar"
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="Contoh: Sistem Pakar Diagnosa Penyakit Kulit"
                error={errors.name}
                required
                disabled={loading}
              />

              {/* Field/Category */}
              <Input
                label="Bidang/Kategori"
                name="field"
                value={formData.field}
                onChange={handleChange}
                placeholder="Contoh: Kesehatan, Pertanian, Teknologi"
                error={errors.field}
                helperText="Bidang atau kategori sistem pakar"
                required
                disabled={loading}
              />

              {/* Description */}
              <Textarea
                label="Deskripsi"
                name="description"
                value={formData.description}
                onChange={handleChange}
                placeholder="Jelaskan tujuan dan fungsi sistem pakar ini..."
                error={errors.description}
                helperText="Minimal 20 karakter"
                rows={5}
                maxLength={500}
                showCharCount
                required
                disabled={loading}
              />

              {/* Target User */}
              <Input
                label="Target Pengguna"
                name="target_user"
                value={formData.target_user}
                onChange={handleChange}
                placeholder="Contoh: Masyarakat umum, Mahasiswa, Petani"
                helperText="Siapa yang akan menggunakan sistem ini?"
                disabled={loading}
              />

              {/* Status */}
              <Select
                label="Status"
                name="status"
                value={formData.status}
                onChange={handleChange}
                error={errors.status}
                options={[
                  { value: 'draft', label: 'Draft - Masih dalam pengembangan' },
                  { value: 'active', label: 'Active - Siap digunakan user' },
                  { value: 'inactive', label: 'Inactive - Tidak aktif' },
                ]}
                helperText="Status sistem pakar"
                required
                disabled={loading}
              />

              {/* Submit Buttons */}
              <div className="flex gap-3 pt-4 border-t">
                <Button
                  type="submit"
                  variant="primary"
                  icon={FiSave}
                  loading={loading}
                  disabled={loading}
                  className="flex-1"
                >
                  {loading ? 'Menyimpan...' : 'Simpan Sistem'}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => navigate('/dashboard')}
                  disabled={loading}
                >
                  Batal
                </Button>
              </div>
            </form>
          </Card>
        </div>

        {/* Info Sidebar */}
        <div className="lg:col-span-1">
          <Card variant="elevated" className="sticky top-20">
            <div className="flex items-start gap-3 mb-4">
              <div className="p-2 bg-blue-100 rounded-lg">
                <FiInfo className="h-5 w-5 text-blue-600" />
              </div>
              <div>
                <h3 className="font-semibold text-gray-900 mb-1">
                  Panduan Membuat Sistem Pakar
                </h3>
              </div>
            </div>

            <div className="space-y-4 text-sm">
              <div>
                <p className="font-semibold text-gray-900 mb-2">1. Informasi Dasar</p>
                <p className="text-gray-600">
                  Isi informasi dasar sistem pakar seperti nama, bidang, dan deskripsi.
                </p>
              </div>

              <div>
                <p className="font-semibold text-gray-900 mb-2">2. Tambah Penyakit</p>
                <p className="text-gray-600">
                  Setelah sistem dibuat, tambahkan daftar penyakit yang akan didiagnosa.
                </p>
              </div>

              <div>
                <p className="font-semibold text-gray-900 mb-2">3. Tambah Gejala</p>
                <p className="text-gray-600">
                  Tambahkan gejala-gejala yang dapat dipilih oleh user.
                </p>
              </div>

              <div>
                <p className="font-semibold text-gray-900 mb-2">4. Buat Aturan</p>
                <p className="text-gray-600">
                  Hubungkan penyakit dengan gejala menggunakan nilai MB dan MD.
                </p>
              </div>

              <div>
                <p className="font-semibold text-gray-900 mb-2">5. Atur Skala Keyakinan</p>
                <p className="text-gray-600">
                  Tentukan skala tingkat keyakinan yang akan digunakan user.
                </p>
              </div>

              <div>
                <p className="font-semibold text-gray-900 mb-2">6. Aktifkan Sistem</p>
                <p className="text-gray-600">
                  Ubah status menjadi "Active" agar user dapat menggunakan sistem.
                </p>
              </div>
            </div>

            <div className="mt-6 pt-6 border-t">
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3">
                <p className="text-xs font-semibold text-gray-900 mb-1">
                  Tips:
                </p>
                <p className="text-xs text-gray-700">
                  Gunakan status "Draft" jika sistem masih dalam pengembangan. 
                  Ubah ke "Active" setelah semua data lengkap.
                </p>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </Layout>
  );
};

export default CreateSystemPage;