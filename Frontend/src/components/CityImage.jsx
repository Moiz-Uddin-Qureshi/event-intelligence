import React, { useEffect, useState } from 'react';
import { Landmark, MapPin } from 'lucide-react';
import { cityService } from '../services/cityService';

export default function CityImage({
  cityName,
  src,
  landmark,
  alt,
  className = '',
  lazy = true,
  showFallbackText = true,
}) {
  const [resolvedSrc, setResolvedSrc] = useState(src || '');
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let active = true;
    setLoaded(false);
    setFailed(false);

    if (src) {
      setResolvedSrc(src);
      return undefined;
    }

    if (cityName) {
      cityService.resolveCityLandmarkImage(cityName).then((wikiUrl) => {
        if (!active) return;
        if (wikiUrl) {
          setResolvedSrc(wikiUrl);
        } else {
          setFailed(true);
        }
      });
    } else {
      setFailed(true);
    }

    return () => {
      active = false;
    };
  }, [cityName, src]);

  const handleImageError = async () => {
    // Attempt dynamic Wikipedia lookup for this exact city if primary URL fails
    if (cityName && resolvedSrc === src) {
      const fallbackUrl = await cityService.resolveCityLandmarkImage(cityName);
      if (fallbackUrl && fallbackUrl !== resolvedSrc) {
        setResolvedSrc(fallbackUrl);
        return;
      }
    }
    setFailed(true);
  };

  if (failed || !resolvedSrc) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-slate-900 via-indigo-950 to-purple-950 text-white p-6 ${className}`}
      >
        {showFallbackText && (
          <>
            <div className="w-12 h-12 rounded-2xl bg-white/10 backdrop-blur-sm flex items-center justify-center mb-2">
              <Landmark className="w-6 h-6 text-indigo-300" />
            </div>
            <p className="text-sm font-bold tracking-wide">{cityName || 'India'}</p>
            {landmark && (
              <p className="text-xs text-indigo-200 mt-0.5 flex items-center gap-1">
                <MapPin className="w-3 h-3" /> {landmark}
              </p>
            )}
          </>
        )}
      </div>
    );
  }

  return (
    <img
      key={resolvedSrc}
      src={resolvedSrc}
      alt={alt || `${landmark || cityName} landmark`}
      loading={lazy ? 'lazy' : 'eager'}
      onLoad={() => setLoaded(true)}
      onError={handleImageError}
      className={`${className} transition-opacity duration-700 ${
        loaded ? 'opacity-100' : 'opacity-0'
      }`}
    />
  );
}
