import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { FiArrowLeft, FiSave, FiTrash2 } from 'react-icons/fi';
import Layout from '../layout/Layout';
import Card from '../ui/Card';
import Button from '../ui/Button';
import Input from '../ui/Input';
import Textarea from '../ui/Textarea';
import Select from '../ui/Select';
import { expertSystemAPI } from '../../api/apiClient';

const EditSystemPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  
  const [formData, setFormData] = useState({
    name: '',
    field: '',
    description: '',
    target_user: '',
    status: '',
  });

  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    loadSystemData();
  }, [id]);

  const loadSystemData = async () => {
    try {
      setLoading(true);
      const response = await expertSystemAPI.getById(id);
      const system = response.data.data;
      
      setFormData({
        name: system.name || '',
        field: system.field || '',
        description: system.description || '',
        target_user: system.target_user || '',
        status: system.status || 'draft',
      });
    } catch (error) {
      console.error('Error loading system:', error);
      alert('Gagal memuat data sistem');
      navigate('/dashboard');
    } finally {
      setLoading(false);
    }
  };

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

    setSaving(true);

    try {
      await expertSystemAPI.update(id, formData);
      
      alert('Sistem pakar berhasil diupdate!');
      navigate(`/systems/${id}`);
    } catch (error) {
      console.error('Error updating system:', error);
      
      if (error.response?.data?.errors) {
        setErrors(error.response.data.errors);
      } else {
        alert(error.response?.data?.message || 'Gagal mengupdate sistem pakar. Silakan coba lagi.');
      }
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm(`Apakah Anda yakin ingin menghapus sistem "${formData.name}"?\n\nSemua data termasuk penyakit, gejala, dan aturan akan terhapus!`)) {
      return;
    }

    setDeleting(true);

    try {
      await expertSystemAPI.delete(id);
      
      alert('Sistem pakar berhasil dihapus!');
      navigate('/dashboard');
    } catch (error) {
      console.error('Error deleting system:', error);
      alert(error.response?.data?.message || 'Gagal menghapus sistem pakar. Silakan coba lagi.');
    } finally {
      setDeleting(false);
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
          onClick={() => navigate(`/systems/${id}`)}
          className="mb-4"
        >
          Kembali
        </Button>

        <div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Edit Sistem Pakar
          </h1>
          <p className="text-gray-600">
            Update informasi sistem pakar Anda
          </p>
        </div>
      </div>

      <div className="max-w-3xl">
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
              disabled={saving || deleting}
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
              disabled={saving || deleting}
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
              disabled={saving || deleting}
            />

            {/* Target User */}
            <Input
              label="Target Pengguna"
              name="target_user"
              value={formData.target_user}
              onChange={handleChange}
              placeholder="Contoh: Masyarakat umum, Mahasiswa, Petani"
              helperText="Siapa yang akan menggunakan sistem ini?"
              disabled={saving || deleting}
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
              disabled={saving || deleting}
            />

            {/* Submit Buttons */}
            <div className="flex flex-col sm:flex-row gap-3 pt-4 border-t">
              <Button
                type="submit"
                variant="primary"
                icon={FiSave}
                loading={saving}
                disabled={saving || deleting}
                className="flex-1"
              >
                {saving ? 'Menyimpan...' : 'Simpan Perubahan'}
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => navigate(`/systems/${id}`)}
                disabled={saving || deleting}
              >
                Batal
              </Button>
            </div>
          </form>

          {/* Delete Section */}
          <div className="mt-8 pt-8 border-t">
            <div className="bg-red-50 border border-red-200 rounded-lg p-4">
              
              <Button
                variant="danger"
                icon={FiTrash2}
                onClick={handleDelete}
                loading={deleting}
                disabled={saving || deleting}
              >
                {deleting ? 'Menghapus...' : 'Hapus Sistem Pakar'}
              </Button>
              <p className="text-sm text-red-700 mb-4">
                Menghapus sistem pakar akan menghapus semua data termasuk penyakit, gejala, aturan, 
                dan riwayat konsultasi. Tindakan ini tidak dapat dibatalkan.
              </p>
            </div>
          </div>
        </Card>
      </div>
    </Layout>
  );
};

export default EditSystemPage;