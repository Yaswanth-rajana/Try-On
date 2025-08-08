import React, { useState } from 'react';
import { Link, X, RotateCw } from 'lucide-react';

interface DressImportModalProps {
  isOpen: boolean;
  onClose: () => void;
  onImport: (url: string) => void;
}

const DressImportModal: React.FC<DressImportModalProps> = ({ isOpen, onClose, onImport }) => {
  const [url, setUrl] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleImport = () => {
    setIsLoading(true);
    // Simulate API call
    setTimeout(() => {
      onImport(url);
      setIsLoading(false);
      onClose();
    }, 1500);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl p-6 max-w-md w-full">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-xl font-bold flex items-center gap-2">
            <Link className="text-blue-500" />
            Import Dress from Web
          </h3>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-700">
            <X />
          </button>
        </div>
        
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Image URL
            </label>
            <input
              type="url"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://example.com/dress.jpg"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>
          
          <div className="pt-2">
            <button
              onClick={handleImport}
              disabled={isLoading || !url}
              className={`w-full py-3 rounded-lg font-medium flex items-center justify-center gap-2 ${
                isLoading || !url
                  ? 'bg-gray-300 text-gray-500'
                  : 'bg-gradient-to-r from-blue-600 to-purple-600 text-white hover:shadow-lg'
              }`}
            >
              {isLoading ? (
                <>
                  <RotateCw className="animate-spin h-5 w-5" />
                  Processing...
                </>
              ) : (
                'Import Dress'
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DressImportModal;