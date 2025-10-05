import { useState } from 'react';
import { Upload, Loader2, CheckCircle2, XCircle, ExternalLink } from 'lucide-react';
import { hashFile, shortenHash } from '../lib/crypto';

type VerifyDocumentProps = {
  onShowToast: (message: string, type: 'success' | 'error') => void;
};

type VerificationResult = {
  isValid: boolean;
  documentName: string;
  hash: string;
  stampOwner?: string;
  timestamp?: string;
  hederaTxId?: string;
};

export function VerifyDocument({ onShowToast }: VerifyDocumentProps) {
  const [documentFile, setDocumentFile] = useState<File | null>(null);
  const [isVerifying, setIsVerifying] = useState(false);
  const [verificationResult, setVerificationResult] =
    useState<VerificationResult | null>(null);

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
      setVerificationResult(null);
    }
  };

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!documentFile) {
      onShowToast('Please select a document to verify', 'error');
      return;
    }

    setIsVerifying(true);

    try {
      const documentHash = await hashFile(documentFile);

      await new Promise((resolve) => setTimeout(resolve, 1500));

      // Mock verification
      if (documentHash.startsWith('0x123')) {
        setVerificationResult({
          isValid: true,
          documentName: documentFile.name,
          hash: documentHash,
          stampOwner: 'Local Biz',
          timestamp: new Date().toISOString(),
          hederaTxId: '0.0.12345',
        });
        onShowToast('Document verified successfully! (Local only)', 'success');
      } else {
        setVerificationResult({
          isValid: false,
          documentName: documentFile.name,
          hash: documentHash,
        });
        onShowToast('Document verification failed (Local only)', 'error');
      }
    } catch (error) {
      console.error('Error verifying document:', error);
      onShowToast('Failed to verify document. Please try again.', 'error');
    } finally {
      setIsVerifying(false);
    }
  };

  const handleReset = () => {
    setDocumentFile(null);
    setVerificationResult(null);
  };

  return (
    <div className="max-w-2xl mx-auto">
      <div className="bg-gradient-to-br from-gray-900 to-gray-800 rounded-2xl p-8 shadow-2xl border border-gray-700">
        <h2 className="text-3xl font-bold text-white mb-2 uppercase">
          Verify a Stamped Document
        </h2>
        <p className="text-gray-400 mb-8">
          Check if a document has been validly stamped and authenticated
        </p>

        <form onSubmit={handleVerify} className="space-y-6 mb-8">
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
                id="verify-document-upload"
              />
              <label
                htmlFor="verify-document-upload"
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
                      Click to upload PDF to verify
                    </p>
                    <p className="text-xs text-gray-500 mt-1">Max 10MB</p>
                  </>
                )}
              </label>
            </div>
          </div>

          <button
            type="submit"
            disabled={isVerifying || !documentFile}
            className="w-full bg-gradient-to-r from-[#FACC15] to-[#10B981] text-[#0D0D0D] px-6 py-4 rounded-lg font-bold text-lg hover:shadow-lg hover:shadow-[#FACC15]/50 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {isVerifying ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                Authenticating...
              </>
            ) : (
              'Verify Now'
            )}
          </button>
        </form>

        {verificationResult && (
          <div
            className={`rounded-xl p-6 border-2 animate-fade-in ${
              verificationResult.isValid
                ? 'bg-[#10B981]/10 border-[#10B981]'
                : 'bg-[#EF4444]/10 border-[#EF4444]'
            }`}
          >
            <div className="flex items-start gap-4 mb-6">
              <div
                className={`flex-shrink-0 w-12 h-12 rounded-full flex items-center justify-center ${
                  verificationResult.isValid
                    ? 'bg-[#10B981]'
                    : 'bg-[#EF4444]'
                }`}
              >
                {verificationResult.isValid ? (
                  <CheckCircle2 className="w-7 h-7 text-white" />
                ) : (
                  <XCircle className="w-7 h-7 text-white" />
                )}
              </div>
              <div className="flex-1">
                <h3
                  className={`text-xl font-bold mb-2 ${
                    verificationResult.isValid
                      ? 'text-[#10B981]'
                      : 'text-[#EF4444]'
                  }`}
                >
                  {verificationResult.isValid
                    ? 'Document is Valid'
                    : 'Document Verification Failed'}
                </h3>
                <p className="text-gray-300 text-sm">
                  {verificationResult.isValid
                    ? `This document was validly stamped by ${verificationResult.stampOwner} on ${
                        verificationResult.timestamp
                          ? new Date(
                              verificationResult.timestamp
                            ).toLocaleString()
                          : 'unknown date'
                      }.`
                    : 'Document hash mismatch. This document has been altered or was never stamped.'}
                </p>
              </div>
            </div>

            <div className="space-y-3">
              <div className="bg-[#0D0D0D]/50 rounded-lg p-4 border border-gray-700">
                <p className="text-sm text-gray-400 mb-1">Document Name</p>
                <p className="text-white font-medium break-all">
                  {verificationResult.documentName}
                </p>
              </div>

              <div className="bg-[#0D0D0D]/50 rounded-lg p-4 border border-gray-700">
                <p className="text-sm text-gray-400 mb-2">Document Hash</p>
                <code
                  className={`font-mono text-sm break-all ${
                    verificationResult.isValid
                      ? 'text-[#10B981]'
                      : 'text-[#EF4444]'
                  }`}
                >
                  {shortenHash(verificationResult.hash, 16)}
                </code>
              </div>

              {verificationResult.isValid && verificationResult.hederaTxId && (
                <div className="bg-[#0D0D0D]/50 rounded-lg p-4 border border-gray-700">
                  <p className="text-sm text-gray-400 mb-2">
                    Hedera Transaction
                  </p>
                  <div className="flex items-center gap-2">
                    <code className="flex-1 text-[#FACC15] font-mono text-sm break-all">
                      {verificationResult.hederaTxId}
                    </code>
                    <a
                      href={`https://hashscan.io/testnet/transaction/${verificationResult.hederaTxId}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex-shrink-0 text-[#FACC15] hover:text-[#ffd84d] transition-colors"
                      title="View on Hedera Testnet"
                    >
                      <ExternalLink className="w-4 h-4" />
                    </a>
                  </div>
                </div>
              )}
            </div>

            <button
              onClick={handleReset}
              className="w-full mt-6 bg-gray-700 text-white px-6 py-3 rounded-lg font-bold hover:bg-gray-600 transition-all"
            >
              Verify Another Document
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
