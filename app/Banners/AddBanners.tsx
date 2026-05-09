'use client'
import { FC, useEffect, useState } from 'react';
import { Formik, Form, Field, ErrorMessage } from 'formik';
import { toast } from 'react-toastify';
import * as Yup from 'yup';
import { apiService } from '../utils/apiService';
import { API_ENDPOINTS } from '../config/apiEndpoints';

interface FormValues {
    badge: string
    title1: string
    highlight: string
    title2: string
    desc1: string
    desc2: string
    alt: string
    image: string

}

interface AddBannersFormProps {
    bannerId?: number | string
    onSuccess?: () => void
    onCancel?: () => void
}

const validationSchema = Yup.object({
    badge: Yup.string().required('Badge is required'),
    title1: Yup.string().required('Title1 is required'),
    highlight: Yup.string().required('Highlight is required'),
    title2: Yup.string().required('Title2 is required'),
    desc1: Yup.string().required('Desc1 is required'),
    desc2: Yup.string().required('Desc2 is required'),
    image: Yup.string().required('img is Required '),
    alt: Yup.string().required('Alt text is required'),
})

const AddBanners: FC<AddBannersFormProps> = ({ bannerId, onSuccess, onCancel }) => {
    const [initialValues, setInitialValues] = useState<FormValues>({
        badge: '',
        title1: '',
        highlight: '',
        title2: '',
        desc1: '',
        desc2: '',
        image: '',
        alt: '',
    })

    const [selectedFile, setSelectedFile] = useState<File | null>(null)
    const [isEditMode, setIsEditMode] = useState(false)

    useEffect(() => {
        if (bannerId) {
            setIsEditMode(true)
            fetchBannerById(bannerId)
        }
    }, [bannerId])

    const fetchBannerById = async (id: number | string) => {
        const res = await apiService.getById(API_ENDPOINTS.BANNERS, id)

        if (res.success && res.data) {
            setInitialValues({
                badge: res.data.badge || '',
                title1: res.data.title1 || '',
                highlight: res.data.highlight || '',
                title2: res.data.title2 || '',
                desc1: res.data.desc1 || '',
                desc2: res.data.desc2 || '',
                alt: res.data.alt || '',
                image: res.data.image || '',
            })
        }
    }

    const normalizeImagePath = (path: string) => {
        if (!path) return '';
        if (path.startsWith('http')) return path;

        const baseUrl = process.env.NEXT_PUBLIC_BASE_URL?.replace(/\/$/, '') || 'http://localhost:8000';
        let p = String(path).trim().replace(/\\/g, '/');

        if (p.startsWith('public/')) p = '/' + p;
        if (!p.startsWith('/public/')) {
            p = p.includes('/') ? `/public/${p.replace(/^\//, '')}` : `/public/banners/${p.replace(/^\//, '')}`;
        }

        return `${baseUrl}${p}`;
    };

    const handleSubmit = async (values: FormValues, { setSubmitting, resetForm }: any) => {
        try {
            const formData = new FormData()

            formData.append('badge', values.badge)
            formData.append('title1', values.title1)
            formData.append('highlight', values.highlight)
            formData.append('title2', values.title2)
            formData.append('desc1', values.desc1)
            formData.append('desc2', values.desc2)
            formData.append('alt', values.alt)

            if (selectedFile) {
                formData.append('image', selectedFile)
            } else if (!isEditMode) {
                toast.error('Image required')
                setSubmitting(false)
                return
            }

            let res

            if (isEditMode && bannerId) {
                res = await apiService.update('banner/update', bannerId, formData)
            } else {
                res = await apiService.create('banner/add', formData)
            }

            if (res.success) {
                toast.success(`Banner ${isEditMode ? 'updated' : 'created'} successfully`)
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
                    <Form className="custom-form max-w-4xl ">

                        {/* ID */}
                        <div className="grid grid-cols-2 gap-4">
                            <div className="form-field">
                                <label htmlFor="id">ID</label>
                                <Field type="number" id="id" name="id" disabled />
                            </div>
                        </div>

                        {/* BADGE */}
                        <div className="grid grid-cols-2 gap-4">
                            <div className="form-field">
                                <label htmlFor="badge">Badge *</label>
                                <Field type="text" id="badge" name="badge" placeholder="Enter badge" />
                                <ErrorMessage name="badge" component="div" className="error-message" />
                            </div>
                        </div>

                        {/* TITLE1 */}
                        <div className="grid grid-cols-2 gap-4">
                            <div className="form-field">
                                <label htmlFor="title1">Title 1 *</label>
                                <Field type="text" id="title1" name="title1" placeholder="Enter title1" />
                                <ErrorMessage name="title1" component="div" className="error-message" />
                            </div>
                        </div>

                        {/* HIGHLIGHT */}
                        <div className="grid grid-cols-2 gap-4">
                            <div className="form-field">
                                <label htmlFor="highlight">Highlight *</label>
                                <Field type="text" id="highlight" name="highlight" placeholder="Enter highlight" />
                                <ErrorMessage name="highlight" component="div" className="error-message" />
                            </div>
                        </div>

                        {/* TITLE2 */}
                        <div className="grid grid-cols-2 gap-4">
                            <div className="form-field">
                                <label htmlFor="title2">Title 2 *</label>
                                <Field type="text" id="title2" name="title2" placeholder="Enter title2" />
                                <ErrorMessage name="title2" component="div" className="error-message" />
                            </div>
                        </div>

                        {/* DESC1 */}
                        <div className="grid grid-cols-2 gap-4">
                            <div className="form-field">
                                <label htmlFor="desc1">Description 1 *</label>
                                <Field type="text" id="desc1" name="desc1" placeholder="Enter desc1" />
                                <ErrorMessage name="desc1" component="div" className="error-message" />
                            </div>
                        </div>

                        {/* DESC2 */}
                        <div className="grid grid-cols-2 gap-4">
                            <div className="form-field">
                                <label htmlFor="desc2">Description 2 *</label>
                                <Field type="text" id="desc2" name="desc2" placeholder="Enter desc2" />
                                <ErrorMessage name="desc2" component="div" className="error-message" />
                            </div>
                        </div>

                        {/* ALT */}
                        <div className="grid grid-cols-2 gap-4">
                            <div className="form-field">
                                <label htmlFor="alt">Alt Text *</label>
                                <Field type="text" id="alt" name="alt" placeholder="Enter alt text" />
                                <ErrorMessage name="alt" component="div" className="error-message" />
                            </div>
                        </div>

                        {/* IMAGE (UNCHANGED UI) */}
                        <div className="w-full">
                            <div className="form-field">
                                <label className="font-medium">Banner Image</label>

                                <div className="mt-2 rounded-lg border border-dashed border-gray-300 p-4">
                                    <div className="flex items-center gap-4">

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

                                        <div className="flex-1">
                                            <p className="text-sm" style={{ color: '#595959' }}>
                                                PNG or JPG, max 2MB
                                            </p>

                                            <div className="mt-2 flex items-center gap-2">
                                                <input
                                                    id="image"
                                                    type="file"
                                                    accept="image/*"
                                                    onChange={(e) => setSelectedFile(e.target.files?.[0] ?? null)}
                                                    className="sr-only"
                                                />

                                                <label
                                                    htmlFor="image"
                                                    className="px-3 py-2 rounded-md text-sm font-medium cursor-pointer"
                                                    style={{ backgroundColor: '#4C7C3C', color: '#FFFFFF' }}
                                                >
                                                    {selectedFile ? 'Change Image' : 'Choose Image'}
                                                </label>

                                                {selectedFile && (
                                                    <button
                                                        type="button"
                                                        onClick={() => setSelectedFile(null)}
                                                        className="px-3 py-2 rounded-md text-sm font-medium"
                                                        style={{ backgroundColor: '#F5F5F5', color: '#0D150A' }}
                                                    >
                                                        Remove
                                                    </button>
                                                )}
                                            </div>

                                            {selectedFile && (
                                                <p className="mt-2 text-xs" style={{ color: '#595959' }}>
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
                            <button type="submit" className="btn-submit" disabled={isSubmitting}>
                                {isSubmitting
                                    ? (isEditMode ? 'Updating...' : 'Submitting...')
                                    : (isEditMode ? 'Update Banner' : 'Submit Banner')}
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
};

export default AddBanners;