import { useState } from 'react';
import { Upload, Loader2, Download, Copy, Check } from 'lucide-react';
import { generateDID } from '../lib/crypto';

type CreateStampProps = {
  onShowToast: (message: string, type: 'success' | 'error') => void;
};

export function CreateStamp({ onShowToast }: CreateStampProps) {
  const [ownerName, setOwnerName] = useState('');
  const [ownerContact, setOwnerContact] = useState('');
  const [isBusiness, setIsBusiness] = useState(false);
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [logoPreview, setLogoPreview] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [createdStamp, setCreatedStamp] = useState<{
    did: string;
    id: string;
    ownerName: string;
  } | null>(null);
  const [copied, setCopied] = useState(false);

  const handleLogoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        onShowToast('Logo file must be less than 5MB', 'error');
        return;
      }
      setLogoFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setLogoPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!ownerName.trim() || !ownerContact.trim()) {
      onShowToast('Please fill in all required fields', 'error');
      return;
    }

    setIsLoading(true);

    try {
      const did = generateDID();
      
      setCreatedStamp({
        did: did,
        id: 'local-stamp-id',
        ownerName: ownerName,
      });
      onShowToast('Stamp created successfully! (Local only)', 'success');

    } catch (error) {
      console.error('Error creating stamp:', error);
      onShowToast('Failed to create stamp. Please try again.', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDownloadMetadata = () => {
    if (!createdStamp) return;

    const metadata = {
      stampId: createdStamp.id,
      did: createdStamp.did,
      ownerName: createdStamp.ownerName,
      isBusiness,
      createdAt: new Date().toISOString(),
    };

    const blob = new Blob([JSON.stringify(metadata, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `stamp-${createdStamp.id}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleCopyDID = () => {
    if (createdStamp) {
      navigator.clipboard.writeText(createdStamp.did);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleReset = () => {
    setOwnerName('');
    setOwnerContact('');
    setIsBusiness(false);
    setLogoFile(null);
    setLogoPreview(null);
    setCreatedStamp(null);
  };

  if (createdStamp) {
    return (
      <div className="max-w-2xl mx-auto">
        <div className="bg-gradient-to-br from-gray-900 to-gray-800 rounded-2xl p-8 shadow-2xl border border-gray-700">
          <div className="text-center mb-8">
            <div className="inline-block p-4 bg-gradient-to-br from-[#FACC15] to-[#10B981] rounded-full mb-4 animate-pulse-slow">
              <div className="w-16 h-16 bg-[#0D0D0D] rounded-full flex items-center justify-center text-4xl">
                🎉
              </div>
            </div>
            <h2 className="text-3xl font-bold text-white mb-2">
              Stamp Created Successfully!
            </h2>
            <p className="text-gray-400">
              Your digital stamp is now ready to use
            </p>
          </div>

          <div className="space-y-4 mb-8">
            <div className="bg-[#0D0D0D] rounded-lg p-4 border border-gray-700">
              <p className="text-sm text-gray-400 mb-2">Stamp ID (DID)</p>
              <div className="flex items-center gap-2">
                <code className="flex-1 text-[#FACC15] font-mono text-sm break-all">
                  {createdStamp.did}
                </code>
                <button
                  onClick={handleCopyDID}
                  className="p-2 hover:bg-gray-800 rounded transition-colors"
                  title="Copy to clipboard"
                >
                  {copied ? (
                    <Check className="w-4 h-4 text-[#10B981]" />
                  ) : (
                    <Copy className="w-4 h-4 text-gray-400" />
                  )}
                </button>
              </div>
            </div>

            <div className="bg-[#0D0D0D] rounded-lg p-4 border border-gray-700">
              <p className="text-sm text-gray-400 mb-1">Owner</p>
              <p className="text-white font-medium">{createdStamp.ownerName}</p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <button
              onClick={handleDownloadMetadata}
              className="flex-1 flex items-center justify-center gap-2 bg-[#FACC15] text-[#0D0D0D] px-6 py-3 rounded-lg font-bold hover:bg-[#ffd84d] transition-all"
            >
              <Download className="w-5 h-5" />
              Download Metadata
            </button>
            <button
              onClick={handleReset}
              className="flex-1 bg-gray-700 text-white px-6 py-3 rounded-lg font-bold hover:bg-gray-600 transition-all"
            >
              Create Another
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
          Create Your Digital Stamp
        </h2>
        <p className="text-gray-400 mb-8">
          From your handmade wooden stamp to a digital one you own forever
        </p>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Stamp Logo (Optional)
            </label>
            <div className="relative">
              <input
                type="file"
                accept="image/png,image/jpeg,image/jpg"
                onChange={handleLogoChange}
                className="hidden"
                id="logo-upload"
              />
              <label
                htmlFor="logo-upload"
                className="flex flex-col items-center justify-center w-full h-40 border-2 border-dashed border-gray-600 rounded-lg cursor-pointer hover:border-[#FACC15] transition-all bg-gray-800/50"
              >
                {logoPreview ? (
                  <img
                    src={logoPreview}
                    alt="Logo preview"
                    className="max-h-32 max-w-full object-contain"
                  />
                ) : (
                  <>
                    <Upload className="w-12 h-12 text-gray-500 mb-2" />
                    <p className="text-sm text-gray-400">
                      Click to upload PNG or JPG
                    </p>
                    <p className="text-xs text-gray-500 mt-1">Max 5MB</p>
                  </>
                )}
              </label>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Full Name / Business Name *
            </label>
            <input
              type="text"
              value={ownerName}
              onChange={(e) => setOwnerName(e.target.value)}
              className="w-full px-4 py-3 bg-[#0D0D0D] border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-[#FACC15] transition-colors"
              placeholder="Enter your name or business name"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Email or Phone *
            </label>
            <input
              type="text"
              value={ownerContact}
              onChange={(e) => setOwnerContact(e.target.value)}
              className="w-full px-4 py-3 bg-[#0D0D0D] border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-[#FACC15] transition-colors"
              placeholder="your@email.com or +251 123 456 789"
              required
            />
          </div>

          <div className="flex items-center">
            <input
              type="checkbox"
              id="is-business"
              checked={isBusiness}
              onChange={(e) => setIsBusiness(e.target.checked)}
              className="w-4 h-4 text-[#FACC15] bg-[#0D0D0D] border-gray-700 rounded focus:ring-[#FACC15] focus:ring-2"
            />
            <label
              htmlFor="is-business"
              className="ml-2 text-sm text-gray-300"
            >
              I'm a registered business
            </label>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full bg-gradient-to-r from-[#FACC15] to-[#10B981] text-[#0D0D0D] px-6 py-4 rounded-lg font-bold text-lg hover:shadow-lg hover:shadow-[#FACC15]/50 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {isLoading ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                Generating...
              </>
            ) : (
              'Generate My Digital Stamp'
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
