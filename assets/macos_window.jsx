/*! Adapted from Huashu Design. Include licenses/huashu-MIT.txt with redistributed copies.
MIT License

Copyright (c) 2026 alchaincyf (花叔 · 花生)

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
*/
import * as React from "react";
const macosWindowStyles = {
  window: {
    display: 'inline-block',
    background: '#fff',
    borderRadius: 10,
    overflow: 'hidden',
    boxShadow: '0 30px 80px rgba(0,0,0,0.25), 0 0 0 0.5px rgba(0,0,0,0.15)',
  },
  titleBar: {
    height: 38,
    background: 'linear-gradient(to bottom, #e8e8e8, #d8d8d8)',
    display: 'flex',
    alignItems: 'center',
    padding: '0 14px',
    borderBottom: '0.5px solid rgba(0,0,0,0.1)',
    position: 'relative',
    userSelect: 'none',
  },
  trafficLights: {
    display: 'flex',
    gap: 8,
    alignItems: 'center',
  },
  light: {
    width: 12,
    height: 12,
    borderRadius: '50%',
    border: '0.5px solid rgba(0,0,0,0.15)',
  },
  close: { background: '#ff5f57' },
  minimize: { background: '#febc2e' },
  maximize: { background: '#28c840' },
  title: {
    position: 'absolute',
    left: 0,
    right: 0,
    textAlign: 'center',
    fontSize: 13,
    color: '#333',
    fontWeight: 500,
    fontFamily: '-apple-system, "SF Pro Text", sans-serif',
    pointerEvents: 'none',
  },
  content: {
    position: 'relative',
    overflow: 'auto',
  },
  titleBarDark: {
    background: 'linear-gradient(to bottom, #3c3c3c, #2c2c2c)',
    borderBottom: '0.5px solid rgba(255,255,255,0.1)',
  },
  titleDark: {
    color: '#ddd',
  },
};

export function MacosWindow({ title = '', width = 900, height = 600, darkMode = false, children }) {
  return (
    <div style={{ ...macosWindowStyles.window, background: darkMode ? '#1e1e1e' : '#fff' }}>
      <div style={{
        ...macosWindowStyles.titleBar,
        ...(darkMode ? macosWindowStyles.titleBarDark : {}),
      }}>
        <div style={macosWindowStyles.trafficLights}>
          <div style={{ ...macosWindowStyles.light, ...macosWindowStyles.close }} />
          <div style={{ ...macosWindowStyles.light, ...macosWindowStyles.minimize }} />
          <div style={{ ...macosWindowStyles.light, ...macosWindowStyles.maximize }} />
        </div>
        {title && (
          <div style={{
            ...macosWindowStyles.title,
            ...(darkMode ? macosWindowStyles.titleDark : {}),
          }}>
            {title}
          </div>
        )}
      </div>
      <div style={{ ...macosWindowStyles.content, width, height }}>
        {children}
      </div>
    </div>
  );
}
