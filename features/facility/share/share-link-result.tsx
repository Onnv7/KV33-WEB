import { Copy, Download } from 'lucide-react';
import Image from 'next/image';
import QRCode from 'qrcode';
import { useEffect, useState } from 'react';
import { inputClass } from '@/shared/ui/form-classes';
import type { ShareLink } from './facility-share.api';
import { formatShareExpiry, qrFileName, shareUrl } from './share-format';

export const shareButton =
  'border-border text-foreground hover:bg-muted inline-flex items-center justify-center gap-2 rounded-lg border px-3 py-2 text-sm font-medium transition disabled:cursor-not-allowed disabled:opacity-50';

export function ShareLinkResult({
  link,
  facilityName,
  onCopy,
}: {
  link: ShareLink;
  facilityName: string;
  onCopy: (url: string) => void;
}) {
  const url = shareUrl(link.token);
  const [qr, setQr] = useState<string | null>();

  useEffect(() => {
    let active = true;
    QRCode.toDataURL(url, { width: 512, margin: 2 }).then(
      (data) => {
        if (active) setQr(data);
      },
      () => {
        if (active) setQr(null);
      },
    );
    return () => {
      active = false;
    };
  }, [url]);

  return (
    <div className="border-border space-y-3 rounded-xl border p-4">
      <div className="flex gap-2">
        <input
          readOnly
          aria-label="Link chia sẻ"
          value={url}
          onFocus={(event) => event.target.select()}
          className={`${inputClass()} min-w-0`}
        />
        <button
          type="button"
          className={shareButton}
          onClick={() => onCopy(url)}
        >
          <Copy size={16} />
          Copy
        </button>
      </div>
      <div className="flex flex-col items-center gap-3">
        {qr ? (
          <>
            <Image
              src={qr}
              alt={`Mã QR của ${facilityName}`}
              width={208}
              height={208}
              unoptimized
              className="border-border rounded-lg border bg-white"
            />
            <a
              href={qr}
              download={qrFileName(facilityName)}
              className={shareButton}
            >
              <Download size={16} />
              Tải QR
            </a>
          </>
        ) : (
          <p className="text-muted-foreground text-sm" role="status">
            {qr === null ? 'Không thể tạo mã QR.' : 'Đang tạo mã QR...'}
          </p>
        )}
        <p className="text-muted-foreground text-xs">
          {formatShareExpiry(link.expiresAt)}
        </p>
      </div>
    </div>
  );
}
