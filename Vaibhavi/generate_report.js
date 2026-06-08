const puppeteer = require('puppeteer');
const path = require('path');
const fs = require('fs');

const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0"/>
<title>WanderTales – Project Report</title>
<style>
  @import url('https://fonts.googleapis.com/css2?family=Times+New+Roman&display=swap');

  * { margin: 0; padding: 0; box-sizing: border-box; }

  body {
    font-family: "Times New Roman", Times, serif;
    font-size: 12pt;
    line-height: 1.8;
    color: #1a1a2e;
    background: #fff;
  }

  /* ── PAGE STRUCTURE ── */
  .page {
    width: 210mm;
    min-height: 297mm;
    margin: 0 auto;
    padding: 25mm 25mm 20mm 30mm;
    page-break-after: always;
    position: relative;
  }
  .page:last-child { page-break-after: auto; }

  /* ── HEADER / FOOTER ── */
  .page-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    border-bottom: 1.5px solid #1a3a6b;
    padding-bottom: 6px;
    margin-bottom: 28px;
    font-size: 9pt;
    color: #1a3a6b;
    font-family: Arial, sans-serif;
  }
  .page-header .uni { font-weight: bold; letter-spacing: 0.5px; }
  .page-header .course { font-style: italic; }

  .page-footer {
    position: absolute;
    bottom: 12mm;
    left: 30mm;
    right: 25mm;
    display: flex;
    justify-content: space-between;
    align-items: center;
    border-top: 1px solid #ccc;
    padding-top: 5px;
    font-size: 9pt;
    color: #555;
    font-family: Arial, sans-serif;
  }

  /* ── COVER PAGE ── */
  .cover {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    min-height: 257mm;
    text-align: center;
    padding: 0;
  }
  .cover .logo-bar {
    width: 100%;
    background: linear-gradient(135deg, #1a3a6b 0%, #2563eb 100%);
    height: 12mm;
    border-radius: 2px;
    margin-bottom: 40px;
  }
  .cover .uni-name {
    font-family: Arial, sans-serif;
    font-size: 13pt;
    font-weight: bold;
    color: #1a3a6b;
    letter-spacing: 1px;
    text-transform: uppercase;
    margin-bottom: 4px;
  }
  .cover .dept {
    font-family: Arial, sans-serif;
    font-size: 10pt;
    color: #555;
    margin-bottom: 50px;
    letter-spacing: 0.5px;
  }
  .cover .divider {
    width: 80px;
    height: 3px;
    background: linear-gradient(90deg, #1a3a6b, #2563eb);
    margin: 0 auto 40px;
    border-radius: 2px;
  }
  .cover .project-title {
    font-size: 26pt;
    font-weight: bold;
    color: #1a1a2e;
    margin-bottom: 8px;
    line-height: 1.2;
  }
  .cover .project-subtitle {
    font-size: 14pt;
    color: #2563eb;
    font-style: italic;
    margin-bottom: 50px;
  }
  .cover .report-type {
    display: inline-block;
    background: #1a3a6b;
    color: #fff;
    font-family: Arial, sans-serif;
    font-size: 10pt;
    letter-spacing: 2px;
    text-transform: uppercase;
    padding: 8px 24px;
    border-radius: 3px;
    margin-bottom: 60px;
  }
  .cover table {
    font-family: Arial, sans-serif;
    font-size: 10.5pt;
    border-collapse: collapse;
    width: 420px;
    text-align: left;
  }
  .cover table td {
    padding: 6px 12px;
    border: 1px solid #dde3f0;
  }
  .cover table td:first-child {
    background: #f0f4ff;
    font-weight: bold;
    color: #1a3a6b;
    width: 140px;
  }
  .cover .bottom-bar {
    width: 100%;
    background: linear-gradient(135deg, #1a3a6b 0%, #2563eb 100%);
    height: 8mm;
    border-radius: 2px;
    margin-top: 60px;
  }

  /* ── TABLE OF CONTENTS ── */
  .toc-title {
    font-family: Arial, sans-serif;
    font-size: 18pt;
    font-weight: bold;
    color: #1a3a6b;
    border-bottom: 2.5px solid #2563eb;
    padding-bottom: 8px;
    margin-bottom: 28px;
    text-transform: uppercase;
    letter-spacing: 1px;
  }
  .toc-entry {
    display: flex;
    align-items: baseline;
    font-family: Arial, sans-serif;
    font-size: 10.5pt;
    margin-bottom: 12px;
    color: #1a1a2e;
  }
  .toc-entry.main { font-weight: bold; font-size: 11pt; margin-top: 6px; }
  .toc-entry.sub { padding-left: 22px; font-weight: normal; font-size: 10pt; color: #333; }
  .toc-dots {
    flex: 1;
    border-bottom: 1px dotted #999;
    margin: 0 6px;
    height: 1em;
  }
  .toc-page { color: #2563eb; font-weight: bold; min-width: 24px; text-align: right; }

  /* ── SECTION HEADINGS ── */
  h1.section-title {
    font-family: Arial, sans-serif;
    font-size: 16pt;
    font-weight: bold;
    color: #1a3a6b;
    border-bottom: 2.5px solid #2563eb;
    padding-bottom: 8px;
    margin-bottom: 20px;
    text-transform: uppercase;
    letter-spacing: 0.5px;
  }
  h2.sub-title {
    font-family: Arial, sans-serif;
    font-size: 12pt;
    font-weight: bold;
    color: #2563eb;
    margin-top: 22px;
    margin-bottom: 10px;
    border-left: 4px solid #2563eb;
    padding-left: 10px;
  }

  /* ── BODY TEXT ── */
  p { margin-bottom: 12px; text-align: justify; }
  ul, ol { padding-left: 22px; margin-bottom: 12px; }
  li { margin-bottom: 6px; text-align: justify; }
  li strong, p strong { color: #1a3a6b; }

  /* ── TABLES ── */
  .data-table {
    width: 100%;
    border-collapse: collapse;
    margin: 18px 0;
    font-family: Arial, sans-serif;
    font-size: 9.5pt;
  }
  .data-table thead tr {
    background: linear-gradient(90deg, #1a3a6b, #2563eb);
    color: #fff;
  }
  .data-table thead th {
    padding: 9px 12px;
    text-align: left;
    font-weight: bold;
    letter-spacing: 0.3px;
  }
  .data-table tbody tr:nth-child(even) { background: #f5f8ff; }
  .data-table tbody tr:hover { background: #e8eeff; }
  .data-table tbody td {
    padding: 8px 12px;
    border-bottom: 1px solid #dde3f0;
    vertical-align: top;
  }
  .data-table tbody td:first-child { font-weight: bold; color: #1a3a6b; }
  .badge {
    display: inline-block;
    padding: 2px 8px;
    border-radius: 10px;
    font-size: 8.5pt;
    font-weight: bold;
  }
  .badge-green { background: #d1fae5; color: #065f46; }
  .badge-red   { background: #fee2e2; color: #991b1b; }

  /* ── CODE BLOCKS ── */
  .code-block {
    background: #1e1e2e;
    color: #cdd6f4;
    border-radius: 6px;
    padding: 14px 18px;
    font-family: "Courier New", Courier, monospace;
    font-size: 8.5pt;
    line-height: 1.6;
    margin: 14px 0;
    overflow-x: auto;
    border-left: 4px solid #2563eb;
  }
  .code-block .comment { color: #6c7086; }
  .code-block .keyword { color: #89b4fa; }
  .code-block .string  { color: #a6e3a1; }
  .code-block .number  { color: #fab387; }
  .code-block .method  { color: #f38ba8; }
  .code-block .bracket { color: #cba6f7; }

  .code-label {
    font-family: Arial, sans-serif;
    font-size: 8.5pt;
    background: #2563eb;
    color: #fff;
    display: inline-block;
    padding: 2px 10px;
    border-radius: 4px 4px 0 0;
    margin-bottom: -2px;
    font-weight: bold;
    letter-spacing: 0.5px;
  }

  /* ── CALLOUT BOXES ── */
  .callout {
    border-left: 5px solid;
    padding: 12px 16px;
    margin: 16px 0;
    border-radius: 0 6px 6px 0;
    font-family: Arial, sans-serif;
    font-size: 10pt;
  }
  .callout.info    { border-color: #2563eb; background: #eff6ff; color: #1e40af; }
  .callout.success { border-color: #16a34a; background: #f0fdf4; color: #14532d; }
  .callout.warn    { border-color: #d97706; background: #fffbeb; color: #92400e; }
  .callout strong  { display: block; margin-bottom: 4px; font-size: 10.5pt; }

  /* ── ARCH DIAGRAM ── */
  .arch-diagram {
    display: flex;
    gap: 0;
    align-items: stretch;
    margin: 20px 0;
    border: 1.5px solid #dde3f0;
    border-radius: 8px;
    overflow: hidden;
  }
  .arch-layer {
    flex: 1;
    padding: 18px 14px;
    text-align: center;
    font-family: Arial, sans-serif;
  }
  .arch-layer:nth-child(1) { background: #eff6ff; border-right: 1px solid #dde3f0; }
  .arch-layer:nth-child(2) { background: #f0f9ff; border-right: 1px solid #dde3f0; }
  .arch-layer:nth-child(3) { background: #f0fdf4; }
  .arch-layer .layer-icon { font-size: 22pt; margin-bottom: 8px; }
  .arch-layer .layer-name { font-size: 10pt; font-weight: bold; color: #1a3a6b; margin-bottom: 6px; text-transform: uppercase; letter-spacing: 0.5px; }
  .arch-layer .layer-tech { font-size: 8.5pt; color: #444; line-height: 1.5; }

  /* ── SCHEMA BOXES ── */
  .schema-box {
    background: #f8faff;
    border: 1px solid #c7d7f5;
    border-radius: 6px;
    padding: 14px 18px;
    margin: 12px 0;
    font-family: "Courier New", monospace;
    font-size: 9pt;
    line-height: 1.7;
  }
  .schema-box .schema-title {
    font-family: Arial, sans-serif;
    font-size: 10.5pt;
    font-weight: bold;
    color: #1a3a6b;
    margin-bottom: 8px;
    padding-bottom: 6px;
    border-bottom: 1px solid #c7d7f5;
  }
  .schema-field { color: #2563eb; }
  .schema-type  { color: #7c3aed; }
  .schema-note  { color: #6b7280; font-style: italic; }

  /* ── REFERENCES ── */
  .ref-list { font-size: 10pt; }
  .ref-list li { margin-bottom: 8px; }
</style>
</head>
<body>

<!-- ============================================================ -->
<!-- PAGE 1: COVER PAGE -->
<!-- ============================================================ -->
<div class="page">
  <div class="cover">
    <div class="logo-bar"></div>
    <div class="uni-name">Department of Computer Science &amp; Engineering</div>
    <div class="dept">Bachelor of Technology (B.Tech) | Academic Year 2025–2026</div>
    <div class="divider"></div>
    <div class="project-title">WanderTales</div>
    <div class="project-subtitle">A Full-Stack Travel Blog Platform</div>
    <div class="report-type">Project Report</div>
    <table>
      <tr><td>Submitted By</td><td>Ashutosh</td></tr>
      <tr><td>Roll Number</td><td>CS2026XXX</td></tr>
      <tr><td>Guide / Mentor</td><td>Prof. [Mentor Name]</td></tr>
      <tr><td>Submission Date</td><td>June 2026</td></tr>
      <tr><td>Course</td><td>Web Application Development</td></tr>
    </table>
    <div class="bottom-bar"></div>
  </div>
</div>

<!-- ============================================================ -->
<!-- PAGE 2: TABLE OF CONTENTS -->
<!-- ============================================================ -->
<div class="page">
  <div class="page-header">
    <span class="uni">WanderTales — Project Report</span>
    <span class="course">Department of Computer Science &amp; Engineering | 2025–26</span>
  </div>

  <div class="toc-title">Table of Contents</div>

  <div class="toc-entry main"><span>1. Introduction</span><span class="toc-dots"></span><span class="toc-page">3</span></div>
  <div class="toc-entry main"><span>2. Project Objectives &amp; Scope</span><span class="toc-dots"></span><span class="toc-page">3</span></div>
  <div class="toc-entry sub"><span>2.1 Objectives</span><span class="toc-dots"></span><span class="toc-page">3</span></div>
  <div class="toc-entry sub"><span>2.2 Scope</span><span class="toc-dots"></span><span class="toc-page">3</span></div>
  <div class="toc-entry main"><span>3. System Architecture</span><span class="toc-dots"></span><span class="toc-page">4</span></div>
  <div class="toc-entry sub"><span>3.1 Presentation Layer</span><span class="toc-dots"></span><span class="toc-page">4</span></div>
  <div class="toc-entry sub"><span>3.2 Application Layer</span><span class="toc-dots"></span><span class="toc-page">4</span></div>
  <div class="toc-entry sub"><span>3.3 Data Layer</span><span class="toc-dots"></span><span class="toc-page">4</span></div>
  <div class="toc-entry main"><span>4. Technology Stack</span><span class="toc-dots"></span><span class="toc-page">5</span></div>
  <div class="toc-entry sub"><span>4.1 Frontend Technologies</span><span class="toc-dots"></span><span class="toc-page">5</span></div>
  <div class="toc-entry sub"><span>4.2 Backend Technologies</span><span class="toc-dots"></span><span class="toc-page">5</span></div>
  <div class="toc-entry main"><span>5. Frontend Implementation</span><span class="toc-dots"></span><span class="toc-page">6</span></div>
  <div class="toc-entry sub"><span>5.1 Project Structure</span><span class="toc-dots"></span><span class="toc-page">6</span></div>
  <div class="toc-entry sub"><span>5.2 State Management</span><span class="toc-dots"></span><span class="toc-page">6</span></div>
  <div class="toc-entry sub"><span>5.3 Routing &amp; Navigation</span><span class="toc-dots"></span><span class="toc-page">6</span></div>
  <div class="toc-entry main"><span>6. Backend Implementation</span><span class="toc-dots"></span><span class="toc-page">7</span></div>
  <div class="toc-entry main"><span>7. Database Design</span><span class="toc-dots"></span><span class="toc-page">7</span></div>
  <div class="toc-entry main"><span>8. API Reference</span><span class="toc-dots"></span><span class="toc-page">8</span></div>
  <div class="toc-entry main"><span>9. Security &amp; Performance</span><span class="toc-dots"></span><span class="toc-page">9</span></div>
  <div class="toc-entry main"><span>10. Setup &amp; Deployment</span><span class="toc-dots"></span><span class="toc-page">9</span></div>
  <div class="toc-entry main"><span>11. Application Logs &amp; Output</span><span class="toc-dots"></span><span class="toc-page">10</span></div>
  <div class="toc-entry main"><span>12. Conclusion &amp; Future Enhancements</span><span class="toc-dots"></span><span class="toc-page">10</span></div>

  <div class="page-footer">
    <span>WanderTales — Full-Stack Travel Blog Platform</span>
    <span>Page 2</span>
  </div>
</div>

<!-- ============================================================ -->
<!-- PAGE 3: INTRODUCTION + OBJECTIVES -->
<!-- ============================================================ -->
<div class="page">
  <div class="page-header">
    <span class="uni">WanderTales — Project Report</span>
    <span class="course">Department of Computer Science &amp; Engineering | 2025–26</span>
  </div>

  <h1 class="section-title">1. Introduction</h1>
  <p>WanderTales is a modern, responsive, and robust full-stack web application designed for travel enthusiasts to share their experiences, explore new destinations, and engage with a community of like-minded individuals. In an era where travel content is highly sought after, WanderTales provides a seamless platform for reading, writing, and interacting with travel blogs.</p>
  <p>The application features a clean, intuitive, and visually appealing interface built using <strong>React 18</strong> and <strong>Tailwind CSS v4</strong>, backed by a powerful <strong>Node.js + Express</strong> server, and utilizing <strong>MongoDB</strong> for flexible, scalable data storage. This platform handles multimedia-rich content through an advanced WYSIWYG editor, and provides readers with powerful search and filtering capabilities.</p>
  <p>This document is a comprehensive project report submitted for university evaluation, detailing the system architecture, design decisions, database schemas, API design, and implementation specifics of the WanderTales platform.</p>

  <div class="callout info">
    <strong>📌 Project Highlight</strong>
    WanderTales is a MERN-stack application (MongoDB, Express, React, Node.js) featuring JWT authentication, rich text editing, image uploads, real-time likes &amp; comments, dark mode, and full pagination — deployed as a two-tier client-server system.
  </div>

  <h1 class="section-title" style="margin-top:24px;">2. Project Objectives &amp; Scope</h1>

  <h2 class="sub-title">2.1 Objectives</h2>
  <p>The primary objectives of developing WanderTales include:</p>
  <ul>
    <li><strong>User Engagement:</strong> Build a platform that encourages users to read, write, and interact with travel stories effectively.</li>
    <li><strong>Content Management:</strong> Provide a robust WYSIWYG editor for authors to format blogs and embed media without technical knowledge.</li>
    <li><strong>Community Building:</strong> Implement comments, likes, and user profiles that foster a sense of community.</li>
    <li><strong>Performance &amp; Scalability:</strong> Ensure fast, responsive experiences across all devices and growing data volumes.</li>
    <li><strong>Security:</strong> Protect user data through secure authentication, authorization, and data validation adhering to modern standards.</li>
  </ul>

  <h2 class="sub-title">2.2 Scope</h2>
  <ul>
    <li><strong>Authentication System:</strong> JWT-based registration and login with persistent sessions and protected routes.</li>
    <li><strong>Blog Management:</strong> Full CRUD capabilities with image uploads and rich text formatting.</li>
    <li><strong>Destination Management:</strong> Country and continent tagging for geographical browsing.</li>
    <li><strong>Interaction System:</strong> Real-time liking and commenting on blogs.</li>
    <li><strong>Search &amp; Filtering:</strong> Text search and category/destination-based filters.</li>
    <li><strong>User Profiles:</strong> Personalized dashboards for content management and profile updates.</li>
  </ul>

  <div class="page-footer">
    <span>WanderTales — Full-Stack Travel Blog Platform</span>
    <span>Page 3</span>
  </div>
</div>

<!-- ============================================================ -->
<!-- PAGE 4: SYSTEM ARCHITECTURE -->
<!-- ============================================================ -->
<div class="page">
  <div class="page-header">
    <span class="uni">WanderTales — Project Report</span>
    <span class="course">Department of Computer Science &amp; Engineering | 2025–26</span>
  </div>

  <h1 class="section-title">3. System Architecture</h1>
  <p>WanderTales follows a classic <strong>three-tier architecture</strong>, dividing the application into presentation, application, and data layers. This separation of concerns ensures the application is modular, maintainable, and highly scalable.</p>

  <div class="arch-diagram">
    <div class="arch-layer">
      <div class="layer-icon">🖥️</div>
      <div class="layer-name">Presentation Layer</div>
      <div class="layer-tech">React 18 + Vite<br/>Tailwind CSS v4<br/>Framer Motion<br/>React Router v6<br/>Axios (HTTP)</div>
    </div>
    <div class="arch-layer">
      <div class="layer-icon">⚙️</div>
      <div class="layer-name">Application Layer</div>
      <div class="layer-tech">Node.js + Express<br/>JWT Authentication<br/>Multer (Uploads)<br/>Helmet (Security)<br/>MVC Architecture</div>
    </div>
    <div class="arch-layer">
      <div class="layer-icon">🗄️</div>
      <div class="layer-name">Data Layer</div>
      <div class="layer-tech">MongoDB Atlas<br/>Mongoose ODM<br/>Schema Validation<br/>Indexed Queries<br/>Document Store</div>
    </div>
  </div>

  <h2 class="sub-title">3.1 Presentation Layer (Client)</h2>
  <p>Built as a Single Page Application (SPA) using React 18, the presentation layer handles all user interactions, displays data dynamically, and manages complex UI state. It communicates asynchronously with the backend via RESTful APIs using Axios. The use of React allows efficient component-level re-rendering via its Virtual DOM, ensuring smooth user experience without full page reloads.</p>

  <h2 class="sub-title">3.2 Application Layer (Server)</h2>
  <p>Powered by Node.js and Express.js, the application layer acts as the intermediary between client and database. Its core responsibilities include:</p>
  <ul>
    <li>Processing business logic and handling application workflows.</li>
    <li>Managing user authentication and verifying authorization for sensitive actions.</li>
    <li>Validating and sanitizing incoming requests before database interaction.</li>
    <li>Serving uploaded media files from the <code>uploads/</code> directory.</li>
  </ul>

  <h2 class="sub-title">3.3 Data Layer (Database)</h2>
  <p>MongoDB, a leading NoSQL database, stores all application data using its document-oriented BSON structure — exceptionally well-suited for diverse content typical of blogging platforms. <strong>Mongoose</strong> acts as the ODM, enforcing schemas, validating data, and simplifying complex queries like population (joins across collections).</p>

  <div class="callout success">
    <strong>✅ Architecture Benefit</strong>
    Strict layer separation means the frontend can be redeployed independently of the backend (e.g., on Vercel), and the database can be migrated from local MongoDB to MongoDB Atlas without any frontend changes.
  </div>

  <div class="page-footer">
    <span>WanderTales — Full-Stack Travel Blog Platform</span>
    <span>Page 4</span>
  </div>
</div>

<!-- ============================================================ -->
<!-- PAGE 5: TECHNOLOGY STACK -->
<!-- ============================================================ -->
<div class="page">
  <div class="page-header">
    <span class="uni">WanderTales — Project Report</span>
    <span class="course">Department of Computer Science &amp; Engineering | 2025–26</span>
  </div>

  <h1 class="section-title">4. Technology Stack</h1>

  <h2 class="sub-title">4.1 Frontend Technologies</h2>
  <table class="data-table">
    <thead><tr><th>Technology</th><th>Version</th><th>Purpose</th></tr></thead>
    <tbody>
      <tr><td>React</td><td>18.x</td><td>Component-based UI library with Virtual DOM</td></tr>
      <tr><td>Vite</td><td>5.x</td><td>Next-gen build tool; fast HMR in development</td></tr>
      <tr><td>Tailwind CSS</td><td>v4</td><td>Utility-first CSS framework for rapid styling</td></tr>
      <tr><td>React Router DOM</td><td>v6</td><td>Client-side routing and navigation</td></tr>
      <tr><td>Axios</td><td>1.x</td><td>Promise-based HTTP client with interceptors</td></tr>
      <tr><td>Framer Motion</td><td>11.x</td><td>Animation and gesture library for React</td></tr>
      <tr><td>TipTap</td><td>2.x</td><td>Headless WYSIWYG rich text editor</td></tr>
      <tr><td>React Hot Toast</td><td>2.x</td><td>Lightweight toast notification system</td></tr>
      <tr><td>React Helmet Async</td><td>2.x</td><td>SEO-focused dynamic head tag management</td></tr>
    </tbody>
  </table>

  <h2 class="sub-title">4.2 Backend Technologies</h2>
  <table class="data-table">
    <thead><tr><th>Technology</th><th>Version</th><th>Purpose</th></tr></thead>
    <tbody>
      <tr><td>Node.js</td><td>18+</td><td>Event-driven JavaScript runtime (server-side)</td></tr>
      <tr><td>Express.js</td><td>4.x</td><td>Web framework for routing and middleware</td></tr>
      <tr><td>MongoDB</td><td>7.x</td><td>NoSQL document database for flexible storage</td></tr>
      <tr><td>Mongoose</td><td>8.x</td><td>ODM for schema definition and validation</td></tr>
      <tr><td>JSON Web Token</td><td>9.x</td><td>Stateless authentication (RFC 7519)</td></tr>
      <tr><td>Bcrypt.js</td><td>2.x</td><td>Password hashing with configurable salt rounds</td></tr>
      <tr><td>Multer</td><td>1.x</td><td>Multipart form-data / file upload handling</td></tr>
      <tr><td>Helmet</td><td>7.x</td><td>Security HTTP headers (XSS, Clickjacking, etc.)</td></tr>
      <tr><td>express-rate-limit</td><td>7.x</td><td>Brute-force and DDoS protection via throttling</td></tr>
    </tbody>
  </table>

  <div class="page-footer">
    <span>WanderTales — Full-Stack Travel Blog Platform</span>
    <span>Page 5</span>
  </div>
</div>

<!-- ============================================================ -->
<!-- PAGE 6: FRONTEND + BACKEND IMPLEMENTATION -->
<!-- ============================================================ -->
<div class="page">
  <div class="page-header">
    <span class="uni">WanderTales — Project Report</span>
    <span class="course">Department of Computer Science &amp; Engineering | 2025–26</span>
  </div>

  <h1 class="section-title">5. Frontend Implementation</h1>

  <h2 class="sub-title">5.1 Project Structure</h2>
  <p>The frontend codebase is meticulously organized for modularity and reusability:</p>
  <ul>
    <li><strong>/src/components:</strong> Reusable UI components — <code>common/</code> (Navbar, Footer, Skeletons), <code>blog/</code> (BlogCard), <code>auth/</code> (ProtectedRoute).</li>
    <li><strong>/src/pages:</strong> Top-level views tied to routes — LandingPage, BlogListPage, SingleBlogPage, DashboardPage, etc.</li>
    <li><strong>/src/context:</strong> React Context providers for <code>AuthContext</code> and <code>ThemeContext</code> (global state without prop-drilling).</li>
    <li><strong>/src/api:</strong> Axios configuration and centralized API call functions.</li>
    <li><strong>/src/utils:</strong> Pure helper functions (date formatting, read time calculation, etc.).</li>
  </ul>

  <h2 class="sub-title">5.2 State Management</h2>
  <ul>
    <li><strong>Local State:</strong> <code>useState</code> / <code>useReducer</code> for form inputs, modal flags, loading states.</li>
    <li><strong>Auth Context:</strong> Stores JWT and user profile globally; provides <code>login()</code> / <code>logout()</code> actions.</li>
    <li><strong>Theme Context:</strong> Reads OS dark-mode preference, allows manual override, persists to <code>localStorage</code>.</li>
  </ul>

  <h2 class="sub-title">5.3 Routing &amp; Navigation</h2>
  <p>React Router DOM v6 manages all client-side routing. A custom <strong>ProtectedRoute</strong> component wraps authenticated routes, redirecting unauthenticated users to the login page while preserving the intended URL for post-login navigation.</p>

  <h1 class="section-title" style="margin-top:24px;">6. Backend Implementation</h1>

  <h2 class="sub-title">6.1 MVC Architectural Pattern</h2>
  <ul>
    <li><strong>Models (/models):</strong> Mongoose schemas defining data structure, validation rules, and instance methods.</li>
    <li><strong>Routes (/routes):</strong> Express routers mapping HTTP methods and endpoints to controllers, with middleware applied per-route.</li>
    <li><strong>Controllers (/controllers):</strong> Business logic — fetching/modifying data, enforcing ownership rules, building HTTP responses.</li>
  </ul>

  <h2 class="sub-title">6.2 Middleware Ecosystem</h2>
  <ul>
    <li><strong>authMiddleware.js:</strong> Extracts and verifies JWT from <code>Authorization</code> header; attaches <code>req.user</code> for downstream controllers.</li>
    <li><strong>errorHandler.js:</strong> Global error catcher; standardizes error responses with proper HTTP status codes (400 / 401 / 403 / 404 / 500).</li>
    <li><strong>multerConfig.js:</strong> Configures Multer for type-validated, size-limited image uploads.</li>
  </ul>

  <div class="page-footer">
    <span>WanderTales — Full-Stack Travel Blog Platform</span>
    <span>Page 6</span>
  </div>
</div>

<!-- ============================================================ -->
<!-- PAGE 7: DATABASE DESIGN -->
<!-- ============================================================ -->
<div class="page">
  <div class="page-header">
    <span class="uni">WanderTales — Project Report</span>
    <span class="course">Department of Computer Science &amp; Engineering | 2025–26</span>
  </div>

  <h1 class="section-title">7. Database Design</h1>
  <p>The MongoDB database is structured around four core collections, interlinked through document references (<code>ObjectId</code>) to form a cohesive relational-like data model while retaining NoSQL flexibility.</p>

  <div class="schema-box">
    <div class="schema-title">📋 User Schema</div>
    <span class="schema-field">name</span>: <span class="schema-type">String</span> <span class="schema-note">// required, trimmed</span><br/>
    <span class="schema-field">email</span>: <span class="schema-type">String</span> <span class="schema-note">// required, unique, regex validated</span><br/>
    <span class="schema-field">password</span>: <span class="schema-type">String</span> <span class="schema-note">// bcrypt hash, never plain-text</span><br/>
    <span class="schema-field">avatar</span>: <span class="schema-type">String</span> <span class="schema-note">// URL to uploaded image</span><br/>
    <span class="schema-field">bio</span>: <span class="schema-type">String</span> <span class="schema-note">// max length enforced</span><br/>
    <span class="schema-field">role</span>: <span class="schema-type">Enum</span> <span class="schema-note">// 'user' | 'admin', default: 'user'</span><br/>
    <span class="schema-field">isActive</span>: <span class="schema-type">Boolean</span> <span class="schema-note">// default: true</span><br/>
    <span class="schema-field">createdAt / updatedAt</span>: <span class="schema-type">Timestamp</span> <span class="schema-note">// auto-managed</span>
  </div>

  <div class="schema-box">
    <div class="schema-title">📝 Blog Schema</div>
    <span class="schema-field">title</span>: <span class="schema-type">String</span> <span class="schema-note">// required, max length</span><br/>
    <span class="schema-field">slug</span>: <span class="schema-type">String</span> <span class="schema-note">// unique, auto-generated from title</span><br/>
    <span class="schema-field">content</span>: <span class="schema-type">String</span> <span class="schema-note">// HTML from TipTap editor</span><br/>
    <span class="schema-field">coverImage</span>: <span class="schema-type">String</span><br/>
    <span class="schema-field">category</span>: <span class="schema-type">String</span> <span class="schema-note">// e.g., 'Adventure', 'Relaxation'</span><br/>
    <span class="schema-field">destination</span>: <span class="schema-type">ObjectId</span> <span class="schema-note">// ref: 'Destination'</span><br/>
    <span class="schema-field">author</span>: <span class="schema-type">ObjectId</span> <span class="schema-note">// ref: 'User', required</span><br/>
    <span class="schema-field">likes</span>: <span class="schema-type">[ObjectId]</span> <span class="schema-note">// array of user refs</span><br/>
    <span class="schema-field">readTime</span>: <span class="schema-type">Number</span> <span class="schema-note">// calculated pre-save hook</span><br/>
    <span class="schema-field">views</span>: <span class="schema-type">Number</span> <span class="schema-note">// default: 0, incremented on read</span><br/>
    <span class="schema-field">isPublished / isFeatured</span>: <span class="schema-type">Boolean</span>
  </div>

  <div class="schema-box">
    <div class="schema-title">💬 Comment Schema</div>
    <span class="schema-field">blog</span>: <span class="schema-type">ObjectId</span> <span class="schema-note">// ref: 'Blog', required</span><br/>
    <span class="schema-field">user</span>: <span class="schema-type">ObjectId</span> <span class="schema-note">// ref: 'User', required</span><br/>
    <span class="schema-field">content</span>: <span class="schema-type">String</span> <span class="schema-note">// required, max 500 chars</span><br/>
    <span class="schema-field">likes</span>: <span class="schema-type">[ObjectId]</span>
  </div>

  <div class="schema-box">
    <div class="schema-title">🗺️ Destination Schema</div>
    <span class="schema-field">name</span>: <span class="schema-type">String</span> <span class="schema-note">// required, unique</span><br/>
    <span class="schema-field">country / continent</span>: <span class="schema-type">String</span> <span class="schema-note">// required</span><br/>
    <span class="schema-field">description</span>: <span class="schema-type">String</span><br/>
    <span class="schema-field">attractions</span>: <span class="schema-type">[String]</span><br/>
    <span class="schema-field">bestTimeToVisit / climate / currency / language</span>: <span class="schema-type">String</span><br/>
    <span class="schema-field">isFeatured</span>: <span class="schema-type">Boolean</span>
  </div>

  <div class="page-footer">
    <span>WanderTales — Full-Stack Travel Blog Platform</span>
    <span>Page 7</span>
  </div>
</div>

<!-- ============================================================ -->
<!-- PAGE 8: API REFERENCE -->
<!-- ============================================================ -->
<div class="page">
  <div class="page-header">
    <span class="uni">WanderTales — Project Report</span>
    <span class="course">Department of Computer Science &amp; Engineering | 2025–26</span>
  </div>

  <h1 class="section-title">8. API Reference</h1>
  <p>All endpoints follow RESTful conventions using standard HTTP methods and status codes. Protected routes require a valid JWT in the <code>Authorization: Bearer &lt;token&gt;</code> header.</p>

  <h2 class="sub-title">8.1 Authentication Endpoints</h2>
  <table class="data-table">
    <thead><tr><th>Method</th><th>Endpoint</th><th>Auth</th><th>Description</th></tr></thead>
    <tbody>
      <tr><td>POST</td><td>/api/auth/register</td><td><span class="badge badge-red">No</span></td><td>Create account; returns JWT + user</td></tr>
      <tr><td>POST</td><td>/api/auth/login</td><td><span class="badge badge-red">No</span></td><td>Authenticate; returns JWT on success</td></tr>
      <tr><td>POST</td><td>/api/auth/logout</td><td><span class="badge badge-green">Yes</span></td><td>Invalidate session</td></tr>
      <tr><td>GET</td><td>/api/auth/me</td><td><span class="badge badge-green">Yes</span></td><td>Get current authenticated user</td></tr>
    </tbody>
  </table>

  <h2 class="sub-title">8.2 Blog Endpoints</h2>
  <table class="data-table">
    <thead><tr><th>Method</th><th>Endpoint</th><th>Auth</th><th>Description</th></tr></thead>
    <tbody>
      <tr><td>GET</td><td>/api/blogs</td><td><span class="badge badge-red">No</span></td><td>Paginated list with search/filter/sort</td></tr>
      <tr><td>GET</td><td>/api/blogs/:id</td><td><span class="badge badge-red">No</span></td><td>Single blog; increments views</td></tr>
      <tr><td>GET</td><td>/api/blogs/my</td><td><span class="badge badge-green">Yes</span></td><td>Current user's blogs</td></tr>
      <tr><td>POST</td><td>/api/blogs</td><td><span class="badge badge-green">Yes</span></td><td>Create new blog post</td></tr>
      <tr><td>PUT</td><td>/api/blogs/:id</td><td><span class="badge badge-green">Yes</span></td><td>Update blog (owner only)</td></tr>
      <tr><td>DELETE</td><td>/api/blogs/:id</td><td><span class="badge badge-green">Yes</span></td><td>Delete blog (owner/admin)</td></tr>
      <tr><td>POST</td><td>/api/blogs/:id/like</td><td><span class="badge badge-green">Yes</span></td><td>Toggle like</td></tr>
    </tbody>
  </table>

  <h2 class="sub-title">8.3 Comments &amp; Destinations</h2>
  <table class="data-table">
    <thead><tr><th>Method</th><th>Endpoint</th><th>Auth</th><th>Description</th></tr></thead>
    <tbody>
      <tr><td>GET</td><td>/api/comments/:blogId</td><td><span class="badge badge-red">No</span></td><td>Get all blog comments (populated)</td></tr>
      <tr><td>POST</td><td>/api/comments</td><td><span class="badge badge-green">Yes</span></td><td>Add comment</td></tr>
      <tr><td>DELETE</td><td>/api/comments/:id</td><td><span class="badge badge-green">Yes</span></td><td>Delete (author/admin only)</td></tr>
      <tr><td>GET</td><td>/api/destinations</td><td><span class="badge badge-red">No</span></td><td>List all destinations</td></tr>
      <tr><td>GET</td><td>/api/users/profile</td><td><span class="badge badge-green">Yes</span></td><td>Get own profile</td></tr>
      <tr><td>PUT</td><td>/api/users/profile</td><td><span class="badge badge-green">Yes</span></td><td>Update profile / avatar</td></tr>
    </tbody>
  </table>

  <div class="page-footer">
    <span>WanderTales — Full-Stack Travel Blog Platform</span>
    <span>Page 8</span>
  </div>
</div>

<!-- ============================================================ -->
<!-- PAGE 9: SECURITY + DEPLOYMENT -->
<!-- ============================================================ -->
<div class="page">
  <div class="page-header">
    <span class="uni">WanderTales — Project Report</span>
    <span class="course">Department of Computer Science &amp; Engineering | 2025–26</span>
  </div>

  <h1 class="section-title">9. Security &amp; Performance</h1>

  <h2 class="sub-title">9.1 Security Architecture</h2>
  <table class="data-table">
    <thead><tr><th>Threat</th><th>Mitigation Strategy</th></tr></thead>
    <tbody>
      <tr><td>Credential Theft</td><td>bcrypt.js password hashing (salt rounds ≥ 10); passwords never stored plain-text</td></tr>
      <tr><td>Session Hijacking</td><td>Cryptographically signed JWTs; short expiry (7d); HTTPS in production</td></tr>
      <tr><td>XSS Injection</td><td>HTML sanitization of TipTap output before database storage and rendering</td></tr>
      <tr><td>Clickjacking / MIME sniff</td><td>Helmet middleware sets X-Frame-Options, X-Content-Type-Options headers</td></tr>
      <tr><td>Brute Force / DDoS</td><td>express-rate-limit on /api/auth/* endpoints</td></tr>
      <tr><td>Unauthorized Access</td><td>authMiddleware on protected routes; ownership validation in controllers</td></tr>
    </tbody>
  </table>

  <h2 class="sub-title">9.2 Performance Optimizations</h2>
  <ul>
    <li><strong>API Pagination:</strong> List endpoints enforce <code>page</code> and <code>limit</code> query params to cap payload size.</li>
    <li><strong>Database Indexing:</strong> Compound and unique indexes on <code>email</code>, <code>slug</code>, and frequently queried fields.</li>
    <li><strong>Frontend Build:</strong> Vite production build applies tree-shaking, minification, and code splitting.</li>
    <li><strong>Lazy Loading:</strong> React's <code>React.lazy()</code> and <code>Suspense</code> for route-level code splitting.</li>
    <li><strong>Skeleton Loaders:</strong> Perceived performance improved via skeleton screens during async data fetches.</li>
  </ul>

  <h1 class="section-title" style="margin-top:24px;">10. Setup &amp; Deployment</h1>

  <h2 class="sub-title">10.1 Local Development</h2>
  <div class="code-label">BASH — Local Setup</div>
  <div class="code-block">
<span class="comment"># 1. Install backend dependencies</span>
<span class="keyword">cd</span> backend &amp;&amp; npm install

<span class="comment"># 2. Install frontend dependencies</span>
<span class="keyword">cd</span> ../frontend &amp;&amp; npm install

<span class="comment"># 3. Configure .env files (backend and frontend)</span>
<span class="comment">#    backend/.env  →  PORT, MONGODB_URI, JWT_SECRET, JWT_EXPIRES_IN, CLIENT_URL</span>
<span class="comment">#    frontend/.env →  VITE_API_URL=http://localhost:5000</span>

<span class="comment"># 4. Start both servers concurrently from root</span>
npm run dev
<span class="comment"># Backend: http://localhost:5000</span>
<span class="comment"># Frontend: http://localhost:5173</span>
  </div>

  <h2 class="sub-title">10.2 Production Deployment</h2>
  <ul>
    <li><strong>Backend:</strong> Deploy Node.js app on Render, Railway, or Heroku; or containerize with Docker for AWS ECS.</li>
    <li><strong>Database:</strong> Replace local MongoDB with <strong>MongoDB Atlas</strong> managed cluster via updated <code>MONGODB_URI</code>.</li>
    <li><strong>Frontend:</strong> Run <code>npm run build</code> → deploy <code>dist/</code> folder on <strong>Vercel</strong> or <strong>Netlify</strong> (CDN-backed).</li>
  </ul>

  <div class="page-footer">
    <span>WanderTales — Full-Stack Travel Blog Platform</span>
    <span>Page 9</span>
  </div>
</div>

<!-- ============================================================ -->
<!-- PAGE 10: LOGS + CONCLUSION -->
<!-- ============================================================ -->
<div class="page">
  <div class="page-header">
    <span class="uni">WanderTales — Project Report</span>
    <span class="course">Department of Computer Science &amp; Engineering | 2025–26</span>
  </div>

  <h1 class="section-title">11. Application Logs &amp; Output</h1>

  <h2 class="sub-title">11.1 Backend Server Startup</h2>
  <div class="code-label">BASH — nodemon / server.js</div>
  <div class="code-block">
[nodemon] <span class="number">3.1.0</span>
[nodemon] to restart at any time, enter <span class="string">\`rs\`</span>
[nodemon] starting <span class="string">\`node server.js\`</span>
[<span class="keyword">INFO</span>] Server running in <span class="string">development</span> mode on port <span class="number">5000</span>
[<span class="keyword">INFO</span>] MongoDB connected: <span class="string">travelblog</span>  ✓
[<span class="keyword">INFO</span>] Mounted routes: /api/auth | /api/blogs | /api/users | /api/destinations | /api/comments
[<span class="keyword">INFO</span>] Ready to accept connections.
  </div>

  <h2 class="sub-title">11.2 Frontend Startup (Vite)</h2>
  <div class="code-label">BASH — npm run dev</div>
  <div class="code-block">
  VITE v<span class="number">5.2.11</span>  ready in <span class="number">345</span> ms
  ➜  Local:   <span class="string">http://localhost:5173/</span>
  ➜  Network: use --host to expose
  </div>

  <h2 class="sub-title">11.3 Sample API Request / Response</h2>
  <div class="code-label">HTTP Request → GET /api/blogs/:slug</div>
  <div class="code-block">
<span class="keyword">GET</span> /api/blogs/the-majesty-of-machu-picchu HTTP/1.1
Host: localhost:<span class="number">5000</span>
Authorization: Bearer <span class="string">eyJhbGciOiJIUzI1NiIsInR5cCI6...</span>

<span class="comment">── Server Log ──────────────────────────────────────────────</span>
[<span class="keyword">GET</span>]  /api/blogs/the-majesty-of-machu-picchu  <span class="number">200</span> OK  <span class="number">42ms</span>
[DB]   Fetched ObjectId(<span class="string">"64f1a2b3c4d5e6f7a8b9c0d1"</span>)
[DB]   Populated author: <span class="string">'Jane Doe'</span>
[DB]   views incremented → <span class="number">1543</span>

<span class="comment">── JSON Response ────────────────────────────────────────────</span>
<span class="bracket">{</span>
  <span class="string">"success"</span>: <span class="keyword">true</span>,
  <span class="string">"data"</span>: <span class="bracket">{</span>
    <span class="string">"_id"</span>: <span class="string">"64f1a2b3c4d5e6f7a8b9c0d1"</span>,
    <span class="string">"title"</span>: <span class="string">"The Majesty of Machu Picchu"</span>,
    <span class="string">"author"</span>: <span class="bracket">{ "name"</span>: <span class="string">"Jane Doe"</span> <span class="bracket">}</span>,
    <span class="string">"views"</span>: <span class="number">1543</span>, <span class="string">"likes"</span>: <span class="number">128</span>, <span class="string">"readTime"</span>: <span class="number">6</span>
  <span class="bracket">}</span>
<span class="bracket">}</span>
  </div>

  <h1 class="section-title" style="margin-top:22px;">12. Conclusion &amp; Future Enhancements</h1>
  <p>WanderTales successfully demonstrates a production-quality full-stack MERN application with JWT authentication, rich media content management, interactive community features, and a responsive, accessible UI. The modular MVC architecture and clean API design ensure the project is maintainable and ready for scale.</p>

  <h2 class="sub-title">Planned Future Enhancements</h2>
  <ul>
    <li><strong>OAuth 2.0:</strong> Google/GitHub social login to streamline onboarding.</li>
    <li><strong>Cloud Media:</strong> Migrate file uploads to AWS S3 or Cloudinary for CDN-backed image delivery.</li>
    <li><strong>Real-Time Notifications:</strong> Socket.io WebSocket integration for live comment and like alerts.</li>
    <li><strong>SSR Migration:</strong> Adopt Next.js for server-side rendering to improve SEO indexing of blog content.</li>
    <li><strong>PWA Support:</strong> Service Workers for offline reading and installability on mobile devices.</li>
    <li><strong>Analytics Dashboard:</strong> Admin interface with data visualizations for user growth and engagement metrics.</li>
  </ul>

  <br/>
  <div class="callout success">
    <strong>✅ Submission Declaration</strong>
    This project and report have been independently developed and represent original work submitted in partial fulfillment of the requirements for the Bachelor of Technology degree in Computer Science &amp; Engineering, Academic Year 2025–26.
  </div>

  <div class="page-footer">
    <span>WanderTales — Full-Stack Travel Blog Platform</span>
    <span>Page 10</span>
  </div>
</div>

</body>
</html>`;

async function generatePDF() {
  const browser = await puppeteer.launch({
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-web-security']
  });
  const page = await browser.newPage();

  await page.setContent(html, {
    waitUntil: 'networkidle0',
    timeout: 30000
  });

  // Wait for Google Fonts to load
  await new Promise(r => setTimeout(r, 2000));

  const outputPath = path.join(__dirname, 'WanderTales_Project_Report.pdf');

  await page.pdf({
    path: outputPath,
    format: 'A4',
    printBackground: true,
    margin: { top: '0mm', right: '0mm', bottom: '0mm', left: '0mm' },
    displayHeaderFooter: false,
  });

  await browser.close();
  console.log('✅ PDF generated successfully:', outputPath);
}

generatePDF().catch(err => {
  console.error('❌ PDF generation failed:', err.message);
  process.exit(1);
});
