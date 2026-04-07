import { useState } from 'react';
import './App.css';

const WEBHOOK_URL = 'https://n8n-odysai.up.railway.app/webhook/generate-cv';

export default function App() {
  const [jobText, setJobText] = useState('');
  const [loading, setLoading] = useState(false);
  const [html, setHtml] = useState('');
  const [pdfBase64, setPdfBase64] = useState('');
  const [pdfFileName, setPdfFileName] = useState('cv.pdf');

  const [error, setError] = useState('');

  const handleGenerate = async () => {
    setLoading(true);
    setError('');
    setHtml('');
    setPdfBase64('');
    setPdfFileName('cv.pdf');

    try {
      const response = await fetch(WEBHOOK_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          job_description: jobText,
        }),
      });

      if (!response.ok) {
        throw new Error(`Request failed with status ${response.status}`);
      }

      const data = await response.json();

      setHtml(data.html || '');
      setPdfBase64(data.pdf_base64 || '');
      setPdfFileName(data.pdf_file_name || 'cv.pdf');
    } catch (err) {
      setError('Błąd podczas generowania CV.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadPdf = () => {
    if (!pdfBase64) return;

    const byteCharacters = atob(pdfBase64);
    const byteNumbers = new Array(byteCharacters.length);

    for (let i = 0; i < byteCharacters.length; i++) {
      byteNumbers[i] = byteCharacters.charCodeAt(i);
    }

    const byteArray = new Uint8Array(byteNumbers);
    const blob = new Blob([byteArray], { type: 'application/pdf' });

    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = pdfFileName || 'cv.pdf';
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.URL.revokeObjectURL(url);
  };

  return (
    <div className='app'>
      <div className='left'>
        <h1>CV Creator</h1>
        <textarea
          value={jobText}
          onChange={e => setJobText(e.target.value)}
          placeholder='Wklej treść ogłoszenia o pracę...'
        />
        <button
          onClick={handleGenerate}
          disabled={loading || !jobText.trim()}
        >
          {loading ? 'Generowanie...' : 'Generuj CV'}
        </button>
        {error && <p className='error'>{error}</p>}
        {pdfBase64 && (
          <button
            type='button'
            onClick={handleDownloadPdf}
            className='download'
          >
            Pobierz PDF
          </button>
        )}
      </div>

      <div className='right'>
        <h2>Podgląd CV</h2>
        {html ? (
          <iframe
            title='CV Preview'
            srcDoc={html}
            className='preview'
          />
        ) : (
          <div className='empty'>Tutaj pojawi się podgląd CV</div>
        )}
      </div>
    </div>
  );
}
