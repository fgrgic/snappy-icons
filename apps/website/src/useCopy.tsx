import { useEffect, useState, type Ref } from 'react';
import { Check, Copy } from 'snappy-icons/react';

export const useCopy = () => {
  const [feedback, setFeedback] = useState<{ message: string; copied?: string }>();

  useEffect(() => {
    if (!feedback) return;
    const timeout = setTimeout(() => setFeedback(undefined), 2000);
    return () => clearTimeout(timeout);
  }, [feedback]);

  const copy = async (text: string, label: string, inline = false) => {
    try {
      await navigator.clipboard.writeText(text);
      setFeedback({ message: `Copied ${label} to clipboard`, copied: inline ? text : undefined });
    } catch {
      setFeedback({ message: `Could not copy ${label}. Check clipboard permissions.` });
    }
  };

  const copyButton = (text: string, label: string, ref?: Ref<HTMLButtonElement>) => {
    const copied = feedback?.copied === text;
    return (
      <button
        ref={ref}
        className='plain'
        aria-label={`${copied ? 'Copied' : 'Copy'} ${label}`}
        title={copied ? 'Copied' : `Copy ${label}`}
        onClick={() => copy(text, label, true)}
      >
        {copied ? <Check size={18} /> : <Copy size={18} />}
      </button>
    );
  };

  const status = (
    <div className='toast' role='status' data-shown={!!feedback && !feedback.copied}>
      {feedback?.message}
    </div>
  );

  return { copy, copyButton, status };
};
