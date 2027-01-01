'use client';

import { LocateFixed } from 'lucide-react';
import { useState } from 'react';
import { inputClass } from '@/shared/ui/form-classes';
import { tableColumnApi } from '../table-column.api';
import { isShortMapsLink, parseLocation } from '../location';

type LocationInputProps = {
  id?: string;
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
  placeholder?: string;
};

export function LocationInput({
  id,
  value,
  onChange,
  disabled,
  placeholder,
}: LocationInputProps) {
  const [locating, setLocating] = useState(false);
  const [resolving, setResolving] = useState(false);
  const [accuracy, setAccuracy] = useState<number | null>(null);
  const [error, setError] = useState('');

  const handleLocate = () => {
    if (!window.isSecureContext) {
      setError('Cần HTTPS để lấy vị trí');
      setAccuracy(null);
      return;
    }
    if (!navigator.geolocation) {
      setError('Không lấy được vị trí');
      setAccuracy(null);
      return;
    }
    setLocating(true);
    setError('');
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        setLocating(false);
        setAccuracy(Math.round(coords.accuracy));
        onChange(
          `${coords.latitude.toFixed(6)},${coords.longitude.toFixed(6)}`,
        );
      },
      (geoError) => {
        setLocating(false);
        setAccuracy(null);
        if (geoError.code === geoError.PERMISSION_DENIED) {
          setError('Bạn chưa cho phép truy cập vị trí');
        } else if (geoError.code === geoError.TIMEOUT) {
          setError('Hết thời gian chờ GPS, thử lại ở nơi thoáng');
        } else {
          setError('Không lấy được vị trí');
        }
      },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 },
    );
  };

  const handleTextChange = (next: string) => {
    setAccuracy(null);
    if (error) {
      setError('');
    }
    onChange(next);
  };

  const handleBlur = () => {
    if (isShortMapsLink(value)) {
      setResolving(true);
      setError('');
      void tableColumnApi
        .resolveLocation(value.trim())
        .then((url) => {
          const parsed = parseLocation(url);
          if (!parsed) throw new Error('Invalid location URL');
          onChange(parsed);
        })
        .catch(() => {
          setError(
            'Không đọc được link rút gọn, hãy mở link rồi copy lại link đầy đủ',
          );
        })
        .finally(() => setResolving(false));
      return;
    }
    if (!value.trim()) return;
    const parsed = parseLocation(value);
    if (parsed) {
      setError('');
      onChange(parsed);
    }
  };

  return (
    <div className="space-y-1.5">
      <div className="flex flex-col gap-2 sm:flex-row">
        <input
          id={id}
          type="text"
          disabled={disabled || resolving}
          value={value}
          placeholder={placeholder}
          onChange={(event) => handleTextChange(event.target.value)}
          onBlur={handleBlur}
          className={inputClass(Boolean(error))}
        />
        <button
          type="button"
          disabled={disabled || locating}
          onClick={handleLocate}
          className="border-border text-foreground hover:bg-muted inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-lg border px-3 text-sm font-medium whitespace-nowrap transition disabled:cursor-not-allowed disabled:opacity-70"
        >
          <LocateFixed className="h-4 w-4 shrink-0" aria-hidden="true" />
          {locating ? 'Đang lấy vị trí...' : 'Lấy vị trí hiện tại'}
        </button>
      </div>
      {resolving ? (
        <p className="text-muted-foreground text-xs">Đang đọc link...</p>
      ) : error ? (
        <p className="text-xs text-red-600">{error}</p>
      ) : accuracy !== null ? (
        <p className="text-muted-foreground text-xs">
          Độ chính xác ±{accuracy} m
        </p>
      ) : null}
    </div>
  );
}
