import React from 'react';
import { useDataStore } from '../../../state/useDataStore';
import DataTable from './DataTable';
import FileDropzone from '../../data-upload/components/FileDropzone';

const MainContent: React.FC = () => {
  const { getActiveDataset, isLoading, loadSampleDataset } = useDataStore();
  const activeDataset = getActiveDataset();

  // Loading state
  if (isLoading) {
    return (
      <div className="panel-center">
      <div className="loading-container">
          <div className="flex-col gap-4" style={{alignItems: 'center'}}>
            <div className="loading-spinner"></div>
            <h2 className="text-title">Processing your file...</h2>
          <p className="text-description">Please wait while we parse your CSV data.</p>
          </div>
        </div>
      </div>
    );
  }

  // No data state - Modern Professional Home Screen
  if (!activeDataset || !activeDataset.data.length || !activeDataset.headers.length) {
    return (
      <div className="modern-home-container">
        {/* Enhanced Flowing Background */}
        <div className="dynamic-background">
          <div className="floating-shapes">
            <div className="shape shape-1"></div>
            <div className="shape shape-2"></div>
            <div className="shape shape-3"></div>
            <div className="shape shape-4"></div>
          </div>
        </div>
        {/* Main Content */}
        <div className="home-content" style={{ position: 'relative', zIndex: 10, width: '100%', maxWidth: '1000px', margin: '0 auto', padding: '3rem 1.5rem' }}>
          
          {/* Hero Section */}
          <div className="hero-section" style={{ 
            textAlign: 'center', 
            marginBottom: '4rem',
            minHeight: '60vh',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center'
          }}>
            <div className="brand-header" style={{ 
              marginBottom: '1.5rem',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: '0.5rem'
            }}>
              <span className="badge-hover" style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.5rem',
                padding: '0.4rem 0.8rem',
                borderRadius: '999px',
                fontSize: '0.75rem',
                fontWeight: 600,
                letterSpacing: '0.02em',
                color: 'hsl(var(--accent-cyan))',
                background: 'linear-gradient(135deg, hsl(var(--surface-hover)), hsl(var(--primary-accent) / 0.1))',
                border: '1px solid hsl(var(--accent-cyan) / 0.4)',
                boxShadow: '0 6px 18px hsl(var(--accent-cyan) / 0.15)'
              }}>
                ⚡ Smart • Fast • Local
              </span>

              <h1 className="brand-title-advanced" style={{ 
                fontSize: 'clamp(3.2rem, 8vw, 4.75rem)', 
                fontWeight: 1000, 
                margin: 0,
                letterSpacing: '-1.5px',
                fontFamily: '"Inter", "Segoe UI", system-ui, sans-serif',
                textAlign: 'center'
              }}>
                <span className="title-aso">MOON</span><span className="title-rest">IZER</span>
          </h1>
              <div style={{
                width: '72px',
                height: '3px',
                borderRadius: '3px',
                background: 'linear-gradient(90deg, hsl(var(--primary-accent)), hsl(var(--accent-cyan)))',
                opacity: 0.9
              }} />
              <p style={{ 
                fontSize: '0.95rem', 
                fontWeight: 400,
                color: 'hsl(var(--text-secondary))', 
                margin: '0.5rem 0 0 0',
                maxWidth: '520px',
                lineHeight: 1.5,
                textAlign: 'center'
              }}>
                Advanced Data Processing & Analytics Platform
              </p>
            </div>

            {/* Main Upload Area */}
            <div style={{ marginBottom: '2.5rem' }}>
              <div style={{
                background: 'hsl(var(--surface))',
                border: '2px dashed hsl(var(--border-subtle))',
                borderRadius: '1rem',
                padding: '2.5rem 2rem',
                transition: 'all 0.3s ease',
                boxShadow: '0 4px 12px rgba(0, 0, 0, 0.05)'
              }}>
                <FileDropzone />
              </div>
            </div>

            {/* Demo Dataset Section - Compact */}
            <div style={{ 
              display: 'flex', 
              flexDirection: 'column',
              alignItems: 'center',
              gap: '0.75rem',
              marginBottom: '2.5rem',
              padding: '1rem 1.25rem',
              background: 'hsl(var(--surface-hover) / 0.2)',
              border: '1px solid hsl(var(--border-subtle))',
              borderRadius: '0.75rem',
              maxWidth: '320px',
              margin: '0 auto 2.5rem auto'
            }}>
              <div style={{ textAlign: 'center' }}>
                <div style={{ 
                  fontSize: '0.85rem', 
                  fontWeight: 600, 
                  color: 'hsl(var(--text-primary))', 
                  marginBottom: '0.25rem'
                }}>
                  🚀 Want to see it in action?
                </div>
                <div style={{ 
                  fontSize: '0.75rem', 
                  color: 'hsl(var(--text-secondary))',
                  lineHeight: 1.3
                }}>
                  Load sample employee data to test features
                </div>
              </div>
              
              <button className="btn btn-outline badge-hover" onClick={loadSampleDataset} style={{
                display: 'inline-flex', 
                alignItems: 'center', 
                gap: '0.5rem',
                padding: '0.6rem 1.25rem', 
                borderRadius: '0.5rem',
                fontSize: '0.85rem', 
                fontWeight: 600,
                cursor: 'pointer', 
                transition: 'all 0.2s ease',
                border: '2px solid hsl(var(--primary-accent) / 0.4)',
                background: 'hsl(var(--primary-accent) / 0.08)',
                color: 'hsl(var(--primary-accent))'
              }}>
                <span>Try Sample Dataset</span>
              </button>
            </div>

            {/* Creator Credit - Redesigned */}
            <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
              <a href="https://github.com/asoron" target="_blank" rel="noopener noreferrer" className="creator-badge" style={{ textDecoration: 'none', color: 'inherit' }}>
                <span style={{ fontSize: '0.9rem', color: 'hsl(var(--text-secondary))' }}>Crafted by</span>
                <span className="creator-name">@asoron</span>
              </a>
            </div>
          </div>

          {/* Feature Showcase - Flowing Masonry */}
          <div className="features-showcase" style={{ 
            display: 'flex', flexDirection: 'column', gap: '3rem',
            marginTop: '8rem', marginBottom: '5rem', 
            animation: 'fadeInUp 0.9s ease 0.2s forwards', 
            opacity: 0, transform: 'translateY(30px)'
          }}>
            {[
              { 
                label: 'PERFORMANCE', 
                title: 'Blazing Fast Processing', 
                desc: 'Stream-based CSV parsing handles massive datasets instantly. Experience real-time analysis without lag or loading screens.',
                tags: ['Instant', 'Stream Parse', '100k+ rows/sec']
              },
              { 
                label: 'INTELLIGENCE', 
                title: 'Smart Data Detection', 
                desc: 'Advanced algorithms automatically identify numeric, categorical, and unique column types with precision thresholds.',
                tags: ['Auto-Detect', 'ML-Powered', 'Type Safety']
              },
              { 
                label: 'WORKFLOW', 
                title: 'Composable Transforms', 
                desc: 'Chain multiple data transformations seamlessly. Text cleanup, normalization, and null handling work together perfectly.',
                tags: ['Chainable', 'Flexible', 'No-Code']
              },
              { 
                label: 'SECURITY', 
                title: 'Private by Design', 
                desc: 'Your data never leaves your browser. All processing happens locally with zero server uploads or external dependencies.',
                tags: ['Local Only', 'Zero Upload', 'GDPR Safe']
              },
              { 
                label: 'WORKSPACE', 
                title: 'Multi‑Dataset Hub', 
                desc: 'Load, manage, and switch between multiple CSV files effortlessly. Each dataset maintains its own analysis state.',
                tags: ['Multi-File', 'State Management', 'Seamless']
              },
              { 
                label: 'PRECISION', 
                title: 'Interactive Selection', 
                desc: 'Dual-mode highlighting system with persistent cell selection across pagination. Never lose track of your focus area.',
                tags: ['Dual Mode', 'Persistent', 'Visual Feedback']
              },
              { 
                label: 'UNIQUENESS', 
                title: 'Unique Data Type', 
                desc: 'Specially designed interface for columns with high uniqueness. Offers relevant operations while hiding irrelevant ones.',
                tags: ['Smart UI', 'Context Aware', 'Adaptive']
              },
              { 
                label: 'INSIGHTS', 
                title: 'Rich Analytics', 
                desc: 'Comprehensive analysis overview with detailed statistics, null patterns, type distributions, and uniqueness metrics.',
                tags: ['Deep Stats', 'Visual', 'Comprehensive']
              }
            ].reduce((rows, f, i) => {
              const rowIndex = Math.floor(i / 2);
              if (!rows[rowIndex]) rows[rowIndex] = [];
              rows[rowIndex].push(f);
              return rows;
            }, [] as any[]).map((row, rowIndex) => (
              <div key={rowIndex} style={{
                display: 'flex', 
                flexDirection: rowIndex % 2 === 0 ? 'row' : 'row-reverse',
                gap: '2.5rem',
                alignItems: 'stretch'
              }}>
                {row.map((f: any, i: number) => {
                  const globalIndex = rowIndex * 2 + i;
                  return (
                    <div
                      key={globalIndex}
                      className={`feature-card feature-card-adv card-aurora pulse-on-hover reveal-${(globalIndex%6)+1}`}
                      onMouseMove={(e) => {
                        const target = e.currentTarget as HTMLDivElement;
                        const rect = target.getBoundingClientRect();
                        const mx = ((e.clientX - rect.left) / rect.width) * 100;
                        const my = ((e.clientY - rect.top) / rect.height) * 100;
                        target.style.setProperty('--mx', `${mx}%`);
                        target.style.setProperty('--my', `${my}%`);
                      }}
                      style={{
                        flex: i === 0 ? '0.6' : '0.4',
                        padding: '2.5rem', textAlign: 'left',
                        minHeight: '280px',
                        display: 'flex', flexDirection: 'column', justifyContent: 'space-between',
                        // dynamic accent variables for conic gradient
                        ['--accent1' as any]: globalIndex % 2 === 0 ? 'hsl(var(--primary-accent) / 0.5)' : 'hsl(var(--accent-cyan) / 0.5)',
                        ['--accent2' as any]: globalIndex % 2 === 0 ? 'hsl(var(--accent-cyan) / 0.5)' : 'hsl(var(--accent-green) / 0.5)'
                      }}
                    >
                      <div>
                        <div style={{ 
                          fontSize: '0.7rem', 
                          fontWeight: 700, 
                          letterSpacing: '0.1em',
                          color: 'hsl(var(--primary-accent))',
                          marginBottom: '1rem',
                          padding: '0.25rem 0.75rem',
                          background: 'hsl(var(--primary-accent) / 0.1)',
                          borderRadius: '999px',
                          display: 'inline-block'
                        }}>{f.label}</div>
                        <h3 style={{ fontSize: '1.3rem', fontWeight: 800, margin: '0 0 1rem 0', lineHeight: 1.2 }}>{f.title}</h3>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '1rem' }}>
                          {f.tags.map((tag: string, tagIndex: number) => (
                            <span key={tagIndex} style={{
                              fontSize: '0.7rem',
                              fontWeight: 600,
                              padding: '0.25rem 0.6rem',
                              borderRadius: '999px',
                              background: tagIndex % 3 === 0 ? 'hsl(var(--accent-cyan) / 0.15)' : 
                                         tagIndex % 3 === 1 ? 'hsl(var(--accent-green) / 0.15)' : 
                                         'hsl(var(--primary-accent) / 0.15)',
                              color: tagIndex % 3 === 0 ? 'hsl(var(--accent-cyan))' : 
                                     tagIndex % 3 === 1 ? 'hsl(var(--accent-green))' : 
                                     'hsl(var(--primary-accent))',
                              border: `1px solid ${tagIndex % 3 === 0 ? 'hsl(var(--accent-cyan) / 0.3)' : 
                                                   tagIndex % 3 === 1 ? 'hsl(var(--accent-green) / 0.3)' : 
                                                   'hsl(var(--primary-accent) / 0.3)'}`
                            }}>
                              {tag}
                            </span>
                          ))}
                        </div>
                      </div>
                      <p style={{ color: 'hsl(var(--text-secondary))', margin: 0, lineHeight: 1.7, fontSize: '0.95rem' }}>{f.desc}</p>
                    </div>
                  );
                })}
              </div>
            ))}
          </div>

          {/* Benefits - Flowing Metrics Layout */}
          <div className="benefits-grid" style={{
            display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '2.5rem', marginBottom: '4rem',
            animation: 'fadeInUp 0.9s ease 0.35s forwards', 
            opacity: 0, transform: 'translateY(30px)'
          }}>
            {[
              { label: 'Rows/sec', value: '~100k', sub: 'stream parse' },
              { label: 'Latency', value: '<100ms', sub: 'UI response' },
              { label: 'Footprint', value: '~0MB', sub: 'no upload' },
              { label: 'Memory', value: 'Low', sub: 'optimized refs' },
              { label: 'UX', value: 'Smooth', sub: 'micro‑animations' },
              { label: 'Security', value: 'Local', sub: 'browser‑only' }
            ].map((m, i) => (
              <div key={i} className={`perf-metric perf-metric-adv reveal reveal-${(i%6)+1}`} style={{
                textAlign: 'center', padding: '2.5rem 2rem',
                minWidth: '200px', maxWidth: '240px',
                flex: '0 0 auto'
              }}>
                <div className="metric-value-gradient" style={{ fontSize: '2rem', fontWeight: 900, marginBottom: '0.75rem' }}>{m.value}</div>
                <div style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '0.5rem' }}>{m.label}</div>
                <div style={{ fontSize: '0.85rem', color: 'hsl(var(--text-tertiary))', opacity: 0.8 }}>{m.sub}</div>
              </div>
            ))}
          </div>

          {/* Minimal Footer */}
          <div style={{ 
            textAlign: 'center', 
            padding: '2rem 1rem', 
            marginTop: '3rem',
            borderTop: '1px solid hsl(var(--border-subtle) / 0.5)'
          }}>
            <div style={{ display: 'flex', justifyContent: 'center', gap: '2rem', flexWrap: 'wrap' }}>
              <a href="https://www.linkedin.com/in/asr%C4%B1n-y%C4%B1lmaz-26690a221/" target="_blank" rel="noopener noreferrer" className="footer-link-minimal" style={{ 
                color: 'hsl(var(--text-secondary))', 
                textDecoration: 'none', 
                fontSize: '0.9rem',
                fontWeight: 500,
                transition: 'color 0.2s ease'
              }}>
                LinkedIn
              </a>
              <a href="https://github.com/asoron" target="_blank" rel="noopener noreferrer" className="footer-link-minimal" style={{ 
                color: 'hsl(var(--text-secondary))', 
                textDecoration: 'none', 
                fontSize: '0.9rem',
                fontWeight: 500,
                transition: 'color 0.2s ease'
              }}>
                GitHub
              </a>
              <a href="mailto:asoronylmz@gmail.com" className="footer-link-minimal" style={{ 
                color: 'hsl(var(--text-secondary))', 
                textDecoration: 'none', 
                fontSize: '0.9rem',
                fontWeight: 500,
                transition: 'color 0.2s ease'
              }}>
                asoronylmz@gmail.com
              </a>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // CRITICAL FIX: Data table display with proper overflow handling - EDGE TO EDGE
  return (
    <div style={{ height: '100%', width: '100%' }}>
      {/* CRITICAL: Table container fills entire space - NO PADDING */}
      <div className="table-container" style={{ height: '100%', width: '100%' }}>
        <DataTable data={activeDataset?.data || []} headers={activeDataset?.headers || []} />
      </div>
    </div>
  );
};

export default MainContent;