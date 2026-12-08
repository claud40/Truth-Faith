import { FormEvent, useState } from 'react';
import { CheckCircle2, Flag, X } from 'lucide-react';
import { ReportReason, ReportTargetType } from '../types/platform';

export interface ReportTargetPayload {
  targetType: ReportTargetType;
  targetId: string;
  targetTitleOrSnippet: string;
  targetAuthorName: string;
}

interface ReportModalProps {
  target: ReportTargetPayload | null;
  onClose: () => void;
  onSubmitReport: (payload: {
    targetType: ReportTargetType;
    targetId: string;
    targetTitleOrSnippet: string;
    targetAuthorName: string;
    reason: ReportReason;
    details: string;
  }) => void;
}

const REPORT_REASONS: ReportReason[] = [
  'Harassment',
  'Spam',
  'Misleading information',
  'Inappropriate content',
  'Impersonation',
  'Other',
];

export function ReportModal({
  target,
  onClose,
  onSubmitReport,
}: ReportModalProps) {
  const [reason, setReason] = useState<ReportReason>('Misleading information');
  const [details, setDetails] = useState('');
  const [submitted, setSubmitted] = useState(false);

  if (!target) return null;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    onSubmitReport({
      targetType: target.targetType,
      targetId: target.targetId,
      targetTitleOrSnippet: target.targetTitleOrSnippet,
      targetAuthorName: target.targetAuthorName,
      reason,
      details: details.trim(),
    });
    setSubmitted(true);
  };

  const handleClose = () => {
    setSubmitted(false);
    setDetails('');
    setReason('Misleading information');
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="report-modal-heading"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#122643]/55 backdrop-blur-xs"
    >
      <div className="w-full max-w-lg bg-[#FFFFFF] border border-[#E5DFD3] rounded-xl shadow-xl overflow-hidden">
        <div className="px-6 py-4 bg-[#FAF8F4] border-b border-[#E5DFD3] flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <Flag className="w-4 h-4 text-[#9A6B2F]" aria-hidden="true" />
            <h2
              id="report-modal-heading"
              className="font-serif text-lg font-semibold text-[#1C1917]"
            >
              Report {target.targetType}
            </h2>
          </div>
          <button
            type="button"
            onClick={handleClose}
            aria-label="Close report dialog"
            className="p-1.5 rounded-lg text-[#57534E] hover:text-[#1C1917] hover:bg-[#F2EDE4] transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {submitted ? (
          <div className="p-6 sm:p-7 space-y-5">
            <div className="p-4 rounded-xl bg-[#F2EDE4]/70 border border-[#E5DFD3] flex items-start gap-3">
              <CheckCircle2
                className="w-5 h-5 text-[#1B365D] shrink-0 mt-0.5"
                aria-hidden="true"
              />
              <div className="space-y-1">
                <p className="text-sm font-semibold text-[#1C1917]">
                  Report submitted for moderation review
                </p>
                <p className="text-xs text-[#57534E] leading-relaxed">
                  Thank you for helping uphold the Truth &amp; Faith Community Guidelines. Moderators can review this report from the Moderation Queue and update you via Notifications.
                </p>
              </div>
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={handleClose}
                className="px-4 py-2 text-sm font-semibold bg-[#1B365D] text-[#FAF8F4] rounded-lg hover:bg-[#122643] transition-colors cursor-pointer"
              >
                Done
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-6 space-y-4">
            <div className="p-3.5 rounded-lg bg-[#FAF8F4] border border-[#E5DFD3] space-y-1">
              <p className="text-xs font-medium text-[#57534E]">
                Reporting {target.targetType.toLowerCase()} by{' '}
                <span className="font-semibold text-[#1C1917]">
                  {target.targetAuthorName}
                </span>
              </p>
              <p className="text-xs text-[#1C1917] line-clamp-2 italic">
                &ldquo;{target.targetTitleOrSnippet}&rdquo;
              </p>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="report-reason"
                className="block text-sm font-medium text-[#1C1917]"
              >
                Reason for Report
              </label>
              <select
                id="report-reason"
                value={reason}
                onChange={(e) => setReason(e.target.value as ReportReason)}
                className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F4] border border-[#E5DFD3] rounded-lg text-[#1C1917] focus:outline-none focus:ring-2 focus:ring-[#1B365D]"
              >
                {REPORT_REASONS.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="report-details"
                className="block text-sm font-medium text-[#1C1917]"
              >
                Additional Context (Optional)
              </label>
              <textarea
                id="report-details"
                rows={3}
                value={details}
                onChange={(e) => setDetails(e.target.value)}
                placeholder="Briefly describe how this content conflicts with our Community Guidelines..."
                className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F4] border border-[#E5DFD3] rounded-lg text-[#1C1917] focus:outline-none focus:ring-2 focus:ring-[#1B365D]"
              />
            </div>

            <div className="pt-2 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={handleClose}
                className="px-4 py-2 text-sm font-medium text-[#57534E] hover:text-[#1C1917] rounded-lg hover:bg-[#F2EDE4] transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 text-sm font-semibold bg-[#1B365D] text-[#FAF8F4] rounded-lg hover:bg-[#122643] transition-colors cursor-pointer"
              >
                Submit Report
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
