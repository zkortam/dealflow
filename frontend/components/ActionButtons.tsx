"use client";

interface ActionButtonsProps {
  voiceAvailable: boolean;
  onSendEmail: () => void;
  onPractice: () => void | Promise<void>;
}

export default function ActionButtons({ voiceAvailable, onSendEmail, onPractice }: ActionButtonsProps) {
  return (
    <div className="flex flex-wrap gap-2 justify-center">
      <button onClick={onSendEmail} className="btn-primary">
        Send Email
      </button>
      {voiceAvailable && (
        <button onClick={onPractice} className="btn-secondary">
          Practice Negotiation
        </button>
      )}
    </div>
  );
}
