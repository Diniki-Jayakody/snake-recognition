import { useEffect, useState } from 'react';
import './App.css';
import { identifySnake } from './api';
import { firstAid } from './firstAid';

const UNCERTAIN_TEXT = {
  no_snake_recognised: 'No snake was recognised in this photo.',
  low_confidence: 'The system is not sure enough to name a species.',
};

function Result({ result }) {
  const uncertain = result.status === 'uncertain';
  return (
    <>
      <p className="sub-title">Here is What We Got</p>
      <div className="result-box">
        <p className="result-title">SNAKE</p>
        <p className="result-value">{uncertain ? 'Uncertain' : result.snake_type}</p>
        {uncertain ? (
          <p className="result-note">
            {UNCERTAIN_TEXT[result.uncertain_reason]} This does not mean that the snake is harmless.
          </p>
        ) : (
          <>
            {typeof result.confidence === 'number' && (
              <p className="result-note">Model confidence: {Math.round(result.confidence * 100)}%</p>
            )}
            <p className="result-note">
              The system knows only krait, cobra and Russell&apos;s viper. It can give one of these
              names to a different snake, even with high confidence.
            </p>
          </>
        )}
      </div>
      {typeof result.venom_potency === 'number' && (
        <div className="result-box">
          <p className="result-title">VENOM POTENCY</p>
          <p className="result-value">{result.venom_potency} mg</p>
          <p className="result-note">
            Venom yield copied from a reference table with eight rows. It says nothing about how
            dangerous a bite is.
          </p>
        </div>
      )}
    </>
  );
}

function FirstAidDialog({ onClose }) {
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div className="modal-overlay">
      <div className="modal" role="dialog" aria-modal="true" aria-labelledby="first-aid-title">
        <h2 id="first-aid-title">First Aid Instructions</h2>
        <div className="modal1">
          {firstAid.map((section) => (
            <section key={section.title}>
              <h3>{section.title}</h3>
              <ul>
                {section.steps.map((step) => <li key={step}>{step}</li>)}
              </ul>
            </section>
          ))}
        </div>
        <button className="close-button" onClick={onClose} autoFocus>GOT IT!</button>
      </div>
    </div>
  );
}

function App() {
  const [image, setImage] = useState(null);
  const [imagePreview, setImagePreview] = useState('');
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showFirstAid, setShowFirstAid] = useState(false);

  const handleImageChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImage(file);
    if (imagePreview) URL.revokeObjectURL(imagePreview);
    setImagePreview(URL.createObjectURL(file));
    setResult(null);
    setError('');
  };

  const handleGenerate = async () => {
    setLoading(true);
    setResult(null);
    setError('');
    try {
      setResult(await identifySnake(image));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container">
      <h1 className="title">Let&apos;s Recognize the Snake!</h1>
      <p className="warning" role="note">
        <strong>If someone has been bitten, go to a hospital immediately.</strong> Do not wait for a
        result. This is a research prototype and must not be used to decide on treatment.
      </p>
      <div className="main-section">
        <div className="left-section">
          <p className="sub-title">Upload the Image of the Snake Here</p>
          <label htmlFor="imageUpload" className={`upload-box${loading ? ' disabled' : ''}`}>
            {imagePreview ? (
              // The browser shows the alt text if it cannot display this file type.
              <img src={imagePreview} alt={`Selected photo: ${image.name}`} className="preview-img" />
            ) : (
              'Click to Upload Image'
            )}
            <input
              type="file"
              id="imageUpload"
              className="visually-hidden"
              accept="image/*"
              disabled={loading}
              onChange={handleImageChange}
            />
          </label>
          {image && <p className="file-name">{image.name} (click the photo to change it)</p>}
        </div>

        <div className="middle-section">
          <button className="generate-button" onClick={handleGenerate} disabled={!image || loading}>
            {loading ? 'ANALYSING...' : 'GENERATE RESULT'}
          </button>
          <button className="firstAid-button" onClick={() => setShowFirstAid(true)}>
            FIRST AID
          </button>
        </div>

        <div className="right-section" aria-live="polite">
          {loading && <p className="sub-title">Analysing the photo...</p>}
          {error && <p className="error-box" role="alert">{error}</p>}
          {result && <Result result={result} />}
        </div>
      </div>
      {showFirstAid && <FirstAidDialog onClose={() => setShowFirstAid(false)} />}
    </div>
  );
}

export default App;