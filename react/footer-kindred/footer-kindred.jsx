import { useEffect, useRef } from 'react';
import { startKindredField } from './kindred-field.js';
import './footer-kindred.css';

export default function FooterKindred() {
  const ref = useRef(null);
  useEffect(() => startKindredField(ref.current), []);
  return (
    <footer className="kd-footer">
     <canvas ref={ref} className="kd-field" aria-hidden="true"></canvas>
     <div className="kd-inner">
      <div className="kd-top">
       <h2 className="kd-head">Give your <b>customers</b><br />the help they<br />came for</h2>
       <a className="kd-cta" href="#">Book a demo</a>
      </div>
      <nav className="kd-cols" aria-label="Footer">
       <div><h4>Platform</h4><ul><li><a href="#">Live chat</a></li><li><a href="#">Voice &amp; video</a></li><li><a href="#">Task queues</a></li><li><a href="#">Call handling</a></li><li><a href="#">Email inbox</a></li></ul></div>
       <div><h4>Product</h4><ul><li><a href="#">Chat support</a></li><li><a href="#">Callbacks</a></li><li><a href="#">Workflows</a></li><li><a href="#">Routing</a></li><li><a href="#">Messages</a></li></ul></div>
       <div><h4>Help center</h4><ul><li><a href="#">Getting started</a></li><li><a href="#">Guides</a></li><li><a href="#">API docs</a></li><li><a href="#">Status</a></li><li><a href="#">Contact</a></li></ul></div>
       <div><h4>Company</h4><ul><li><a href="#">About</a></li><li><a href="#">Careers</a></li><li><a href="#">Customers</a></li><li><a href="#">Privacy</a></li><li><a href="#">Terms</a></li></ul></div>
      </nav>
      <div className="kd-base">© 2026 Kindred. All rights reserved.</div>
     </div>
    </footer>
  );
}
