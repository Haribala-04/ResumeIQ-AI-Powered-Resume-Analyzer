import { useRef, useState } from 'react';

const MAX_SIZE_MB = 5;

/**
 * Drag-and-drop (or click) PDF picker with client-side validation.
 * The backend validates again — never trust only the browser.
 */
export default function FileDropzone({ file, onFileSelected, onError }) {
  const inputRef = useRef(null);
  const [dragging, setDragging] = useState(false);

  function handleFile(selected) {
    if (!selected) return;
    const isPdf = selected.type === 'application/pdf' || selected.name.toLowerCase().endsWith('.pdf');
    if (!isPdf) {
      onError('Only PDF files are allowed.');
      return;
    }
    if (selected.size > MAX_SIZE_MB * 1024 * 1024) {
      onError(`File is too large. Maximum size is ${MAX_SIZE_MB} MB.`);
      return;
    }
    onFileSelected(selected);
  }

  function onDrop(e) {
    e.preventDefault();
    setDragging(false);
    handleFile(e.dataTransfer.files?.[0]);
  }

  return (
    <div
      className={`dropzone ${dragging ? 'dragging' : ''} ${file ? 'has-file' : ''}`}
      onClick={() => inputRef.current?.click()}
      onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
      onDragLeave={() => setDragging(false)}
      onDrop={onDrop}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && inputRef.current?.click()}
    >
      <input
        ref={inputRef}
        type="file"
        accept="application/pdf,.pdf"
        hidden
        data-testid="file-input"
        onChange={(e) => { handleFile(e.target.files?.[0]); e.target.value = ''; }}
      />
      {file ? (
        <div className="d-flex align-items-center gap-3 text-start">
          <div className="file-icon"><i className="bi bi-file-earmark-pdf-fill" /></div>
          <div className="flex-grow-1 overflow-hidden">
            <div className="fw-semibold text-truncate">{file.name}</div>
            <div className="small text-muted-soft">{(file.size / 1024).toFixed(0)} KB · click to replace</div>
          </div>
          <i className="bi bi-check-circle-fill text-success fs-4" />
        </div>
      ) : (
        <>
          <div className="dropzone-icon"><i className="bi bi-cloud-arrow-up" /></div>
          <div className="fw-semibold">Drop your resume here or <span className="link-accent">browse</span></div>
          <div className="small text-muted-soft">PDF only · max {MAX_SIZE_MB} MB · text-based (not scanned)</div>
        </>
      )}
    </div>
  );
}
