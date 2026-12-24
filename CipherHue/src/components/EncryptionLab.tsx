import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { ChangeEvent, DragEvent, MouseEvent as ReactMouseEvent } from 'react';
import {
  AlertTriangle,
  ArrowLeftRight,
  ArrowRight,
  Calculator,
  CheckCircle2,
  ChevronDown,
  Download,
  FileKey2,
  FlaskConical,
  GraduationCap,
  Grid3X3,
  Image as ImageIcon,
  Loader2,
  Lock,
  RefreshCw,
  RotateCcw,
  Sparkles,
  Trash2,
  UploadCloud,
  X
} from 'lucide-react';
import {
  CHANNEL_ROTATE_OPTIONS,
  COLOR_OP_META,
  COMPLEMENT_OPTIONS,
  DIAGONAL_MODE_OPTIONS,
  MIRROR_AXIS_OPTIONS,
  REARRANGEMENT_META,
  ROTATION_SELECTION_OPTIONS,
  SAMPLE_IMAGES,
  SPIRAL_DIRECTION_OPTIONS
} from '../engine/catalog';
import {
  decryptPackageWithPassword,
  downloadEncryptedPackage,
  encryptPackageWithPassword,
  isCipherHueFile,
  readEncryptedHeader
} from '../engine/crypto';
import type { EncryptedPackage } from '../engine/crypto';
import { formatBytes, VALID_MULTIPLIERS } from '../engine/mathUtils';
import { decryptImage, encryptImage, inspectPixelAt, verifyExactMatch } from '../engine/pipeline';
import type {
  ColorOpId,
  ImageBufferData,
  RearrangementId,
  TransformConfig,
  TransformOutput,
  VerificationResult
} from '../engine/types';
import {
  downloadBufferAsPng,
  drawBufferToCanvas,
  loadImageFromFile,
  loadImageFromSample
} from '../utils/imageIO';
import type { LoadedImageMeta } from '../utils/imageIO';
import { GuidedModeBar } from './GuidedModeBar';
import { OptionSelect } from './OptionSelect';
import { PasswordProtectionCard } from './PasswordProtectionCard';
import { PixelInspector } from './PixelInspector';
import { StepByStepGuide } from './StepByStepGuide';
import { WatchDemoModal } from './WatchDemoModal';

interface EncryptionLabProps {
  sourceImage: LoadedImageMeta | null;
  onSourceChange: (next: LoadedImageMeta | null) => void;
  config: TransformConfig;
  onConfigChange: (next: TransformConfig) => void;
}

const GUIDED_SESSION_KEY = 'cipherhue_guided_mode';

function readInitialGuidedMode(): boolean {
  try {
    return window.sessionStorage.getItem(GUIDED_SESSION_KEY) === 'on';
  } catch {
    return false;
  }
}

