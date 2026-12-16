import {Archive, BookMarked, Briefcase, Database, GraduationCap, Users} from 'lucide-react';
import {useId} from 'react';

interface EduCloudLogoProps {
  className?: string;
}

export function EduCloudLogo({className = 'h-9 w-9'}: EduCloudLogoProps) {
  const gradId = useId();

  return (
    <div
      className={`relative flex items-center justify-center rounded-xl bg-gradient-to-br from-blue-800 via-blue-900 to-blue-950 text-white shrink-0 shadow-sm ring-1 ring-white/15 dark:ring-blue-400/20 ${className}`}
    >
      <svg
        viewBox="0 0 40 40"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="h-[72%] w-[72%]"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={gradId} x1="6" y1="6" x2="34" y2="34" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="100%" stopColor="#DBEAFE" />
          </linearGradient>
        </defs>

        {/* Awan cloud storage dengan aksen arsitektur kubah akademik */}
        <path
          d="M11 21.5H28.2C30.85 21.5 33 19.45 33 16.9C33 14.5 31.1 12.55 28.65 12.4C27.6 9.15 24.55 6.8 20.9 6.8C16.6 6.8 13.1 10.05 12.8 14.25C10.15 14.7 8.1 16.9 8.1 19.4C8.1 20.65 9.3 21.5 11 21.5Z"
          fill="white"
          fillOpacity="0.14"
          stroke={`url(#${gradId})`}
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Siluet toga wisuda minimalis di dalam awan sebagai identitas universitas */}
        <path d="M20.5 11.2L26.5 13.8L20.5 16.4L14.5 13.8L20.5 11.2Z" fill="#FBBF24" />
        <path
          d="M26.5 13.8V17.4"
          stroke="#FBBF24"
          strokeWidth="1.6"
          strokeLinecap="round"
        />

        {/* Buku terbuka di bagian bawah lambang pengetahuan */}
        <path
          d="M9.5 24.5C13.5 24.5 17.2 25.45 20 27.3C22.8 25.45 26.5 24.5 30.5 24.5V33C26.5 33 22.8 33.85 20 35.4C17.2 33.85 13.5 33 9.5 33V24.5Z"
          fill="white"
          fillOpacity="0.1"
          stroke={`url(#${gradId})`}
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Tulang punggung buku berwarna emas akademik */}
        <path
          d="M20 27.3V35.4"
          stroke="#FBBF24"
          strokeWidth="2"
          strokeLinecap="round"
        />
      </svg>
    </div>
  );
}

export function getBucketIcon(bucketName: string) {
  switch (bucketName) {
    case 'bucket-akademik':
      return GraduationCap;
    case 'bucket-dosen':
      return Users;
    case 'bucket-materi':
      return BookMarked;
    case 'bucket-administrasi':
      return Briefcase;
    case 'bucket-arsip':
      return Archive;
    default:
      return Database;
  }
}
