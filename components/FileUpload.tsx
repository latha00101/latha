import React, { useRef, useState } from 'react';
import { Upload, X, Image as ImageIcon } from 'lucide-react';

interface FileUploadProps {
  onFileSelect: (base64: string, mimeType: string) => void;
  onClear: () => void;
}

const FileUpload: React.FC<FileUploadProps> = ({ onFileSelect, onClear }) => {
  const [preview, setPreview] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      processFile(file);
    }
  };

  const processFile = (file: File) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const result = reader.result as string;
      setPreview(result);
      
      // Extract base64 data only (remove data:image/png;base64, prefix)
      const base64Data = result.split(',')[1];
      onFileSelect(base64Data, file.type);
    };
    reader.readAsDataURL(file);
  };

  const clearFile = (e: React.MouseEvent) => {
    e.stopPropagation();
    setPreview(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
    onClear();
  };

  return (
    <div 
      className={`relative border-2 border-dashed rounded-xl p-6 transition-all duration-200 cursor-pointer group ${
        preview ? 'border-blue-200 bg-blue-50/50' : 'border-slate-300 hover:border-blue-400 hover:bg-slate-50'
      }`}
      onClick={() => fileInputRef.current?.click()}
    >
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileChange}
        accept="image/*"
        className="hidden"
      />

      {preview ? (
        <div className="relative h-48 w-full flex items-center justify-center">
          <img 
            src={preview} 
            alt="Architecture Diagram" 
            className="max-h-full max-w-full object-contain rounded shadow-sm"
          />
          <button
            onClick={clearFile}
            className="absolute -top-3 -right-3 p-1.5 bg-white rounded-full shadow-md text-slate-500 hover:text-red-500 transition-colors border border-slate-100"
          >
            <X size={16} />
          </button>
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center space-y-3 text-slate-500 py-8">
          <div className="p-4 bg-slate-100 rounded-full group-hover:bg-blue-100 transition-colors">
            <Upload size={24} className="text-slate-400 group-hover:text-blue-500" />
          </div>
          <div className="text-center">
            <p className="font-medium text-slate-700">Click to upload diagram</p>
            <p className="text-sm text-slate-400">or drag and drop (PNG, JPG)</p>
          </div>
        </div>
      )}
    </div>
  );
};

export default FileUpload;