export function EncryptionLab({
  sourceImage,
  onSourceChange,
  config,
  onConfigChange
}: EncryptionLabProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const originalCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const rightCanvasRef = useRef<HTMLCanvasElement | null>(null);

  const [isDragging, setIsDragging] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [expOpen, setExpOpen] = useState(false);

  // Guided Mode state (persisted per session)
  const [guidedMode, setGuidedMode] = useState<boolean>(readInitialGuidedMode);
  const [demoModalOpen, setDemoModalOpen] = useState(false);
  const [tourActive, setTourActive] = useState(false);

  // Password Protection (Web Crypto AES-256-GCM + PBKDF2)
  const [protectionEnabled, setProtectionEnabled] = useState(true);
  const [encryptPassword, setEncryptPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [decryptPassword, setDecryptPassword] = useState('');
  const [pwValidationError, setPwValidationError] = useState<string | null>(null);
  const [decryptError, setDecryptError] = useState<string | null>(null);
  const [activePackage, setActivePackage] = useState<EncryptedPackage | null>(null);
  const [uploadedEncryptedOnly, setUploadedEncryptedOnly] = useState(false);

  const [encryptedOutput, setEncryptedOutput] = useState<TransformOutput | null>(null);
  const [appliedConfig, setAppliedConfig] = useState<TransformConfig>(config);
  const [restoredImage, setRestoredImage] = useState<ImageBufferData | null>(null);
  const [verification, setVerification] = useState<VerificationResult | null>(null);
  const [rightView, setRightView] = useState<'transformed' | 'restored'>('transformed');
  const [statusMessage, setStatusMessage] = useState<{
    tone: 'success' | 'warning' | 'error' | 'info';
    title: string;
    detail: string;
  } | null>(null);

  // Selected pixel coordinates for live inspection
  const [selectedPixel, setSelectedPixel] = useState<{
    x: number;
    y: number;
    source: 'original' | 'transformed';
  } | null>(null);
  const [pixelLocked, setPixelLocked] = useState(false);

  const toggleGuidedMode = useCallback((next: boolean) => {
    setGuidedMode(next);
    try {
      window.sessionStorage.setItem(GUIDED_SESSION_KEY, next ? 'on' : 'off');
    } catch {
      // Ignore storage access errors
    }
    if (!next) {
      setDemoModalOpen(false);
      setTourActive(false);
    }
  }, []);

  const updateConfig = useCallback(
    <K extends keyof TransformConfig>(key: K, value: TransformConfig[K]) => {
      onConfigChange({ ...config, [key]: value });
    },
    [config, onConfigChange]
  );

  // Automatically compute visual preview whenever a new plaintext image loads
  useEffect(() => {
    if (!sourceImage) {
      if (!uploadedEncryptedOnly) {
        setEncryptedOutput(null);
        setRestoredImage(null);
        setVerification(null);
        setSelectedPixel(null);
        setRightView('transformed');
      }
      return;
    }

    setUploadedEncryptedOnly(false);
    setActivePackage(null);
    setDecryptError(null);
    setPwValidationError(null);

    const initialOut = encryptImage(sourceImage.buffer, config);
    setEncryptedOutput(initialOut);
    setAppliedConfig(config);
    setRestoredImage(null);
    setVerification(null);
    setRightView('transformed');
    setPixelLocked(false);
    setSelectedPixel({
      x: Math.floor(sourceImage.buffer.width * 0.42),
      y: Math.floor(sourceImage.buffer.height * 0.38),
      source: 'original'
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sourceImage]);

  // Draw canvases whenever buffers or active right tab update
  useEffect(() => {
    if (originalCanvasRef.current && sourceImage) {
      drawBufferToCanvas(originalCanvasRef.current, sourceImage.buffer);
    }
  }, [sourceImage]);

  useEffect(() => {
    if (!rightCanvasRef.current) return;
    if (rightView === 'restored' && restoredImage) {
      drawBufferToCanvas(rightCanvasRef.current, restoredImage);
    } else if (encryptedOutput) {
      drawBufferToCanvas(rightCanvasRef.current, encryptedOutput.image);
    }
  }, [encryptedOutput, restoredImage, rightView]);

  const inspection = useMemo(() => {
    if (!sourceImage || !encryptedOutput || !selectedPixel) return null;
    return inspectPixelAt(
      sourceImage.buffer,
      encryptedOutput,
      appliedConfig,
      selectedPixel.x,
      selectedPixel.y,
      selectedPixel.source
    );
  }, [sourceImage, encryptedOutput, appliedConfig, selectedPixel]);

  const configDirty = useMemo(
    () => JSON.stringify(config) !== JSON.stringify(appliedConfig),
    [config, appliedConfig]
  );

  const inspectorImage = useMemo(() => {
    if (!sourceImage || !encryptedOutput || !selectedPixel) return sourceImage?.buffer ?? null;
    return selectedPixel.source === 'original' ? sourceImage.buffer : encryptedOutput.image;
  }, [sourceImage, encryptedOutput, selectedPixel]);

  const liveParamsPreview = useMemo(() => {
    if (encryptedOutput) {
      return {
        offset: encryptedOutput.effectiveOffset,
        multiplier: encryptedOutput.effectiveMultiplier,
        multiplierInverse: encryptedOutput.multiplierInverse
      };
    }
    const found = VALID_MULTIPLIERS.find((m) => m.value === config.multiplier) ?? VALID_MULTIPLIERS[2];
    return {
      offset: config.modOffset,
      multiplier: found.value,
      multiplierInverse: found.inverse
    };
  }, [encryptedOutput, config.modOffset, config.multiplier]);

  const handleFileSelected = async (file: File) => {
    setIsProcessing(true);
    setStatusMessage(null);
    setDecryptError(null);
    setPwValidationError(null);

    try {
      // Detect CipherHue encrypted (.cipherhue) binary file first!
      const isEncryptedExt = file.name.toLowerCase().endsWith('.cipherhue');
      const buffer = new Uint8Array(await file.arrayBuffer());
      if (isEncryptedExt || isCipherHueFile(buffer)) {
        const parsed = readEncryptedHeader(buffer);
        const pkg: EncryptedPackage = {
          bytes: buffer,
          fileName: file.name,
          header: parsed.header,
          saltHex: parsed.saltHex,
          ivHex: parsed.ivHex,
          sizeBytes: buffer.byteLength
        };

        onSourceChange(null);
        setUploadedEncryptedOnly(true);
        setActivePackage(pkg);
        setProtectionEnabled(true);
        setEncryptedOutput(null);
        setRestoredImage(null);
        setVerification(null);
        setSelectedPixel(null);
        setDecryptPassword('');

        setStatusMessage({
          tone: 'info',
          title: `Encrypted file "${file.name}" ready to unlock`,
          detail: `${parsed.header.width}×${parsed.header.height} px protected with ${parsed.header.cipher} (${parsed.header.kdf}). Enter its password in Password Protection and click Decrypt Image.`
        });
        return;
      }

      const loaded = await loadImageFromFile(file);
      onSourceChange(loaded);
      setStatusMessage({
        tone: 'info',
        title: `Loaded "${loaded.name}" locally`,
        detail: `${loaded.processedWidth}×${loaded.processedHeight} px (${loaded.format})${
          loaded.wasResized
            ? ` — resized from ${loaded.naturalWidth}×${loaded.naturalHeight} for smooth interactive speed.`
            : ' — kept at full native resolution.'
        }`
      });
    } catch (err) {
      setStatusMessage({
        tone: 'error',
        title: 'Upload failed',
        detail: err instanceof Error ? err.message : 'Unable to read that file.'
      });
    } finally {
      setIsProcessing(false);
    }
  };

  const handleInputChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) void handleFileSelected(file);
    e.target.value = '';
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) void handleFileSelected(file);
  };

  const handleSampleSelect = async (sample: (typeof SAMPLE_IMAGES)[number]) => {
    setIsProcessing(true);
    setStatusMessage(null);
    setDecryptError(null);
    try {
      const loaded = await loadImageFromSample(sample.src, sample.name, sample.format);
      onSourceChange(loaded);
    } catch (err) {
      setStatusMessage({
        tone: 'error',
        title: 'Sample failed to load',
        detail: err instanceof Error ? err.message : 'Please try another sample or upload your own file.'
      });
    } finally {
      setIsProcessing(false);
    }
  };

  const handleEncrypt = async () => {
    if (!sourceImage) {
      setStatusMessage({
        tone: 'warning',
        title: 'No image selected',
        detail: 'Upload a PNG/JPG image or click one of the four sample thumbnails first.'
      });
      return;
    }

    setPwValidationError(null);
    setDecryptError(null);

    if (protectionEnabled) {
      if (!encryptPassword) {
        const msg = 'Enter an encryption password to protect this image with AES-256-GCM.';
        setPwValidationError(msg);
        document.getElementById('pw-enter')?.focus();
        setStatusMessage({
          tone: 'warning',
          title: 'Password required',
          detail: msg
        });
        return;
      }
      if (encryptPassword.length < 6) {
        const msg = 'Use a password of at least 6 characters for meaningful protection.';
        setPwValidationError(msg);
        document.getElementById('pw-enter')?.focus();
        setStatusMessage({
          tone: 'warning',
          title: 'Password too short',
          detail: msg
        });
        return;
      }
      if (encryptPassword !== confirmPassword) {
        const msg = 'Confirm Password must match Enter Password exactly.';
        setPwValidationError(msg);
        document.getElementById('pw-confirm')?.focus();
        setStatusMessage({
          tone: 'warning',
          title: 'Passwords do not match',
          detail: msg
        });
        return;
      }
    }

    setIsProcessing(true);
    try {
      // Allow UI spinner frame to paint before PBKDF2 + transform work
      await new Promise((resolve) => window.setTimeout(resolve, 16));

      const out = encryptImage(sourceImage.buffer, config);
      setEncryptedOutput(out);
      setAppliedConfig(config);
      setRestoredImage(null);
      setVerification(null);
      setRightView('transformed');

      const rearrLabel = REARRANGEMENT_META.find((m) => m.id === config.rearrangement)?.label;
      const colorLabel = COLOR_OP_META.find((m) => m.id === config.colorOp)?.label;
      const changedPct = ((out.stats.changedPixels / out.stats.totalPixels) * 100).toFixed(1);

      if (protectionEnabled) {
        const pkg = await encryptPackageWithPassword({
          transformedImage: out.image,
          originalName: sourceImage.name,
          originalFormat: sourceImage.format,
          transformConfig: config,
          password: encryptPassword
        });
        setActivePackage(pkg);
        // Clear setup passwords from inputs? Keep UX clear: prompt user to enter password in Unlock field!
        setDecryptPassword('');

        setStatusMessage({
          tone: 'success',
          title: 'Encrypted & password-protected!',
          detail: `Applied ${rearrLabel} + ${colorLabel} (${changedPct}% pixels changed) and sealed "${pkg.fileName}" (${formatBytes(pkg.sizeBytes)}) with AES-256-GCM + PBKDF2 (210,000 iterations, unique salt & IV). Re-enter your password in Unlock & Decrypt Password to restore it.`
        });
      } else {
        setActivePackage(null);
        setStatusMessage({
          tone: 'success',
          title: 'Visual transformation complete (no password lock)',
          detail: `Applied ${rearrLabel} + ${colorLabel} in ${out.stats.durationMs.toFixed(1)} ms (${changedPct}% pixels changed). Enable Password Protection for genuine AES-256-GCM file encryption.`
        });
      }
    } catch (err) {
      setStatusMessage({
        tone: 'error',
        title: 'Encryption failed',
        detail: err instanceof Error ? err.message : 'Unable to encrypt image.'
      });
    } finally {
      setIsProcessing(false);
    }
  };

  const handleDecrypt = async () => {
    setDecryptError(null);

    // Case 1: Decrypt genuine AES-256-GCM .cipherhue encrypted package
    if (activePackage) {
      if (!decryptPassword) {
        const msg = 'Enter the original password in "Enter Password to Decrypt" first.';
        setDecryptError(msg);
        document.getElementById('pw-decrypt')?.focus();
        setStatusMessage({
          tone: 'warning',
          title: 'Decryption password required',
          detail: msg
        });
        return;
      }

      setIsProcessing(true);
      try {
        await new Promise((resolve) => window.setTimeout(resolve, 16));
        const start = performance.now();
        const payload = await decryptPackageWithPassword(activePackage.bytes, decryptPassword);
        const restored = decryptImage(payload.transformedImage, payload.transformConfig);
        const elapsed = performance.now() - start;

        setRestoredImage(restored);
        setRightView('restored');

        if (sourceImage) {
          const verify = verifyExactMatch(sourceImage.buffer, restored, elapsed);
          setVerification(verify);
          if (verify.exactMatch) {
            setStatusMessage({
              tone: 'success',
              title: 'AES-256-GCM authenticated & exact restoration verified!',
              detail: `Decrypted "${activePackage.fileName}" and reversed visual layers in ${elapsed.toFixed(1)} ms. All ${verify.totalPixels.toLocaleString()} pixels (RGBA) match the original identically — 0 differing pixels.`
            });
          } else {
            setStatusMessage({
              tone: 'warning',
              title: 'Decrypted file differs from the loaded original',
              detail: `${verify.differingPixels.toLocaleString()} of ${verify.totalPixels.toLocaleString()} pixels differ. Confirm the currently shown original matches the encrypted file.`
            });
          }
        } else {
          // Uploaded .cipherhue file without original image in memory — honestly report without fake pixel diff!
          setVerification(null);
          setStatusMessage({
            tone: 'success',
            title: `Decrypted "${payload.originalName}" successfully!`,
            detail: `AES-256-GCM authentication passed and visual transformation layer was reversed (${restored.width}×${restored.height} px in ${elapsed.toFixed(1)} ms). Download your restored PNG below. (Original wasn't loaded, so pixel-by-pixel comparison was skipped.)`
          });
        }
      } catch (err) {
        const msg =
          err instanceof Error
            ? err.message
            : 'Decryption failed — incorrect password or corrupted file.';
        setDecryptError(msg);
        setRestoredImage(null);
        setVerification(null);
        setRightView('transformed');
        setStatusMessage({
          tone: 'error',
          title: 'Authentication failed — image not decrypted',
          detail: msg
        });
      } finally {
        setIsProcessing(false);
      }
      return;
    }

    // Case 2: Educational visual-layer-only reversal (when Password Protection is OFF)
    if (!sourceImage || !encryptedOutput) {
      setStatusMessage({
        tone: 'warning',
        title: 'Nothing to decrypt yet',
        detail: 'Encrypt an image or upload a saved .cipherhue file first.'
      });
      return;
    }

    setIsProcessing(true);
    window.setTimeout(() => {
      try {
        const start = performance.now();
        const restored = decryptImage(encryptedOutput.image, config);
        const elapsed = performance.now() - start;
        const verify = verifyExactMatch(sourceImage.buffer, restored, elapsed);

        setRestoredImage(restored);
        setVerification(verify);
        setRightView('restored');

        if (verify.exactMatch) {
          setStatusMessage({
            tone: 'success',
            title: 'Exact pixel-for-pixel restoration verified!',
            detail: `All ${verify.totalPixels.toLocaleString()} pixels (R, G, B, and Alpha) match the original image identically — 0 differing pixels (${elapsed.toFixed(1)} ms).`
          });
        } else {
          setStatusMessage({
            tone: 'warning',
            title: 'Restored image does NOT match the original',
            detail: `${verify.differingPixels.toLocaleString()} of ${verify.totalPixels.toLocaleString()} pixels differ (match: ${verify.matchPercentage.toFixed(2)}%, max channel error: ${verify.maxChannelError}). Make sure your method, parameters, and visual pattern key match.`
          });
        }
      } finally {
        setIsProcessing(false);
      }
    }, 18);
  };

  const handleReset = () => {
    if (!sourceImage) return;
    setRestoredImage(null);
    setVerification(null);
    setDecryptError(null);
    setRightView('transformed');
    const out = encryptImage(sourceImage.buffer, config);
    setEncryptedOutput(out);
    setAppliedConfig(config);
    setStatusMessage({
      tone: 'info',
      title: 'Workspace refreshed',
      detail: 'Cleared restoration view and re-computed the current visual preview.'
    });
  };

  const handleClearSession = () => {
    onSourceChange(null);
    setEncryptedOutput(null);
    setActivePackage(null);
    setUploadedEncryptedOnly(false);
    setRestoredImage(null);
    setVerification(null);
    setSelectedPixel(null);
    setEncryptPassword('');
    setConfirmPassword('');
    setDecryptPassword('');
    setPwValidationError(null);
    setDecryptError(null);
    setStatusMessage({
      tone: 'info',
      title: 'Session cleared',
      detail: 'All images, encrypted packages, and password fields have been wiped from browser memory.'
    });
  };

  const pickPixelFromCanvas = (
    e: ReactMouseEvent<HTMLCanvasElement>,
    source: 'original' | 'transformed'
  ): { x: number; y: number } | null => {
    const canvas = e.currentTarget;
    if (!canvas.width || !canvas.height) return null;
    const rect = canvas.getBoundingClientRect();
    const imgRatio = canvas.width / canvas.height;
    const boxRatio = rect.width / rect.height;

    let drawW = rect.width;
    let drawH = rect.height;
    let offsetX = 0;
    let offsetY = 0;
    if (imgRatio > boxRatio) {
      drawH = rect.width / imgRatio;
      offsetY = (rect.height - drawH) / 2;
    } else {
      drawW = rect.height * imgRatio;
      offsetX = (rect.width - drawW) / 2;
    }

    const relX = (e.clientX - rect.left - offsetX) / drawW;
    const relY = (e.clientY - rect.top - offsetY) / drawH;
    if (relX < 0 || relX > 1 || relY < 0 || relY > 1) return null;

    const px = Math.min(canvas.width - 1, Math.max(0, Math.floor(relX * canvas.width)));
    const py = Math.min(canvas.height - 1, Math.max(0, Math.floor(relY * canvas.height)));
    setSelectedPixel({ x: px, y: py, source });
    return { x: px, y: py };
  };

  const computeCrosshairPercent = (px: number, py: number, w: number, h: number) => {
    const imgRatio = w / h;
    let drawW = 1;
    let drawH = 1;
    let ox = 0;
    let oy = 0;
    if (imgRatio > 1) {
      drawH = 1 / imgRatio;
      oy = (1 - drawH) / 2;
    } else {
      drawW = imgRatio;
      ox = (1 - drawW) / 2;
    }
    return {
      left: `${(ox + ((px + 0.5) / w) * drawW) * 100}%`,
      top: `${(oy + ((py + 0.5) / h) * drawH) * 100}%`
    };
  };

  const selectedRearrIsExp = config.rearrangement === 'exp-edge-aware';
  const selectedColorIsExp = config.colorOp === 'exp-neighbour' || config.colorOp === 'exp-behaviour';

  const activeMirrorMeta = MIRROR_AXIS_OPTIONS.find((m) => m.id === config.mirrorAxis);
  const activeDiagMeta = DIAGONAL_MODE_OPTIONS.find((m) => m.id === config.diagonalMode);
  const activeSpiralMeta = SPIRAL_DIRECTION_OPTIONS.find((m) => m.id === config.spiralDirection);
  const activeRotMeta = ROTATION_SELECTION_OPTIONS.find((m) => m.id === config.rotationSelection);
  const activeChanMeta = CHANNEL_ROTATE_OPTIONS.find((m) => m.id === config.channelRotateMode);
  const activeCompMeta = COMPLEMENT_OPTIONS.find((m) => m.id === config.complementChannels);
  const activeMultMeta =
    VALID_MULTIPLIERS.find((m) => m.value === config.multiplier) ?? VALID_MULTIPLIERS[2];

  const hasExpSelected = selectedRearrIsExp || selectedColorIsExp;

  return (
    <section id="lab" className="lab-section section-anchor" aria-label="Encryption Lab workspace">
      <div className="container">
        <div className="lab-layout">
          {/* MAIN LAB GLASS PANEL */}
          <div className="glass-panel lab-main-panel">
            <div className="lab-header">
              <div className="lab-title-row">
                <span className="lab-title-icon" aria-hidden="true">
                  <FlaskConical size={20} />
                </span>
                <div>
                  <h2 className="lab-title">Encryption Lab</h2>
                  <p className="lab-subtitle">
                    Transform pixels visually, lock files with AES-256-GCM password protection, and verify exact restoration.
                  </p>
                </div>
              </div>

              <div className="lab-header-right">
                {/* Prominent Guided Mode Toggle */}
                <label
                  className={`guided-toggle-pill${guidedMode ? ' active' : ''}`}
                  title="Toggle interactive tutorial walkthrough and demo video"
                >
                  <GraduationCap size={14} />
                  <span>Guided Mode</span>
                  <input
                    type="checkbox"
                    checked={guidedMode}
                    onChange={(e) => toggleGuidedMode(e.target.checked)}
                    aria-label="Toggle Guided Mode tutorial"
                  />
                  <span className="mode-switch-track" aria-hidden="true">
                    <span className="mode-switch-thumb" />
                  </span>
                </label>

                <span className="local-badge">
                  <Lock size={13} />
                  <span>Local processing</span>
                </span>

                {(sourceImage || activePackage) && (
                  <button
                    type="button"
                    className="btn-ghost"
                    onClick={handleClearSession}
                    title="Remove uploaded image, encrypted package, and clear passwords"
                  >
                    <Trash2 size={13} />
                    <span>Clear</span>
                  </button>
                )}
              </div>
            </div>

            {guidedMode && (
              <GuidedModeBar
                onWatchDemo={() => setDemoModalOpen(true)}
                onStartGuide={() => setTourActive(true)}
                onTurnOff={() => toggleGuidedMode(false)}
              />
            )}

            <div className="lab-body-grid">
              {/* COLUMN 1: UPLOAD & SAMPLE IMAGES */}
              <div className="upload-col" data-tour="upload">
                <div
                  className={`dropzone${isDragging ? ' dragging' : ''}`}
                  onDragOver={(e) => {
                    e.preventDefault();
                    setIsDragging(true);
                  }}
                  onDragLeave={() => setIsDragging(false)}
                  onDrop={handleDrop}
                >
                  <span className="dropzone-icon" aria-hidden="true">
                    <UploadCloud size={22} />
                  </span>
                  <div className="dropzone-heading">Drag &amp; drop an image or encrypted file</div>
                  <span className="dropzone-or">or</span>
                  <button
                    type="button"
                    className="dropzone-btn"
                    onClick={() => fileInputRef.current?.click()}
                  >
                    <ImageIcon size={14} />
                    <span>{sourceImage || activePackage ? 'Replace File' : 'Choose File'}</span>
                  </button>
                  <span className="dropzone-support">PNG, JPG, JPEG, or .cipherhue</span>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/png,image/jpeg,.png,.jpg,.jpeg,.cipherhue"
                    className="sr-only"
                    onChange={handleInputChange}
                  />
                </div>

                <div className="samples-block">
                  <div className="samples-label">or try a sample image</div>
                  <div className="samples-grid">
                    {SAMPLE_IMAGES.map((sample) => (
                      <button
                        key={sample.id}
                        type="button"
                        className={`sample-thumb${
                          sourceImage?.isSample && sourceImage.name === sample.name ? ' active' : ''
                        }`}
                        title={`${sample.name} — ${sample.description}`}
                        onClick={() => void handleSampleSelect(sample)}
                      >
                        <img src={sample.src} alt={sample.name} />
                      </button>
                    ))}
                  </div>
                </div>

                {sourceImage && (
                  <div className="image-meta-card">
                    <div className="image-meta-top">
                      <span className="image-meta-name" title={sourceImage.name}>
                        {sourceImage.name}
                      </span>
                      <button
                        type="button"
                        className="image-meta-remove"
                        onClick={handleClearSession}
                        aria-label="Remove loaded image"
                        title="Remove image"
                      >
                        <X size={13} />
                      </button>
                    </div>
                    <div className="image-meta-stats">
                      {sourceImage.processedWidth}×{sourceImage.processedHeight} · {sourceImage.format} ·{' '}
                      {formatBytes(sourceImage.sizeBytes)}
                    </div>
                  </div>
                )}

                {uploadedEncryptedOnly && activePackage && (
                  <div className="image-meta-card" style={{ borderColor: 'rgba(46, 230, 214, 0.36)' }}>
                    <div className="image-meta-top">
                      <span className="image-meta-name" style={{ color: 'var(--cyan-300)' }}>
                        <FileKey2 size={12} style={{ verticalAlign: 'middle', marginRight: 4 }} />
                        {activePackage.fileName}
                      </span>
                    </div>
                    <div className="image-meta-stats">
                      {activePackage.header.width}×{activePackage.header.height} · AES-256-GCM ·{' '}
                      {formatBytes(activePackage.sizeBytes)}
                    </div>
                  </div>
                )}
              </div>

              {/* COLUMN 2: SIDE-BY-SIDE IMAGE PREVIEWS */}
              <div className="previews-col">
                <div className="previews-pair">
                  <div className="preview-card">
                    <div className="preview-card-header">
                      <span className="preview-label">
                        <span className="status-dot original" aria-hidden="true" />
                        Original Image
                      </span>
                      {sourceImage && (
                        <span className="mono" style={{ fontSize: 10.5, color: 'var(--text-dim)' }}>
                          {sourceImage.processedWidth}×{sourceImage.processedHeight}
                        </span>
                      )}
                    </div>
                    <div className="canvas-stage">
                      {sourceImage ? (
                        <>
                          <canvas
                            ref={originalCanvasRef}
                            aria-label="Original source image canvas"
                            onMouseMove={(e) => {
                              if (!pixelLocked) pickPixelFromCanvas(e, 'original');
                            }}
                            onClick={(e) => {
                              const picked = pickPixelFromCanvas(e, 'original');
                              if (picked) setPixelLocked(true);
                            }}
                          />
                          {inspection && sourceImage && (
                            <span
                              className="canvas-crosshair"
                              style={computeCrosshairPercent(
                                inspection.originalX,
                                inspection.originalY,
                                sourceImage.buffer.width,
                                sourceImage.buffer.height
                              )}
                              aria-hidden="true"
                            />
                          )}
                        </>
                      ) : uploadedEncryptedOnly ? (
                        <div className="canvas-empty">
                          <FileKey2 size={30} color="var(--cyan-300)" />
                          <span style={{ color: 'var(--text-secondary)' }}>
                            Encrypted file loaded
                          </span>
                          <span>Original is hidden until unlocked</span>
                        </div>
                      ) : (
                        <div className="canvas-empty">
                          <ImageIcon size={28} />
                          <span>Upload an image or pick a sample</span>
                        </div>
                      )}
                    </div>
                  </div>

                  <span className="preview-swap-badge" aria-hidden="true">
                    <ArrowLeftRight size={14} />
                  </span>

                  <div
                    className={`preview-card ${
                      rightView === 'restored' && (verification?.exactMatch || restoredImage)
                        ? 'restored'
                        : 'transformed'
                    }`}
                  >
                    <div className="preview-card-header">
                      <span className="preview-label">
                        <span
                          className={`status-dot ${rightView === 'restored' ? 'restored' : 'transformed'}`}
                          aria-hidden="true"
                        />
                        {rightView === 'restored' ? 'Restored Image' : 'Transformed Image'}
                      </span>

                      {restoredImage && encryptedOutput && (
                        <div className="preview-mode-pills" role="tablist" aria-label="Right preview mode">
                          <button
                            type="button"
                            role="tab"
                            aria-selected={rightView === 'transformed'}
                            className={`preview-mode-pill${rightView === 'transformed' ? ' active' : ''}`}
                            onClick={() => setRightView('transformed')}
                          >
                            Enc
                          </button>
                          <button
                            type="button"
                            role="tab"
                            aria-selected={rightView === 'restored'}
                            className={`preview-mode-pill${rightView === 'restored' ? ' active' : ''}`}
                            onClick={() => setRightView('restored')}
                          >
                            Rest
                          </button>
                        </div>
                      )}
                    </div>

                    <div className="canvas-stage">
                      {(rightView === 'restored' && restoredImage) || encryptedOutput ? (
                        <>
                          <canvas
                            ref={rightCanvasRef}
                            aria-label={
                              rightView === 'restored'
                                ? 'Restored image canvas'
                                : 'Transformed encrypted image canvas'
                            }
                            onMouseMove={(e) => {
                              if (!pixelLocked && rightView === 'transformed') {
                                pickPixelFromCanvas(e, 'transformed');
                              }
                            }}
                            onClick={(e) => {
                              if (rightView === 'transformed') {
                                const picked = pickPixelFromCanvas(e, 'transformed');
                                if (picked) setPixelLocked(true);
                              }
                            }}
                          />
                          {rightView === 'transformed' && inspection && sourceImage && (
                            <span
                              className="canvas-crosshair"
                              style={computeCrosshairPercent(
                                inspection.transformedX,
                                inspection.transformedY,
                                sourceImage.buffer.width,
                                sourceImage.buffer.height
                              )}
                              aria-hidden="true"
                            />
                          )}
                        </>
                      ) : uploadedEncryptedOnly ? (
                        <div className="canvas-empty">
                          <Lock size={30} color="var(--cyan-300)" />
                          <span style={{ color: 'var(--text-secondary)' }}>
                            Locked with AES-256-GCM
                          </span>
                          <span>Enter password &amp; click Decrypt Image</span>
                        </div>
                      ) : (
                        <div className="canvas-empty">
                          <Lock size={28} />
                          <span>Output appears here</span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                <div className="inspect-hint">
                  <span>
                    {pixelLocked
                      ? 'Pixel pinned for inspection — click another pixel or unlock to follow cursor.'
                      : 'Hover or click either preview to inspect RGB values & math.'}
                  </span>
                  {pixelLocked && (
                    <button
                      type="button"
                      className="btn-ghost"
                      style={{ padding: '3px 9px', fontSize: 11 }}
                      onClick={() => setPixelLocked(false)}
                    >
                      Unlock Cursor
                    </button>
                  )}
                </div>

                {encryptedOutput && (
                  <div className="stats-chip-row">
                    <span className="stats-chip">
                      Changed:{' '}
                      {((encryptedOutput.stats.changedPixels / encryptedOutput.stats.totalPixels) * 100).toFixed(1)}%
                    </span>
                    <span className="stats-chip">
                      Avg ΔRGB: {encryptedOutput.stats.avgChannelDelta.toFixed(1)}
                    </span>
                    <span className="stats-chip">
                      Time: {encryptedOutput.stats.durationMs.toFixed(1)} ms
                    </span>
                    {activePackage && (
                      <span
                        className="stats-chip"
                        style={{
                          color: 'var(--cyan-300)',
                          borderColor: 'rgba(46, 230, 214, 0.42)'
                        }}
                      >
                        <Lock size={11} /> AES-256-GCM Sealed
                      </span>
                    )}
                    {verification && (
                      <span
                        className="stats-chip"
                        style={{
                          color: verification.exactMatch ? '#5eead4' : '#fcd34d',
                          borderColor: verification.exactMatch
                            ? 'rgba(52, 211, 153, 0.45)'
                            : 'rgba(251, 191, 36, 0.45)'
                        }}
                      >
                        {verification.exactMatch
                          ? '✓ Exact Match (0 diff)'
                          : `⚠ ${verification.differingPixels.toLocaleString()} diff px`}
                      </span>
                    )}
                  </div>
                )}
              </div>

              {/* COLUMN 3: EDUCATIONAL VISUAL LAYER CONTROLS */}
              <div className="controls-col">
                <div className="control-layer-tag">
                  <span>Visual Transformation Layer</span>
                  <span className="control-step-badge">Educational</span>
                </div>

                <div className="control-step" data-tour="rearrangement">
                  <label htmlFor="rearr-select" className="control-step-label">
                    <span>1. Choose a Pixel Swapping Method</span>
                    {selectedRearrIsExp && <span className="control-step-badge exp">Experimental</span>}
                  </label>
                  <OptionSelect<RearrangementId>
                    id="rearr-select"
                    value={config.rearrangement}
                    options={REARRANGEMENT_META}
                    onChange={(next) => updateConfig('rearrangement', next)}
                    icon={Grid3X3}
                    ariaLabel="Pixel swapping method"
                  />

                  {config.rearrangement === 'mirror' && (
                    <div className="param-box">
                      <div className="param-field">
                        <div className="param-label-row">
                          <span>Mirror Axis</span>
                        </div>
                        <div className="segmented-options">
                          {MIRROR_AXIS_OPTIONS.map((opt) => (
                            <button
                              key={opt.id}
                              type="button"
                              className={`segmented-btn${config.mirrorAxis === opt.id ? ' active' : ''}`}
                              onClick={() => updateConfig('mirrorAxis', opt.id)}
                            >
                              {opt.id === 'horizontal' ? 'Horizontal' : opt.id === 'vertical' ? 'Vertical' : 'Both'}
                            </button>
                          ))}
                        </div>
                        <span className="param-help">{activeMirrorMeta?.description}</span>
                      </div>
                    </div>
                  )}

                  {config.rearrangement === 'diagonal' && (
                    <div className="param-box">
                      <div className="param-field">
                        <div className="param-label-row">
                          <span>Diagonal Pattern</span>
                        </div>
                        <select
                          className="native-select"
                          aria-label="Diagonal mapping pattern"
                          value={config.diagonalMode}
                          onChange={(e) =>
                            updateConfig('diagonalMode', e.target.value as TransformConfig['diagonalMode'])
                          }
                        >
                          {DIAGONAL_MODE_OPTIONS.map((opt) => (
                            <option key={opt.id} value={opt.id}>
                              {opt.label}
                            </option>
                          ))}
                        </select>
                        <span className="param-help">{activeDiagMeta?.description}</span>
                      </div>
                      {config.diagonalMode === 'diagonal-shear' && (
                        <div className="param-field">
                          <div className="param-label-row">
                            <label htmlFor="diag-strength">Shear Strength</label>
                            <span className="param-val">k = {config.diagonalStrength}</span>
                          </div>
                          <input
                            id="diag-strength"
                            type="range"
                            min={1}
                            max={15}
                            value={config.diagonalStrength}
                            className="range-input"
                            onChange={(e) => updateConfig('diagonalStrength', Number(e.target.value))}
                          />
                          <span className="param-help">
                            Controls how steeply each pixel row slides sideways along the diagonal.
                          </span>
                        </div>
                      )}
                    </div>
                  )}

                  {config.rearrangement === 'spiral' && (
                    <div className="param-box">
                      <div className="param-field">
                        <div className="param-label-row">
                          <span>Spiral Direction</span>
                        </div>
                        <div className="segmented-options">
                          {SPIRAL_DIRECTION_OPTIONS.map((opt) => (
                            <button
                              key={opt.id}
                              type="button"
                              className={`segmented-btn${config.spiralDirection === opt.id ? ' active' : ''}`}
                              onClick={() => updateConfig('spiralDirection', opt.id)}
                            >
                              {opt.id === 'clockwise' ? 'Clockwise' : 'Counter-CW'}
                            </button>
                          ))}
                        </div>
                        <span className="param-help">{activeSpiralMeta?.description}</span>
                      </div>
                      <div className="param-field">
                        <div className="param-label-row">
                          <label htmlFor="spiral-shift">Path Shift</label>
                          <span className="param-val">{config.spiralShift}%</span>
                        </div>
                        <input
                          id="spiral-shift"
                          type="range"
                          min={0}
                          max={95}
                          value={config.spiralShift}
                          className="range-input"
                          onChange={(e) => updateConfig('spiralShift', Number(e.target.value))}
                        />
                        <span className="param-help">
                          Advances where the first pixel lands along the spiral path.
                        </span>
                      </div>
                    </div>
                  )}

                  {config.rearrangement === 'rotate-rc' && (
                    <div className="param-box">
                      <div className="param-field">
                        <div className="param-label-row">
                          <span>Line Selection</span>
                        </div>
                        <select
                          className="native-select"
                          aria-label="Row and column line selection"
                          value={config.rotationSelection}
                          onChange={(e) =>
                            updateConfig(
                              'rotationSelection',
                              e.target.value as TransformConfig['rotationSelection']
                            )
                          }
                        >
                          {ROTATION_SELECTION_OPTIONS.map((opt) => (
                            <option key={opt.id} value={opt.id}>
                              {opt.label}
                            </option>
                          ))}
                        </select>
                        <span className="param-help">{activeRotMeta?.description}</span>
                      </div>
                      <div className="param-field">
                        <div className="param-label-row">
                          <label htmlFor="row-shift">Row Shift</label>
                          <span className="param-val">{config.rowShift} px</span>
                        </div>
                        <input
                          id="row-shift"
                          type="range"
                          min={-160}
                          max={160}
                          value={config.rowShift}
                          className="range-input"
                          onChange={(e) => updateConfig('rowShift', Number(e.target.value))}
                        />
                        <span className="param-help">
                          Slides pixels horizontally and wraps edge pixels back to the opposite side.
                        </span>
                      </div>
                      <div className="param-field">
                        <div className="param-label-row">
                          <label htmlFor="col-shift">Column Shift</label>
                          <span className="param-val">{config.colShift} px</span>
                        </div>
                        <input
                          id="col-shift"
                          type="range"
                          min={-160}
                          max={160}
                          value={config.colShift}
                          className="range-input"
                          onChange={(e) => updateConfig('colShift', Number(e.target.value))}
                        />
                        <span className="param-help">
                          Slides pixels vertically after row shifting; decryption reverses columns first.
                        </span>
                      </div>
                    </div>
                  )}

                  {config.rearrangement === 'exp-edge-aware' && (
                    <div className="param-box">
                      <div className="param-field">
                        <div className="param-label-row">
                          <label htmlFor="edge-thresh">Edge Sensitivity</label>
                          <span className="param-val">{config.edgeThreshold}</span>
                        </div>
                        <input
                          id="edge-thresh"
                          type="range"
                          min={8}
                          max={110}
                          value={config.edgeThreshold}
                          className="range-input"
                          onChange={(e) => updateConfig('edgeThreshold', Number(e.target.value))}
                        />
                        <span className="param-help">
                          Lower values move more pixels; higher values scramble only the sharpest outlines.
                        </span>
                      </div>
                    </div>
                  )}
                </div>

                <div className="control-step" data-tour="color-op">
                  <label htmlFor="color-select" className="control-step-label">
                    <span>2. Select a Mathematical Operation</span>
                    {selectedColorIsExp && <span className="control-step-badge exp">Experimental</span>}
                  </label>
                  <OptionSelect<ColorOpId>
                    id="color-select"
                    value={config.colorOp}
                    options={COLOR_OP_META}
                    onChange={(next) => updateConfig('colorOp', next)}
                    icon={Calculator}
                    ariaLabel="Mathematical colour operation"
                  />

                  {(config.colorOp === 'mod-add' || config.colorOp === 'mod-sub') && (
                    <div className="param-box">
                      <div className="param-field">
                        <div className="param-label-row">
                          <label htmlFor="mod-offset">Shift Offset</label>
                          <span className="param-val">
                            {config.colorOp === 'mod-add' ? '+' : '−'}
                            {config.modOffset}
                          </span>
                        </div>
                        <input
                          id="mod-offset"
                          type="range"
                          min={0}
                          max={255}
                          value={config.modOffset}
                          className="range-input"
                          onChange={(e) => updateConfig('modOffset', Number(e.target.value))}
                        />
                        <span className="param-help">
                          {config.passcode.trim()
                            ? `Combined with visual pattern key for an effective shift of ${liveParamsPreview.offset} (mod 256).`
                            : 'Shifts every Red, Green, and Blue value by this amount, wrapping around 0–255.'}
                        </span>
                      </div>
                    </div>
                  )}

                  {config.colorOp === 'channel-rotate' && (
                    <div className="param-box">
                      <div className="param-field">
                        <div className="param-label-row">
                          <span>Channel Order</span>
                        </div>
                        <select
                          className="native-select"
                          aria-label="RGB channel rotation mode"
                          value={config.channelRotateMode}
                          onChange={(e) =>
                            updateConfig(
                              'channelRotateMode',
                              e.target.value as TransformConfig['channelRotateMode']
                            )
                          }
                        >
                          {CHANNEL_ROTATE_OPTIONS.map((opt) => (
                            <option key={opt.id} value={opt.id}>
                              {opt.label}
                            </option>
                          ))}
                        </select>
                        <span className="param-help">{activeChanMeta?.description}</span>
                      </div>
                    </div>
                  )}

                  {config.colorOp === 'complement' && (
                    <div className="param-box">
                      <div className="param-field">
                        <div className="param-label-row">
                          <span>Channels to Invert</span>
                        </div>
                        <select
                          className="native-select"
                          aria-label="Colour complement channels"
                          value={config.complementChannels}
                          onChange={(e) =>
                            updateConfig(
                              'complementChannels',
                              e.target.value as TransformConfig['complementChannels']
                            )
                          }
                        >
                          {COMPLEMENT_OPTIONS.map((opt) => (
                            <option key={opt.id} value={opt.id}>
                              {opt.label}
                            </option>
                          ))}
                        </select>
                        <span className="param-help">{activeCompMeta?.description}</span>
                      </div>
                    </div>
                  )}

                  {config.colorOp === 'mod-mul' && (
                    <div className="param-box">
                      <div className="param-field">
                        <div className="param-label-row">
                          <label htmlFor="mul-select">Odd Multiplier (mod 256)</label>
                          <span className="param-val">inv = {activeMultMeta.inverse}</span>
                        </div>
                        <select
                          id="mul-select"
                          className="native-select mono"
                          value={config.multiplier}
                          onChange={(e) => updateConfig('multiplier', Number(e.target.value))}
                        >
                          {VALID_MULTIPLIERS.map((m) => (
                            <option key={m.value} value={m.value}>
                              ×{m.value} (inverse ×{m.inverse} mod 256)
                            </option>
                          ))}
                        </select>
                        <span className="param-help">
                          Only odd numbers have a unique inverse modulo 256, because gcd(m, 256) must equal 1.
                        </span>
                      </div>
                    </div>
                  )}

                  {config.colorOp === 'exp-neighbour' && (
                    <div className="param-box">
                      <div className="param-field">
                        <div className="param-label-row">
                          <label htmlFor="diff-key">Chain Key Byte</label>
                          <span className="param-val">{config.diffusionStrength}</span>
                        </div>
                        <input
                          id="diff-key"
                          type="range"
                          min={0}
                          max={255}
                          value={config.diffusionStrength}
                          className="range-input"
                          onChange={(e) => updateConfig('diffusionStrength', Number(e.target.value))}
                        />
                        <span className="param-help">
                          Seeds the starting pixel chain value; every pixel depends on the previous encrypted pixel.
                        </span>
                      </div>
                    </div>
                  )}

                  {config.colorOp === 'exp-behaviour' && (
                    <div className="param-box">
                      <div className="param-field">
                        <div className="param-label-row">
                          <label htmlFor="behav-rounds">Mixing Rounds</label>
                          <span className="param-val">{config.behaviourRounds}</span>
                        </div>
                        <input
                          id="behav-rounds"
                          type="range"
                          min={1}
                          max={4}
                          value={config.behaviourRounds}
                          className="range-input"
                          onChange={(e) => updateConfig('behaviourRounds', Number(e.target.value))}
                        />
                        <span className="param-help">
                          More rounds blend Red, Green, and Blue together more strongly while staying 100% invertible.
                        </span>
                      </div>
                    </div>
                  )}
                </div>

                {/* Expandable Experimental Algorithms Category */}
                <div className="exp-accordion">
                  <button
                    type="button"
                    className="exp-accordion-trigger"
                    aria-expanded={expOpen}
                    onClick={() => setExpOpen((prev) => !prev)}
                  >
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 7 }}>
                      <Sparkles size={14} />
                      <span>Experimental Algorithms</span>
                      {hasExpSelected && <span className="control-step-badge exp">Active</span>}
                    </span>
                    <ChevronDown
                      size={15}
                      style={{
                        transform: expOpen ? 'rotate(180deg)' : 'none',
                        transition: 'transform 0.2s ease'
                      }}
                    />
                  </button>

                  {expOpen && (
                    <div className="exp-accordion-body">
                      <p className="param-help" style={{ color: '#cbd5e1' }}>
                        All three experimental algorithms are strictly reversible pixel-for-pixel.
                        Select one to test advanced diffusion or content-adaptive scrambling.
                      </p>

                      {COLOR_OP_META.filter((m) => m.isExperimental).map((exp) => (
                        <button
                          key={exp.id}
                          type="button"
                          className={`exp-choice-btn${config.colorOp === exp.id ? ' active' : ''}`}
                          onClick={() => updateConfig('colorOp', exp.id)}
                        >
                          <span className="exp-choice-title">
                            <span>{exp.label}</span>
                            <span className="option-select-tag exp">Colour</span>
                          </span>
                          <span className="exp-choice-desc">{exp.description}</span>
                        </button>
                      ))}

                      {REARRANGEMENT_META.filter((m) => m.isExperimental).map((exp) => (
                        <button
                          key={exp.id}
                          type="button"
                          className={`exp-choice-btn${config.rearrangement === exp.id ? ' active' : ''}`}
                          onClick={() => updateConfig('rearrangement', exp.id)}
                        >
                          <span className="exp-choice-title">
                            <span>{exp.label}</span>
                            <span className="option-select-tag exp">Spatial</span>
                          </span>
                          <span className="exp-choice-desc">{exp.description}</span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {/* Optional Visual Pattern Key (distinct from real AES-GCM password below!) */}
                <div className="control-step">
                  <label htmlFor="passcode-input" className="control-step-label">
                    <span>3. Visual Pattern Key (Optional)</span>
                  </label>
                  <div className="passcode-wrap">
                    <Sparkles size={14} className="passcode-icon" aria-hidden="true" />
                    <input
                      id="passcode-input"
                      type="text"
                      className="text-input"
                      placeholder="Optional visual seed..."
                      value={config.passcode}
                      onChange={(e) => updateConfig('passcode', e.target.value)}
                    />
                  </div>
                  <span className="param-help">
                    Tweaks visual shuffle pattern only (educational). For real cryptographic file
                    locking, use <strong>Password Protection</strong> below.
                  </span>
                </div>
              </div>
            </div>

            {/* DEDICATED PROMINENT PASSWORD PROTECTION SECTION (WEB CRYPTO AES-256-GCM) */}
            <PasswordProtectionCard
              protectionEnabled={protectionEnabled}
              onProtectionToggle={(enabled) => {
                setProtectionEnabled(enabled);
                setPwValidationError(null);
                setDecryptError(null);
              }}
              encryptPassword={encryptPassword}
              onEncryptPasswordChange={(val) => {
                setEncryptPassword(val);
                if (pwValidationError) setPwValidationError(null);
              }}
              confirmPassword={confirmPassword}
              onConfirmPasswordChange={(val) => {
                setConfirmPassword(val);
                if (pwValidationError) setPwValidationError(null);
              }}
              decryptPassword={decryptPassword}
              onDecryptPasswordChange={(val) => {
                setDecryptPassword(val);
                if (decryptError) setDecryptError(null);
              }}
              activePackage={activePackage}
              uploadedEncryptedOnly={uploadedEncryptedOnly}
              validationError={pwValidationError}
              decryptError={decryptError}
            />

            {/* Primary Actions */}
            <div className="lab-actions-bar">
              <button
                type="button"
                className="btn-primary"
                data-tour="encrypt-btn"
                onClick={() => void handleEncrypt()}
                disabled={isProcessing || !sourceImage}
              >
                {isProcessing ? <Loader2 size={16} className="spinner" /> : <Lock size={16} />}
                <span>
                  {protectionEnabled ? 'Encrypt Image (AES-256-GCM)' : 'Encrypt Visual Layer'}
                </span>
                <ArrowRight size={16} />
              </button>

              <button
                type="button"
                className="btn-secondary"
                data-tour="decrypt-btn"
                onClick={() => void handleDecrypt()}
                disabled={isProcessing || (!encryptedOutput && !activePackage)}
              >
                <RefreshCw size={16} />
                <span>Decrypt Image</span>
              </button>
            </div>

            {/* Secondary action row: Reset & Downloads */}
            <div className="lab-utility-row" data-tour="downloads">
              <div className="lab-utility-group">
                <button
                  type="button"
                  className="btn-ghost"
                  onClick={handleReset}
                  disabled={!sourceImage}
                >
                  <RotateCcw size={13} />
                  <span>Reset View</span>
                </button>
                <button
                  type="button"
                  className="btn-ghost"
                  style={
                    activePackage
                      ? {
                          color: 'var(--cyan-300)',
                          borderColor: 'rgba(46, 230, 214, 0.42)'
                        }
                      : undefined
                  }
                  onClick={() => activePackage && downloadEncryptedPackage(activePackage)}
                  disabled={!activePackage}
                >
                  <FileKey2 size={13} />
                  <span>Download Encrypted .cipherhue</span>
                </button>
                <button
                  type="button"
                  className="btn-ghost"
                  onClick={() =>
                    encryptedOutput &&
                    downloadBufferAsPng(
                      encryptedOutput.image,
                      `cipherhue-preview-${Date.now()}.png`
                    )
                  }
                  disabled={!encryptedOutput}
                >
                  <Download size={13} />
                  <span>Download Preview PNG</span>
                </button>
                <button
                  type="button"
                  className="btn-ghost"
                  onClick={() =>
                    restoredImage &&
                    downloadBufferAsPng(restoredImage, `cipherhue-restored-${Date.now()}.png`)
                  }
                  disabled={!restoredImage}
                >
                  <Download size={13} />
                  <span>Download Restored PNG</span>
                </button>
              </div>
              <span style={{ fontSize: 11.2, color: 'var(--text-dim)' }}>
                <code>.cipherhue</code> files store authenticated AES-256-GCM ciphertext; PNG downloads are lossless previews.
              </span>
            </div>

            {/* Status / Exact Verification Banner */}
            {statusMessage && (
              <div className={`status-banner ${statusMessage.tone}`} role="status">
                {statusMessage.tone === 'success' ? (
                  <CheckCircle2 size={18} style={{ flexShrink: 0, marginTop: 1 }} />
                ) : statusMessage.tone === 'warning' || statusMessage.tone === 'error' ? (
                  <AlertTriangle size={18} style={{ flexShrink: 0, marginTop: 1 }} />
                ) : (
                  <Sparkles size={18} style={{ flexShrink: 0, marginTop: 1 }} />
                )}
                <div>
                  <strong>{statusMessage.title}:</strong> {statusMessage.detail}
                </div>
              </div>
            )}

            {configDirty && encryptedOutput && !uploadedEncryptedOnly && (
              <div className="status-banner warning" role="status">
                <AlertTriangle size={16} style={{ flexShrink: 0, marginTop: 1 }} />
                <div>
                  <strong>Parameters changed:</strong> Click <strong>Encrypt Image</strong> to apply
                  your new visual settings
                  {activePackage ? ' and seal a new .cipherhue file' : ''}.
                </div>
              </div>
            )}
          </div>

          {/* RIGHT SIDE: DEDICATED "WHAT'S HAPPENING?" PIXEL INSPECTOR */}
          <PixelInspector
            image={inspectorImage}
            inspection={inspection}
            config={appliedConfig}
            effectiveOffset={liveParamsPreview.offset}
            effectiveMultiplier={liveParamsPreview.multiplier}
            multiplierInverse={liveParamsPreview.multiplierInverse}
            hasTransformed={Boolean(encryptedOutput)}
          />
        </div>
      </div>

      <WatchDemoModal
        open={demoModalOpen}
        onClose={() => setDemoModalOpen(false)}
        onStartInteractiveGuide={() => {
          toggleGuidedMode(true);
          setTourActive(true);
        }}
      />

      <StepByStepGuide
        active={guidedMode && tourActive}
        onClose={() => setTourActive(false)}
      />
    </section>
  );
}
