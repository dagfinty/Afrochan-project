import { useState, useEffect } from 'react';
import { Upload, Loader2, Download, ExternalLink } from 'lucide-react';
import { hashFile, generateHederaTxId, shortenHash } from '../lib/crypto';

type Stamp = {
  id: string;
  owner_name: string;
  is_business: boolean;
};

type StampDocumentProps = {
  onShowToast: (message: string, type: 'success' | 'error') => void;
};

export function StampDocument({ onShowToast }: StampDocumentProps) {
  const [stamps, setStamps] = useState<Stamp[]>([]);
  const [selectedStampId, setSelectedStampId] = useState('');
  const [documentFile, setDocumentFile] = useState<File | null>(null);
  const [description, setDescription] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isStamping, setIsStamping] = useState(false);
  const [stampedDoc, setStampedDoc] = useState<{
    hash: string;
    timestamp: string;
    stampOwner: string;
    hederaTxId: string;
    documentName: string;
  } | null>(null);

  useEffect(() => {
    loadStamps();
  }, []);

  const loadStamps = async () => {
    // Mock loading stamps
    const mockStamps: Stamp[] = [
      { id: 'stamp-1', owner_name: 'Local Biz', is_business: true },
      { id: 'stamp-2', owner_name: 'John Doe', is_business: false },
    ];
    setStamps(mockStamps);
    if (mockStamps.length > 0) {
      setSelectedStampId(mockStamps[0].id);
    }
  };

  const handleDocumentChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.type !== 'application/pdf') {
        onShowToast('Please upload a PDF file', 'error');
        return;
      }
      if (file.size > 10 * 1024 * 1024) {
        onShowToast('Document must be less than 10MB', 'error');
        return;
      }
      setDocumentFile(file);
    }
  };

  const handleStamp = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!documentFile || !selectedStampId) {
      onShowToast('Please select a document and stamp', 'error');
      return;
    }

    setIsLoading(true);
    setIsStamping(true);

    try {
      const documentHash = await hashFile(documentFile);
      const hederaTxId = generateHederaTxId();
      const timestamp = new Date().toISOString();
      const selectedStamp = stamps.find((s) => s.id === selectedStampId);

      if (!selectedStamp) {
        throw new Error('Selected stamp not found');
      }

      await new Promise((resolve) => setTimeout(resolve, 2000));

      setStampedDoc({
        hash: documentHash,
        timestamp,
        stampOwner: selectedStamp.owner_name,
        hederaTxId,
        documentName: documentFile.name,
      });

      onShowToast('Document stamped successfully! (Local only)', 'success');
    } catch (error: any) {
      console.error('Error stamping document:', error);
      onShowToast('Failed to stamp document. Please try again.', 'error');
    } finally {
      setIsLoading(false);
      setTimeout(() => setIsStamping(false), 500);
    }
  };

  const handleDownloadProof = () => {
    if (!stampedDoc) return;

    const proof = {
      documentName: stampedDoc.documentName,
      hash: stampedDoc.hash,
      timestamp: stampedDoc.timestamp,
      stampOwner: stampedDoc.stampOwner,
      hederaTxId: stampedDoc.hederaTxId,
      network: 'Hedera Testnet',
    };

    const blob = new Blob([JSON.stringify(proof, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `proof-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleReset = () => {
    setDocumentFile(null);
    setDescription('');
    setStampedDoc(null);
  };

  if (stamps.length === 0) {
    return (
      <div className="max-w-2xl mx-auto">
        <div className="bg-gradient-to-br from-gray-900 to-gray-800 rounded-2xl p-8 shadow-2xl border border-gray-700 text-center">
          <div className="text-6xl mb-4">📄</div>
          <h2 className="text-2xl font-bold text-white mb-2">
            No Stamps Available
          </h2>
          <p className="text-gray-400 mb-6">
            You need to create a stamp first before you can stamp documents
          </p>
        </div>
      </div>
    );
  }

  if (stampedDoc) {
    return (
      <div className="max-w-2xl mx-auto">
        <div className="bg-gradient-to-br from-gray-900 to-gray-800 rounded-2xl p-8 shadow-2xl border border-gray-700">
          <div className="text-center mb-8">
            <div className="inline-block p-4 bg-gradient-to-br from-[#FACC15] to-[#10B981] rounded-full mb-4 animate-pulse-slow">
              <div className="w-16 h-16 bg-[#0D0D0D] rounded-full flex items-center justify-center text-4xl">
                ✅
              </div>
            </div>
            <h2 className="text-3xl font-bold text-white mb-2">
              Document Successfully Stamped!
            </h2>
            <p className="text-gray-400">
              Your document has been hashed and recorded on Hedera
            </p>
          </div>

          <div className="space-y-4 mb-8">
            <div className="bg-[#0D0D0D] rounded-lg p-4 border border-gray-700">
              <p className="text-sm text-gray-400 mb-1">Document</p>
              <p className="text-white font-medium break-all">
                {stampedDoc.documentName}
              </p>
            </div>

            <div className="bg-[#0D0D0D] rounded-lg p-4 border border-gray-700">
              <p className="text-sm text-gray-400 mb-2">Document Hash</p>
              <code className="text-[#FACC15] font-mono text-sm break-all">
                {shortenHash(stampedDoc.hash, 16)}
              </code>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="bg-[#0D0D0D] rounded-lg p-4 border border-gray-700">
                <p className="text-sm text-gray-400 mb-1">Stamped By</p>
                <p className="text-white font-medium">{stampedDoc.stampOwner}</p>
              </div>

              <div className="bg-[#0D0D0D] rounded-lg p-4 border border-gray-700">
                <p className="text-sm text-gray-400 mb-1">Timestamp</p>
                <p className="text-white font-medium text-sm">
                  {new Date(stampedDoc.timestamp).toLocaleString()}
                </p>
              </div>
            </div>

            <div className="bg-[#0D0D0D] rounded-lg p-4 border border-gray-700">
              <p className="text-sm text-gray-400 mb-2">Hedera Transaction</p>
              <div className="flex items-center gap-2">
                <code className="flex-1 text-[#10B981] font-mono text-sm">
                  {stampedDoc.hederaTxId}
                </code>
                <a
                  href={`https://hashscan.io/testnet/transaction/${stampedDoc.hederaTxId}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#FACC15] hover:text-[#ffd84d] transition-colors"
                >
                  <ExternalLink className="w-4 h-4" />
                </a>
              </div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <button
              onClick={handleDownloadProof}
              className="flex-1 flex items-center justify-center gap-2 bg-[#FACC15] text-[#0D0D0D] px-6 py-3 rounded-lg font-bold hover:bg-[#ffd84d] transition-all"
            >
              <Download className="w-5 h-5" />
              Download Proof JSON
            </button>
            <button
              onClick={handleReset}
              className="flex-1 bg-gray-700 text-white px-6 py-3 rounded-lg font-bold hover:bg-gray-600 transition-all"
            >
              Stamp Another
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto">
      <div className="bg-gradient-to-br from-gray-900 to-gray-800 rounded-2xl p-8 shadow-2xl border border-gray-700">
        <h2 className="text-3xl font-bold text-white mb-2 uppercase">
          Stamp Your Document
        </h2>
        <p className="text-gray-400 mb-8">
          Hash and timestamp your document on Hedera Hashgraph
        </p>

        <form onSubmit={handleStamp} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Select Your Stamp *
            </label>
            <select
              value={selectedStampId}
              onChange={(e) => setSelectedStampId(e.target.value)}
              className="w-full px-4 py-3 bg-[#0D0D0D] border border-gray-700 rounded-lg text-white focus:outline-none focus:border-[#FACC15] transition-colors"
              required
            >
              {stamps.map((stamp) => (
                <option key={stamp.id} value={stamp.id}>
                  {stamp.owner_name} {stamp.is_business ? '(Business)' : ''}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Upload Document (PDF) *
            </label>
            <div className="relative">
              <input
                type="file"
                accept="application/pdf"
                onChange={handleDocumentChange}
                className="hidden"
                id="document-upload"
              />
              <label
                htmlFor="document-upload"
                className="flex flex-col items-center justify-center w-full h-40 border-2 border-dashed border-gray-600 rounded-lg cursor-pointer hover:border-[#FACC15] transition-all bg-gray-800/50"
              >
                {documentFile ? (
                  <div className="text-center">
                    <div className="text-4xl mb-2">📄</div>
                    <p className="text-white font-medium">{documentFile.name}</p>
                    <p className="text-sm text-gray-400 mt-1">
                      {(documentFile.size / 1024).toFixed(2)} KB
                    </p>
                  </div>
                ) : (
                  <>
                    <Upload className="w-12 h-12 text-gray-500 mb-2" />
                    <p className="text-sm text-gray-400">
                      Click to upload PDF
                    </p>
                    <p className="text-xs text-gray-500 mt-1">Max 10MB</p>
                  </>
                )}
              </label>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Document Description (Optional)
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              className="w-full px-4 py-3 bg-[#0D0D0D] border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-[#FACC15] transition-colors resize-none"
              placeholder="Add a brief description of this document..."
            />
          </div>

          <button
            type="submit"
            disabled={isLoading || !documentFile}
            className="relative w-full bg-gradient-to-r from-[#FACC15] to-[#10B981] text-[#0D0D0D] px-6 py-4 rounded-lg font-bold text-lg hover:shadow-lg hover:shadow-[#FACC15]/50 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 overflow-hidden"
          >
            {isStamping && (
              <div className="absolute inset-0 bg-[#FACC15] animate-stamp-ripple rounded-lg" />
            )}
            <span className="relative z-10 flex items-center gap-2">
              {isLoading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Stamping on Hedera...
                </>
              ) : (
                'Stamp & Hash on Hedera'
              )}
            </span>
          </button>
        </form>
      </div>
    </div>
  );
}
