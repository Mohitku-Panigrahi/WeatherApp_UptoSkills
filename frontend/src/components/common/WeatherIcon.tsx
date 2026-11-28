import React from 'react';
import {
  Sun,
  CloudSun,
  Cloud,
  CloudRain,
  CloudDrizzle,
  CloudSnow,
  CloudLightning,
  CloudFog,
  Wind,
} from 'lucide-react';

interface WeatherIconProps {
  code?: number;
  className?: string;
  size?: number;
}

export const WeatherIcon: React.FC<WeatherIconProps> = ({ code = 0, className = '', size = 20 }) => {
  // Clear
  if (code === 0) return <Sun size={size} className={`text-[#F5B942] ${className}`} />;
  // Mainly clear / partly cloudy
  if (code >= 1 && code <= 2) return <CloudSun size={size} className={`text-[#20D9E8] ${className}`} />;
  // Overcast
  if (code === 3) return <Cloud size={size} className={`text-[#91A5BB] ${className}`} />;
  // Fog
  if (code === 45 || code === 48) return <CloudFog size={size} className={`text-[#91A5BB] ${className}`} />;
  // Drizzle
  if (code >= 51 && code <= 57) return <CloudDrizzle size={size} className={`text-[#299CFF] ${className}`} />;
  // Rain
  if ((code >= 61 && code <= 67) || (code >= 80 && code <= 82))
    return <CloudRain size={size} className={`text-[#20D9E8] ${className}`} />;
  // Snow
  if ((code >= 71 && code <= 77) || code === 85 || code === 86)
    return <CloudSnow size={size} className={`text-[#EDF5FF] ${className}`} />;
  // Thunderstorm / Severe
  if (code >= 95) return <CloudLightning size={size} className={`text-[#F06565] ${className}`} />;

  return <Sun size={size} className={`text-[#F5B942] ${className}`} />;
};
