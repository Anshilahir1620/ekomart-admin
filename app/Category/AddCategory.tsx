'use client'

import { FC, useEffect, useState } from 'react'
import { Formik, Form, Field, ErrorMessage } from 'formik'
import { toast } from 'react-toastify'
import * as Yup from 'yup'

import { apiService } from '../utils/apiService'
import { API_ENDPOINTS } from '../config/apiEndpoints'

interface FormValues {
    name: string
    slug: string
    status: number
    image: string
}

interface AddCategoryFormProps {
    categoryId?: number | string
    onSuccess?: () => void
    onCancel?: () => void
}

const validationSchema = Yup.object({
    name: Yup.string().required('Category name is required'),
    status: Yup.number().required('Status is required'),
})

const AddCategory: FC<AddCategoryFormProps> = ({
    categoryId,
    onSuccess,
    onCancel
}) => {

    const [initialValues, setInitialValues] = useState<FormValues>({
        name: '',
        slug: '',
        status: 1,
        image: '',
    })

    const [selectedFile, setSelectedFile] = useState<File | null>(null)
    const [isEditMode, setIsEditMode] = useState(false)

    useEffect(() => {
        if (categoryId) {
            setIsEditMode(true)
            fetchCategoryById(categoryId)
        }
    }, [categoryId])

    const fetchCategoryById = async (id: number | string) => {
        try {

            const res = await apiService.getById(
                API_ENDPOINTS.CATEGORY,
                id
            )

            if (res.success && res.data) {

                setInitialValues({
                    name: res.data.name || '',
                    slug: res.data.slug || '',
                    status: res.data.status || 1,
                    image: res.data.image || '',
                })

            } else {
                toast.error('Failed to fetch category')
            }

        } catch (err) {
            console.error(err)
            toast.error('Fetch failed')
        }
    }

    const normalizeImagePath = (path: string) => {
        if (!path) return '';
        if (path.startsWith('http')) return path;

        const baseUrl = process.env.NEXT_PUBLIC_BASE_URL?.replace(/\/$/, '') || 'http://localhost:8000';
        let p = String(path).trim().replace(/\\/g, '/');

        if (p.startsWith('public/')) p = '/' + p;
        if (!p.startsWith('/public/')) {
            p = p.includes('/') ? `/public/${p.replace(/^\//, '')}` : `/public/categories/${p.replace(/^\//, '')}`;
        }

        return `${baseUrl}${p}`;
    };

    const generateSlug = (text: string) => {
        return text
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/^-+|-+$/g, '')
    }

    const handleSubmit = async (
        values: FormValues,
        { setSubmitting, resetForm }: any
    ) => {

        try {

            const formData = new FormData()

            formData.append('name', values.name)
            formData.append('slug', generateSlug(values.name))
            formData.append('status', String(values.status))

            if (selectedFile) {
                formData.append('image', selectedFile)
            }

            let res

            if (isEditMode && categoryId !== undefined && categoryId !== null) {
                res = await apiService.update(
                    'category/update',
                    categoryId,
                    formData
                )
            } else {

                res = await apiService.create(
                    'category/add',
                    formData
                )
            }

            if (res.success) {

                toast.success(
                    `Category ${isEditMode ? 'updated' : 'created'} successfully`
                )

                resetForm()
                setSelectedFile(null)

                onSuccess?.()

            } else {
                toast.error(res.error || 'Failed')
            }

        } catch (err) {

            console.error(err)
            toast.error('Submit failed')

        } finally {
            setSubmitting(false)
        }
    }

    return (
        <div className="form-container">

            <Formik
                initialValues={initialValues}
                validationSchema={validationSchema}
                onSubmit={handleSubmit}
                enableReinitialize
            >

                {({ isSubmitting }) => (

                    <Form className="custom-form">

                        {/* NAME */}
                        <div className="form-field">
                            <label htmlFor="name">
                                Category Name *
                            </label>

                            <Field
                                type="text"
                                id="name"
                                name="name"
                                placeholder="Enter category name"
                            />

                            <ErrorMessage
                                name="name"
                                component="div"
                                className="error-message"
                            />
                        </div>

                        {/* STATUS */}
                        <div className="form-field">
                            <label htmlFor="status">
                                Status *
                            </label>

                            <Field
                                as="select"
                                id="status"
                                name="status"
                            >
                                <option value={1}>Active</option>
                                <option value={0}>Inactive</option>
                            </Field>

                            <ErrorMessage
                                name="status"
                                component="div"
                                className="error-message"
                            />
                        </div>

                        {/* IMAGE */}
                        <div className="w-full">

                            <div className="form-field">

                                <label className="font-medium">
                                    Category Image
                                </label>

                                <div className="mt-2 rounded-lg border border-dashed border-gray-300 p-4">

                                    <div className="flex items-center gap-4">

                                        {/* PREVIEW */}
                                        <div className="h-24 w-40 rounded bg-gray-50 overflow-hidden flex items-center justify-center">

                                            <img
                                                src={
                                                    selectedFile
                                                        ? URL.createObjectURL(selectedFile)
                                                        : initialValues.image
                                                            ? normalizeImagePath(initialValues.image)
                                                            : 'https://placehold.co/240x96?text=Image'
                                                }
                                                alt="preview"
                                                className="h-full w-full object-cover"
                                                onError={(e) => {
                                                    const t = e.target as HTMLImageElement
                                                    t.onerror = null
                                                    t.src = 'https://placehold.co/240x96?text=Image'
                                                }}
                                            />

                                        </div>

                                        {/* FILE INPUT */}
                                        <div className="flex-1">

                                            <p
                                                className="text-sm"
                                                style={{ color: '#595959' }}
                                            >
                                                PNG or JPG, max 2MB
                                            </p>

                                            <div className="mt-2 flex items-center gap-2">

                                                <input
                                                    id="image"
                                                    type="file"
                                                    accept="image/*"
                                                    className="sr-only"
                                                    onChange={(e) => {

                                                        const file = e.target.files?.[0]

                                                        if (!file) return

                                                        if (file.size > 2 * 1024 * 1024) {
                                                            toast.error('Max file size is 2MB')
                                                            return
                                                        }

                                                        setSelectedFile(file)
                                                    }}
                                                />

                                                <label
                                                    htmlFor="image"
                                                    className="px-3 py-2 rounded-md text-sm font-medium cursor-pointer"
                                                    style={{
                                                        backgroundColor: '#4C7C3C',
                                                        color: '#FFFFFF'
                                                    }}
                                                >
                                                    {selectedFile
                                                        ? 'Change Image'
                                                        : 'Choose Image'}
                                                </label>

                                                {selectedFile && (
                                                    <button
                                                        type="button"
                                                        onClick={() => setSelectedFile(null)}
                                                        className="px-3 py-2 rounded-md text-sm font-medium"
                                                        style={{
                                                            backgroundColor: '#F5F5F5',
                                                            color: '#0D150A'
                                                        }}
                                                    >
                                                        Remove
                                                    </button>
                                                )}

                                            </div>

                                            {selectedFile && (
                                                <p
                                                    className="mt-2 text-xs"
                                                    style={{ color: '#595959' }}
                                                >
                                                    {selectedFile.name}
                                                </p>
                                            )}

                                        </div>

                                    </div>

                                </div>

                            </div>

                        </div>

                        {/* ACTIONS */}
                        <div className="form-actions">

                            <button
                                type="submit"
                                className="btn-submit"
                                disabled={isSubmitting}
                            >
                                {isSubmitting
                                    ? (isEditMode ? 'Updating...' : 'Submitting...')
                                    : (isEditMode ? 'Update Category' : 'Submit Category')}
                            </button>

                            <button
                                type="button"
                                className="btn-reset"
                                onClick={onCancel}
                                disabled={isSubmitting}
                            >
                                Cancel
                            </button>

                        </div>

                    </Form>
                )}

            </Formik>

        </div>
    )
}

export default AddCategory