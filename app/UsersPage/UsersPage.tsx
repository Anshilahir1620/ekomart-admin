'use client'

import { useEffect, useState } from 'react'
import TopHeading from '../components/TopHeading'
import CommonTable from '../components/commonTable'
import { AddCommonModal } from '../components/AddCommonModal'
import DeleteCommonModal from '../components/DeleteCommonModal'
import { toast } from 'react-toastify'
import { apiService } from '@/app/utils/apiService'

interface User {
  id: number
  name: string
  email: string
  mobile: string
  city: string
  state: string
  pincode: string
  address: string
  status: number
}

const UserData = () => {
  const [users, setUsers] = useState<User[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [isDeleteOpen, setIsDeleteOpen] = useState(false)
  const [deletingUser, setDeletingUser] = useState<User | null>(null)
  const [isDeleting, setIsDeleting] = useState(false)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingUser, setEditingUser] = useState<User | null>(null)

  const columns: {

    key: keyof User
    label: string
    render?: (value: any, row: User) => React.ReactNode
  }[] = [
      { key: 'id', label: 'ID' },
      { key: 'name', label: 'Name' },
      { key: 'email', label: 'Email' },
      { key: 'mobile', label: 'Mobile' },
      {
        key: 'status',
        label: 'Status',
        render: (value: number) => (
          <span className={value === 1 ? 'text-green-600' : 'text-red-500'}>
            {value === 1 ? 'Active' : 'Inactive'}
          </span>
        )
      }
    ]

  // ✅ Fetch Users
  const fetchUsers = async () => {
    setIsLoading(true)
    try {
      const response = await apiService.getAll<User>('users/')
      if (response.success && response.data) {
        // Ensure data is always an array since backend returns a single object
        const userData = Array.isArray(response.data) ? response.data : [response.data]
        setUsers(userData)
      } else {

        toast.error(response.error || 'Failed to load users')
      }
    } catch(error) {
      console.log("User Error ::",error)
      toast.error('Failed to load users')
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    fetchUsers()
  }, [])

  // ✅ Delete Flow
  const handleDelete = (user: User) => {
    setDeletingUser(user)
    setIsDeleteOpen(true)
  }

  const confirmDelete = async () => {
    if (!deletingUser) return

    setIsDeleting(true)
    try {
      const response = await apiService.delete("users/", deletingUser.id)
      if (response.success) {
        toast.success('User deleted successfully!')
        fetchUsers()
        setIsDeleteOpen(false)
        setDeletingUser(null)
      } else {
        toast.error(response.error || 'Failed to delete user')
      }
    } catch {
      toast.error('Failed to delete user')
    } finally {
      setIsDeleting(false)
    }
  }

  return (
    <div className="space-y-4">
      <TopHeading
        title="Users"
        onAddNew={() => {
          setEditingUser(null)
          setIsModalOpen(true)
        }}
        addButtonText="Add User"
      />

      {isLoading ? (
        <div className="text-center py-10">Loading users...</div>
      ) : (
        <CommonTable<User>
          columns={columns}
          data={users}
          itemsPerPage={10}
          onRefresh={fetchUsers}
          onEdit={(user) => {
            setEditingUser(user)
            setIsModalOpen(true)
          }}
          onDelete={handleDelete}
        />
      )}

      {/* Delete Modal */}
      <DeleteCommonModal
        isOpen={isDeleteOpen}
        onCancel={() => {
          setIsDeleteOpen(false)
          setDeletingUser(null)
        }}
        onConfirm={confirmDelete}
        title={
          deletingUser
            ? `Delete "${deletingUser.name}"`
            : 'Delete User'
        }
        message={
          deletingUser
            ? `Are you sure you want to delete "${deletingUser.name}"?`
            : 'Are you sure?'
        }
        confirmText={isDeleting ? 'Deleting...' : 'Delete'}
        cancelText="Cancel"
      />

      {/* Add/Edit Modal */}
      <AddCommonModal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false)
          setEditingUser(null)
        }}
        title={editingUser ? 'Edit User' : 'Add User'}
      >
        {/* Your form goes here */}
      </AddCommonModal>
    </div>
  )
}

export default UserData