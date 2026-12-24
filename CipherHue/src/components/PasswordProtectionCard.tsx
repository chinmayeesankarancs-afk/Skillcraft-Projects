import { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Eye,
  EyeOff,
  FileKey2,
  KeyRound,
  Lock,
  ShieldCheck,
  Unlock
} from 'lucide-react';
import { evaluatePasswordStrength } from '../engine/crypto';
import type { EncryptedPackage } from '../engine/crypto';
import { formatBytes } from '../engine/mathUtils';

interface PasswordProtectionCardProps {
  protectionEnabled: boolean;
  onProtectionToggle: (enabled: boolean) => void;
  encryptPassword: string;
  onEncryptPasswordChange: (val: string) => void;
  confirmPassword: string;
  onConfirmPasswordChange: (val: string) => void;
  decryptPassword: string;
  onDecryptPasswordChange: (val: string) => void;
  activePackage: EncryptedPackage | null;
  uploadedEncryptedOnly: boolean;
  validationError: string | null;
  decryptError: string | null;
}

export function PasswordProtectionCard({
  protectionEnabled,
  onProtectionToggle,
  encryptPassword,
  onEncryptPasswordChange,
  confirmPassword,
  onConfirmPasswordChange,
  decryptPassword,
  onDecryptPasswordChange,
  activePackage,
  uploadedEncryptedOnly,
  validationError,
  decryptError
}: PasswordProtectionCardProps) {
  const [showEncryptPw, setShowEncryptPw] = useState(false);
  const [showConfirmPw, setShowConfirmPw] = useState(false);
  const [showDecryptPw, setShowDecryptPw] = useState(false);

  const strength = evaluatePasswordStrength(encryptPassword);
  const passwordsMatch =
    encryptPassword.length > 0 && confirmPassword.length > 0 && encryptPassword === confirmPassword;
  const mismatch = confirmPassword.length > 0 && encryptPassword !== confirmPassword;

  return (
    <section
      className={`pw-card${protectionEnabled ? ' enabled' : ''}`}
      data-tour="password"
      aria-label="Password Protection"
    >
      <div className="pw-card-header">
        <div className="pw-title-group">
          <span className="pw-icon-box" aria-hidden="true">
            <ShieldCheck size={18} />
          </span>
          <div>
            <div className="pw-title-row">
              <h3>Password Protection</h3>
              <span className={`pw-crypto-badge${protectionEnabled ? ' active' : ''}`}>
                {protectionEnabled ? 'AES-256-GCM · PBKDF2' : 'Visual Layer Only'}
              </span>
            </div>
            <p className="pw-subtitle">
              Your password is used to protect the encryption process. You will need the same
              password to decrypt and restore your image.
            </p>
          </div>
        </div>

        <label className="mode-switch" title="Enable or disable real AES-256-GCM password encryption">
          <input
            type="checkbox"
            checked={protectionEnabled}
            onChange={(e) => onProtectionToggle(e.target.checked)}
            aria-label="Toggle AES-256-GCM password protection"
          />
          <span className="mode-switch-track" aria-hidden="true">
            <span className="mode-switch-thumb" />
          </span>
          <span className="mode-switch-text">
            {protectionEnabled ? 'Required ON' : 'OFF'}
          </span>
        </label>
      </div>

      {!protectionEnabled ? (
        <div className="pw-off-note">
          <AlertTriangle size={15} style={{ flexShrink: 0, marginTop: 1 }} />
          <span>
            Password protection is currently <strong>OFF</strong>. Only the educational visual pixel
            rearrangement and RGB math layer will run. Turn this ON to protect your exported image
            file with real Web Crypto <strong>AES-256-GCM</strong> encryption.
          </span>
        </div>
      ) : (
        <div className="pw-body-grid">
          {/* LEFT: Encrypt Password Setup */}
          <div className="pw-pane">
            <div className="pw-pane-title">
              <Lock size={13} color="var(--cyan-300)" />
              <span>Set Encryption Password</span>
            </div>

            <div className="pw-inputs-row">
              <div className="pw-field">
                <label htmlFor="pw-enter" className="pw-field-label">
                  Enter Password
                </label>
                <div className="pw-input-wrap">
                  <input
                    id="pw-enter"
                    type={showEncryptPw ? 'text' : 'password'}
                    className="text-input pw-input"
                    placeholder="Create a strong password..."
                    autoComplete="new-password"
                    value={encryptPassword}
                    disabled={uploadedEncryptedOnly}
                    onChange={(e) => onEncryptPasswordChange(e.target.value)}
                  />
                  <button
                    type="button"
                    className="pw-eye-btn"
                    onClick={() => setShowEncryptPw((p) => !p)}
                    aria-label={showEncryptPw ? 'Hide password' : 'Show password'}
                  >
                    {showEncryptPw ? <EyeOff size={15} /> : <Eye size={15} />}
                  </button>
                </div>
              </div>

              <div className="pw-field">
                <label htmlFor="pw-confirm" className="pw-field-label">
                  Confirm Password
                </label>
                <div className="pw-input-wrap">
                  <input
                    id="pw-confirm"
                    type={showConfirmPw ? 'text' : 'password'}
                    className="text-input pw-input"
                    placeholder="Re-enter password..."
                    autoComplete="new-password"
                    value={confirmPassword}
                    disabled={uploadedEncryptedOnly}
                    onChange={(e) => onConfirmPasswordChange(e.target.value)}
                  />
                  <button
                    type="button"
                    className="pw-eye-btn"
                    onClick={() => setShowConfirmPw((p) => !p)}
                    aria-label={showConfirmPw ? 'Hide confirm password' : 'Show confirm password'}
                  >
                    {showConfirmPw ? <EyeOff size={15} /> : <Eye size={15} />}
                  </button>
                </div>
              </div>
            </div>

            {/* Live Password Strength Indicator */}
            <div className="pw-strength-block">
              <div className="pw-strength-top">
                <span className="pw-strength-label">Password strength:</span>
                <span className="pw-strength-value" style={{ color: strength.color }}>
                  {strength.label}
                </span>
              </div>
              <div className="pw-strength-bars" aria-hidden="true">
                {[1, 2, 3, 4].map((seg) => (
                  <span
                    key={seg}
                    className="pw-strength-seg"
                    style={{
                      backgroundColor:
                        strength.score >= seg ? strength.color : 'rgba(125, 195, 224, 0.14)'
                    }}
                  />
                ))}
              </div>
              <div className="pw-checks-row">
                <span className={strength.checks.length ? 'ok' : ''}>8+ chars</span>
                <span className={strength.checks.mixedCase ? 'ok' : ''}>A–Z &amp; a–z</span>
                <span className={strength.checks.number ? 'ok' : ''}>0–9</span>
                <span className={strength.checks.symbol ? 'ok' : ''}>Symbol</span>
              </div>
            </div>

            {passwordsMatch && (
              <div className="pw-inline-msg ok">
                <CheckCircle2 size={13} />
                <span>Passwords match. Ready to encrypt with AES-256-GCM.</span>
              </div>
            )}
            {mismatch && (
              <div className="pw-inline-msg err">
                <AlertTriangle size={13} />
                <span>Passwords do not match yet.</span>
              </div>
            )}
            {validationError && !mismatch && (
              <div className="pw-inline-msg err">
                <AlertTriangle size={13} />
                <span>{validationError}</span>
              </div>
            )}
          </div>

          {/* RIGHT: Decrypt Password + Active Encrypted File Info */}
          <div className="pw-pane pw-pane-decrypt" data-tour="decrypt-password">
            <div className="pw-pane-title">
              <Unlock size={13} color="var(--cyan-300)" />
              <span>Unlock &amp; Decrypt Password</span>
            </div>

            <div className="pw-field">
              <label htmlFor="pw-decrypt" className="pw-field-label">
                Enter Password to Decrypt
              </label>
              <div className="pw-input-wrap">
                <input
                  id="pw-decrypt"
                  type={showDecryptPw ? 'text' : 'password'}
                  className="text-input pw-input"
                  placeholder="Enter the password used to encrypt..."
                  autoComplete="current-password"
                  value={decryptPassword}
                  onChange={(e) => onDecryptPasswordChange(e.target.value)}
                />
                <button
                  type="button"
                  className="pw-eye-btn"
                  onClick={() => setShowDecryptPw((p) => !p)}
                  aria-label={showDecryptPw ? 'Hide decryption password' : 'Show decryption password'}
                >
                  {showDecryptPw ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
            </div>

            {activePackage ? (
              <div className="pw-envelope-box">
                <div className="pw-envelope-top">
                  <FileKey2 size={14} color="var(--cyan-300)" />
                  <span className="pw-envelope-name" title={activePackage.fileName}>
                    {activePackage.fileName}
                  </span>
                  <span className="mono" style={{ fontSize: 10.5, color: 'var(--text-muted)' }}>
                    {formatBytes(activePackage.sizeBytes)}
                  </span>
                </div>
                <div className="pw-envelope-meta mono">
                  <span>Salt: {activePackage.saltHex.slice(0, 12)}…</span>
                  <span>IV: {activePackage.ivHex.slice(0, 12)}…</span>
                  <span>Iter: {activePackage.header.iterations.toLocaleString()}</span>
                </div>
              </div>
            ) : (
              <div className="pw-envelope-empty">
                <KeyRound size={14} />
                <span>
                  Click <strong>Encrypt Image</strong> to seal a new <code>.cipherhue</code> file,
                  or drop an existing <code>.cipherhue</code> file into the upload box.
                </span>
              </div>
            )}

            {decryptError && (
              <div className="pw-inline-msg err">
                <AlertTriangle size={13} />
                <span>{decryptError}</span>
              </div>
            )}

            <p className="pw-recovery-warn">
              Passwords are never saved or stored in plaintext.{' '}
              <strong>Losing your password means the encrypted file cannot be recovered.</strong>
            </p>
          </div>
        </div>
      )}
    </section>
  );
}
