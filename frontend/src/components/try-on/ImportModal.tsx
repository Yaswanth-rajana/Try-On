import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { X } from 'lucide-react';

interface DressImportModalProps {
    isOpen: boolean;
    onClose: () => void;
    onImport: (url: string, name: string, category: string) => Promise<void>;
}

const ImportModal: React.FC<DressImportModalProps> = ({ isOpen, onClose, onImport }) => {
    const [url, setUrl] = useState('');
    const [name, setName] = useState('');
    const [category, setCategory] = useState('tops');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const [inputType, setInputType] = useState<'url' | 'upload'>('upload'); // Default to upload as it's more common
    const [file, setFile] = useState<File | null>(null);
    const [preview, setPreview] = useState<string | null>(null);

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const selectedFile = e.target.files[0];
            if (selectedFile.size > 5 * 1024 * 1024) {
                setError("File size must be less than 5MB");
                return;
            }
            setFile(selectedFile);

            // Create preview
            const reader = new FileReader();
            reader.onloadend = () => {
                setPreview(reader.result as string);
                setUrl(reader.result as string); // Set URL to data URI
            };
            reader.readAsDataURL(selectedFile);
        }
    };

    const handleSubmit = async () => {
        if (!url) {
            setError(inputType === 'url' ? "Please enter a valid URL" : "Please select an image");
            return;
        }
        if (!name.trim()) {
            setError("Please enter a name for the item.");
            return;
        }
        setIsLoading(true);
        setError(null);
        try {
            await onImport(url, name, category);
            // Reset
            setUrl('');
            setName('');
            setCategory('tops');
            setFile(null);
            setPreview(null);
            onClose();
        } catch (err: any) {
            setError(err.message || "Failed to import image");
        } finally {
            setIsLoading(false);
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="bg-white rounded-2xl p-6 w-full max-w-md shadow-2xl border border-gray-100"
            >
                <div className="flex justify-between items-center mb-6">
                    <h2 className="text-xl font-bold text-gray-800">Import Your Dress</h2>
                    <button onClick={onClose}><X className="text-gray-400 hover:text-gray-600" /></button>
                </div>

                {error && (
                    <div className="mb-4 p-3 bg-red-50 text-red-600 rounded-lg text-sm flex items-center gap-2">
                        <span className="font-bold">Error:</span> {error}
                    </div>
                )}

                {/* Tabs */}
                <div className="flex gap-2 mb-6 p-1 bg-gray-100 rounded-xl">
                    <button
                        onClick={() => setInputType('upload')}
                        className={`flex-1 py-2 text-sm font-medium rounded-lg transition-all ${inputType === 'upload' ? 'bg-white text-blue-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
                    >
                        Upload Photo
                    </button>
                    <button
                        onClick={() => setInputType('url')}
                        className={`flex-1 py-2 text-sm font-medium rounded-lg transition-all ${inputType === 'url' ? 'bg-white text-blue-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
                    >
                        Image URL
                    </button>
                </div>

                <div className="space-y-4 mb-6">
                    {inputType === 'upload' ? (
                        <div className="space-y-2">
                            <label className="block text-sm font-medium text-gray-700">Choose Image</label>
                            <div className="relative border-2 border-dashed border-gray-300 rounded-xl p-8 hover:bg-gray-50 transition-colors text-center cursor-pointer">
                                <input
                                    type="file"
                                    accept="image/*"
                                    onChange={handleFileChange}
                                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                                />
                                {preview ? (
                                    <div className="relative h-32 w-full flex justify-center">
                                        <img src={preview} alt="Preview" className="h-full object-contain rounded-lg" />
                                    </div>
                                ) : (
                                    <div className="text-gray-500">
                                        <p className="text-sm font-medium">Click to upload or drag and drop</p>
                                        <p className="text-xs mt-1">PNG, JPG up to 5MB</p>
                                    </div>
                                )}
                            </div>
                        </div>
                    ) : (
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Image URL</label>
                            <input
                                type="url"
                                value={url}
                                onChange={(e) => setUrl(e.target.value)}
                                disabled={isLoading}
                                placeholder="https://example.com/dress.jpg"
                                className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none disabled:opacity-50"
                            />
                        </div>
                    )}

                    {/* Common Fields */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
                        <input
                            type="text"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            disabled={isLoading}
                            placeholder="e.g., Red Summer Dress"
                            className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none disabled:opacity-50"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
                        <select
                            value={category}
                            onChange={(e) => setCategory(e.target.value)}
                            disabled={isLoading}
                            className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none disabled:opacity-50"
                        >
                            <option value="tops">Top</option>
                            <option value="bottoms">Bottom</option>
                            <option value="dresses">Dress</option>
                            <option value="shoes">Shoes</option>
                            <option value="accessories">Accessory</option>
                        </select>
                    </div>
                </div>

                <div className="flex justify-end gap-3">
                    <button
                        onClick={onClose}
                        disabled={isLoading}
                        className="px-5 py-2.5 rounded-xl text-gray-500 hover:bg-gray-100 transition disabled:opacity-50"
                    >
                        Cancel
                    </button>
                    <button
                        onClick={handleSubmit}
                        disabled={isLoading || !url || !name}
                        className="px-5 py-2.5 rounded-xl bg-blue-600 text-white hover:bg-blue-700 transition shadow-lg shadow-blue-200 disabled:opacity-50 flex items-center gap-2"
                    >
                        {isLoading && <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />}
                        {isLoading ? 'Saving...' : 'Import Dress'}
                    </button>
                </div>
            </motion.div>
        </div>
    );
};

export default ImportModal;
