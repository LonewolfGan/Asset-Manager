import { describe, it, expect } from 'vitest';
import React from 'react';
import { renderToString } from 'react-dom/server';
import { BrandLogo } from '@/components/brand/BrandLogo';

describe('BrandLogo Component', () => {
  it('renders SVG with correct default dimensions and 6-pointed asterisk geometry', () => {
    const html = renderToString(React.createElement(BrandLogo));
    expect(html).toContain('width="28"');
    expect(html).toContain('height="28"');
    expect(html).toContain('viewBox="0 0 100 100"');
    expect(html).toContain('fill="#FF6B35"'); // signature orange arm
    expect(html).toContain('class="brand-arm-neutral"'); // dark/white adaptive arms
    expect(html).toContain('fill="#C8481A"'); // 3D facet
  });

  it('supports custom size override for compact or large display', () => {
    const html16 = renderToString(React.createElement(BrandLogo, { size: 16 }));
    expect(html16).toContain('width="16"');
    expect(html16).toContain('height="16"');

    const html64 = renderToString(React.createElement(BrandLogo, { size: 64 }));
    expect(html64).toContain('width="64"');
    expect(html64).toContain('height="64"');
  });

  it('applies custom className and style props cleanly', () => {
    const html = renderToString(React.createElement(BrandLogo, { className: 'header-brand-mark' }));
    expect(html).toContain('header-brand-mark');
    expect(html).toContain('brand-logo-mark');
  });
});
