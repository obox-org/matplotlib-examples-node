# matplotlib-examples-node

Interactive 8-chart Matplotlib visualization gallery extension for **obox**, authored with the **Node / JS `@obox/api` SDK** (`extensions.js`) backed by obox's native PyO3 `obox_py.pyd` / `obox_py.so` Matplotlib engine.

## Features
- 8 scientific & analytical Matplotlib charts (Damped Wave & FFT, Grouped Bar, Cluster Scatter & OLS Fit, 2D Heatmap & Contours, 3D Sinc Surface, Bimodal Histogram & PDF, Donut & Polar Radar, 4-Panel Telemetry Dashboard)
- Dual render modes: **Backend `.pyd` PNG** (via `obox.python.matplotlib.renderPng`) and **Interactive WebAgg** (Pan / Zoom / Home / Back / Forward / Grid / Export PNG)
- Live parameter sliders, colormap & DPI controls, and automatic obox dark/light theme synchronization
