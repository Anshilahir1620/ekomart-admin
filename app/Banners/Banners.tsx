'use client'
import { useEffect, useState } from 'react'
import TopHeading from '../components/TopHeading'
import CommonTable from '../components/commonTable'
import { AddCommonModal } from '../components/AddCommonModal'
import DeleteCommonModal from '../components/DeleteCommonModal'
import { apiService } from '../utils/apiService'
import { API_ENDPOINTS } from '../config/apiEndpoints'
import { toast } from 'react-toastify'
import AddBanners from './AddBanners'

interface Banner {
  id: number
  badge: string
  image: string
  title1: string
  title2: string
  subtitle?: string
}

const Banners = () => {
  const [banners, setBanners] = useState<Banner[]>([])
  const [loading, setLoading] = useState(false)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingBanner, setEditingBanner] = useState<Banner | null>(null)
  const [deleteBanner, setDeleteBanner] = useState<Banner | null>(null)
  const [isDeleting, setIsDeleting] = useState(false)

  const fetchBanners = async () => {
    setLoading(true)

    const res = await apiService.getAll<Banner>(API_ENDPOINTS.BANNERS)


    if (res.success) {
      const data = Array.isArray(res.data) ? res.data : [res.data]
      setBanners(data)
    } else {
      toast.error(res.error || 'Failed to load banners')
    }

    setLoading(false)
  }

  useEffect(() => {
    fetchBanners()
  }, [])

  const handleDeleteConfirm = async () => {
    if (!deleteBanner) return
    setIsDeleting(true)

    const res = await apiService.delete(API_ENDPOINTS.BANNERS, deleteBanner.id)

    if (res.success) {
      toast.success('Banner deleted')
      fetchBanners()
      setDeleteBanner(null)
    } else {
      toast.error('Delete failed')
    }

    setIsDeleting(false)
  }

  const normalizeImagePath = (p: string) => {
    if (!p) return '';
    if (p.startsWith('http')) return p;
    const baseUrl = process.env.NEXT_PUBLIC_BASE_URL?.replace(/\/$/, '') || 'http://localhost:8000';
    let path = p.replace(/\\/g, '/');
    if (path.startsWith('public/')) path = '/' + path;
    if (!path.startsWith('/public/')) {
      path = path.includes('/') ? `/public/${path.replace(/^\//, '')}` : `/public/banners/${path.replace(/^\//, '')}`;
    }
  console.log(`${baseUrl}${path}`)
    return `${baseUrl}${path}`;
    
  };

  const columns = [
    { key: 'id', label: 'ID' },

    {
      key: 'image',
      label: 'Image',
      render: (src: string) => (
        <img
          src={normalizeImagePath(src) || 'https://placehold.co/80x50'}
          className="h-10 w-16 rounded object-cover"
          onError={(e) => {
            const t = e.target as HTMLImageElement;
            t.onerror = null;
            t.src = 'https://placehold.co/80x50?text=No+Img';
          }}
        />
      ),
    },

    // ✅ FIXED KEYS
    { key: 'title1', label: 'Title 1' },
    { key: 'title2', label: 'Title 2' },
    { key: 'badge', label: 'Badge' },
  ]

  return (
    <div className="space-y-4">
      <TopHeading
        title="Banners"
        addButtonText="Add Banner"
        onAddNew={() => {
          setEditingBanner(null)
          setIsModalOpen(true)
        }}
      />

      {loading ? (
        <p className="text-center">Loading...</p>
      ) : (
        <CommonTable<Banner>
          columns={columns}
          data={banners}
          onEdit={(row) => {
            setEditingBanner(row)
            setIsModalOpen(true)
          }}
          onDelete={(row) => setDeleteBanner(row)}
        />
      )}

      {/* ADD / EDIT MODAL */}
      <AddCommonModal
        isOpen={isModalOpen}
        title={editingBanner ? 'Edit Banner' : 'Add Banner'}
        onClose={() => setIsModalOpen(false)}
      >
        <AddBanners
          bannerId={editingBanner?.id}
          onSuccess={() => {
            setIsModalOpen(false)
            fetchBanners()
          }}
          onCancel={() => setIsModalOpen(false)}
        />
      </AddCommonModal>

      <DeleteCommonModal
        isOpen={!!deleteBanner}
        title="Delete Banner"
        message={`Delete "${deleteBanner?.title1}" ?`}  // ✅ FIXED
        confirmText={isDeleting ? 'Deleting...' : 'Delete'}
        onCancel={() => setDeleteBanner(null)}
        onConfirm={handleDeleteConfirm}
      />
    </div>
  )
}

export default Banners