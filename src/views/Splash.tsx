import React, { useEffect, useState } from 'react';
import { useDatabase } from '../context/DatabaseContext';

export const Splash: React.FC = () => {
  const { dismissSplash } = useDatabase();
  const [fadeOut, setFadeOut] = useState(false);

  useEffect(() => {
    // Show splash for 2.5 seconds, then trigger fade out
    const timer = setTimeout(() => {
      setFadeOut(true);
      const dismissTimer = setTimeout(() => {
        dismissSplash();
      }, 500); // Wait for transition to complete
      return () => clearTimeout(dismissTimer);
    }, 2500);

    return () => clearTimeout(timer);
  }, [dismissSplash]);

  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      width: '100vw',
      height: '100vh',
      backgroundColor: 'var(--bg-primary)',
      zIndex: 9999,
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      opacity: fadeOut ? 0 : 1,
      transition: 'opacity 0.5s cubic-bezier(0.25, 0.8, 0.25, 1)',
      pointerEvents: fadeOut ? 'none' : 'all'
    }}>
      {/* Glow Background Ornament */}
      <div style={{
        position: 'absolute',
        width: '500px',
        height: '500px',
        background: 'radial-gradient(circle, rgba(197, 168, 128, 0.08) 0%, rgba(0,0,0,0) 70%)',
        zIndex: 0,
        pointerEvents: 'none'
      }} />

      {/* Brand Label */}
      <div style={{
        zIndex: 1,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: '12px'
      }}>
        <h1 
          className="anim-scale-up"
          style={{
            fontFamily: 'var(--font-heading)',
            fontSize: '4.5rem',
            fontWeight: 700,
            color: 'var(--accent-gold)',
            letterSpacing: '0.08em',
            margin: 0,
            textShadow: '0 0 40px rgba(197, 168, 128, 0.2)'
          }}
        >
          basta
        </h1>
        <p
          className="anim-fade-in"
          style={{
            fontFamily: 'var(--font-heading)',
            fontSize: '1rem',
            color: 'var(--text-secondary)',
            letterSpacing: '0.3em',
            textTransform: 'uppercase',
            margin: 0,
            animationDelay: '0.3s'
          }}
        >
          Curated Furniture Spaces
        </p>
      </div>

      {/* Circular Loading Animation */}
      <div 
        className="anim-fade-in"
        style={{
          position: 'absolute',
          bottom: '80px',
          width: '40px',
          height: '40px',
          borderRadius: '50%',
          border: '2px solid rgba(255, 255, 255, 0.05)',
          borderTop: '2px solid var(--accent-gold)',
          animation: 'spin 1s linear infinite, fadeIn 0.5s ease forwards',
          animationDelay: '0.5s'
        }}
      />
      
      {/* Adding local spin keyframes style just in case it is missing in globals */}
      <style>{`
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
};

export default Splash;
