import React, { useState } from 'react';
import { useDatabase } from '../context/DatabaseContext';
import { ArrowRight, Sparkles, Image, ShieldCheck } from 'lucide-react';

interface Slide {
  title: string;
  description: string;
  image: string;
  icon: React.ReactNode;
}

export const Onboarding: React.FC = () => {
  const { completeOnboarding } = useDatabase();
  const [currentSlide, setCurrentSlide] = useState(0);

  const slides: Slide[] = [
    {
      title: 'Curated Architectural Furniture',
      description: 'Discover handcrafted furniture tailored for modern living. We combine minimalist materials and ergonomic engineering to bring warmth to your interiors.',
      image: 'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=800&q=80',
      icon: <Sparkles size={24} className="text-gold" />
    },
    {
      title: 'Interactive Room Visualizer',
      description: 'No more guessing dimensions. Upload a photo of your own room and place, scale, or rotate furniture pieces on the screen to view them in real-time.',
      image: 'https://images.unsplash.com/photo-1618219908412-a29a1bb7b86e?auto=format&fit=crop&w=800&q=80',
      icon: <Image size={24} className="text-gold" />
    },
    {
      title: 'Role-Based Authentication',
      description: 'Unlock custom catalogs and order management as a customer, or log in as an admin to control listings and view operation logs securely.',
      image: 'https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=800&q=80',
      icon: <ShieldCheck size={24} className="text-gold" />
    }
  ];

  const handleNext = () => {
    if (currentSlide < slides.length - 1) {
      setCurrentSlide(prev => prev + 1);
    } else {
      completeOnboarding();
    }
  };

  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      width: '100vw',
      height: '100vh',
      backgroundColor: 'var(--bg-primary)',
      zIndex: 9998,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '24px'
    }}>
      {/* Background Ambience */}
      <div style={{
        position: 'absolute',
        width: '400px',
        height: '400px',
        background: 'radial-gradient(circle, rgba(197, 168, 128, 0.05) 0%, rgba(0,0,0,0) 70%)',
        top: '10%',
        left: '10%',
        zIndex: 0,
        pointerEvents: 'none'
      }} />

      <div 
        className="glass-panel anim-scale-up"
        style={{
          width: '100%',
          maxWidth: '1000px',
          height: '600px',
          display: 'grid',
          gridTemplateColumns: '1.2fr 1fr',
          overflow: 'hidden',
          zIndex: 1
        }}
      >
        {/* Left Side: Images */}
        <div style={{
          position: 'relative',
          width: '100%',
          height: '100%',
          overflow: 'hidden',
          background: '#000'
        }}>
          {slides.map((slide, index) => (
            <div 
              key={index}
              style={{
                position: 'absolute',
                top: 0,
                left: 0,
                width: '100%',
                height: '100%',
                opacity: index === currentSlide ? 1 : 0,
                transform: `scale(${index === currentSlide ? 1 : 1.1})`,
                transition: 'opacity 0.6s ease, transform 0.6s ease',
                backgroundImage: `linear-gradient(to right, rgba(0,0,0,0.1), rgba(22, 21, 21, 0.95)), url(${slide.image})`,
                backgroundSize: 'cover',
                backgroundPosition: 'center'
              }}
            />
          ))}
          <div style={{
            position: 'absolute',
            bottom: '24px',
            left: '24px',
            display: 'flex',
            gap: '8px',
            zIndex: 10
          }}>
            {slides.map((_, index) => (
              <div 
                key={index}
                onClick={() => setCurrentSlide(index)}
                style={{
                  width: index === currentSlide ? '24px' : '8px',
                  height: '8px',
                  borderRadius: '4px',
                  backgroundColor: index === currentSlide ? 'var(--accent-gold)' : 'rgba(255, 255, 255, 0.25)',
                  cursor: 'pointer',
                  transition: 'all 0.3s ease'
                }}
              />
            ))}
          </div>
        </div>

        {/* Right Side: Text & Actions */}
        <div style={{
          padding: '48px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          backgroundColor: 'var(--bg-secondary)',
          position: 'relative'
        }}>
          {/* Skip Button */}
          <button 
            onClick={completeOnboarding}
            style={{
              position: 'absolute',
              top: '24px',
              right: '24px',
              color: 'var(--text-muted)',
              fontSize: '0.85rem',
              fontWeight: 500,
              textTransform: 'uppercase',
              letterSpacing: '0.05em',
              cursor: 'pointer'
            }}
          >
            Skip
          </button>

          {/* Slide Text Content */}
          <div style={{ marginTop: '40px' }}>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: '48px',
              height: '48px',
              borderRadius: 'var(--radius-sm)',
              background: 'var(--accent-gold-light)',
              color: 'var(--accent-gold)',
              marginBottom: '24px'
            }}>
              {slides[currentSlide].icon}
            </div>

            {/* Sub-header */}
            <span style={{
              fontSize: '0.75rem',
              textTransform: 'uppercase',
              color: 'var(--accent-gold)',
              fontWeight: 600,
              letterSpacing: '0.15em'
            }}>
              Step {currentSlide + 1} of {slides.length}
            </span>

            {/* Header */}
            <h2 style={{
              fontSize: '2rem',
              margin: '8px 0 16px 0',
              lineHeight: '1.2',
              color: 'var(--text-primary)'
            }}>
              {slides[currentSlide].title}
            </h2>

            {/* Description */}
            <p style={{
              color: 'var(--text-secondary)',
              fontSize: '0.95rem',
              lineHeight: '1.7',
              margin: 0
            }}>
              {slides[currentSlide].description}
            </p>
          </div>

          {/* Actions */}
          <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            width: '100%',
            marginTop: '24px'
          }}>
            <button 
              onClick={() => setCurrentSlide(prev => Math.max(0, prev - 1))}
              disabled={currentSlide === 0}
              className="btn btn-secondary"
              style={{
                padding: '10px 20px',
                fontSize: '0.8rem',
                opacity: currentSlide === 0 ? 0.3 : 1,
                cursor: currentSlide === 0 ? 'not-allowed' : 'pointer'
              }}
            >
              Back
            </button>

            <button 
              onClick={handleNext}
              className="btn btn-primary"
              style={{
                padding: '10px 24px',
                fontSize: '0.8rem'
              }}
            >
              {currentSlide === slides.length - 1 ? 'Get Started' : 'Next'}
              {currentSlide < slides.length - 1 && <ArrowRight size={16} />}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Onboarding;
