const obox = require('@obox/api');

const CHARTS = [
  {
    "id": "waveform",
    "titleZh": "阻尼振荡与 FFT 频谱",
    "titleEn": "Damped Wave & FFT Spectrum",
    "category": "Signal",
    "descZh": "时域阻尼正弦波包络与快速傅里叶频谱双联图",
    "descEn": "Time-domain damped sinusoid envelope paired with FFT magnitude spectrum"
  },
  {
    "id": "grouped_bar",
    "titleZh": "多季度性能分组柱状图",
    "titleEn": "Quarterly Grouped Bar",
    "category": "Comparison",
    "descZh": "多指标分组柱状对比、数值标注与目标基准线",
    "descEn": "Multi-series grouped bar comparison with value labels and target line"
  },
  {
    "id": "scatter_bubble",
    "titleZh": "多簇气泡散点与回归",
    "titleEn": "Cluster Scatter & Regression",
    "category": "Correlation",
    "descZh": "四簇高斯分布散点、气泡权重映射与线性回归拟合",
    "descEn": "Four-cluster scatter with bubble sizing, colormap colorbar & OLS fit"
  },
  {
    "id": "heatmap_contour",
    "titleZh": "二维高斯场热力与等高线",
    "titleEn": "2D Heatmap & Contours",
    "category": "Field",
    "descZh": "解析标量场热力着色叠加等值线标签与色条",
    "descEn": "Analytical 2D scalar field rendered with imshow, contour isolines & colorbar"
  },
  {
    "id": "surface_3d",
    "titleZh": "三维 Sinc 波面曲面图",
    "titleEn": "3D Sinc Wave Surface",
    "category": "3D",
    "descZh": "mplot3d 三维曲面网格、投影等高线与视角控制",
    "descEn": "3D parametric sinc wave surface with projected contours and elevation control"
  },
  {
    "id": "histogram_kde",
    "titleZh": "双峰分布直方图与密度",
    "titleEn": "Bimodal Histogram & PDF",
    "category": "Distribution",
    "descZh": "混合正态直方图叠加理论概率密度曲线与均值标注",
    "descEn": "Gaussian mixture histogram overlaid with analytical density curve & mean markers"
  },
  {
    "id": "donut_radar",
    "titleZh": "环形占比与雷达能力图",
    "titleEn": "Donut & Radar Profile",
    "category": "Composition",
    "descZh": "左图资源占比环形图 + 右图极坐标多维雷达对比",
    "descEn": "Dual subplot pairing a donut allocation ring with a polar radar spider chart"
  },
  {
    "id": "dashboard",
    "titleZh": "四联遥测综合仪表盘",
    "titleEn": "4-Panel Telemetry Dashboard",
    "category": "Dashboard",
    "descZh": "2x2 组合子图：吞吐曲线、延迟箱线、堆叠面积与错误分布",
    "descEn": "2x2 multi-subplot dashboard combining line, boxplot, stacked area & bar charts"
  }
];

const ALLOWED_CMAPS = new Set(['viridis', 'plasma', 'inferno', 'coolwarm', 'cividis', 'turbo']);

function clampNum(v, min, max, fallback) {
  const n = Number(v);
  if (!Number.isFinite(n)) return fallback;
  return Math.max(min, Math.min(max, n));
}

function safeCmap(raw) {
  const s = String(raw || 'viridis').trim();
  return ALLOWED_CMAPS.has(s) ? s : 'viridis';
}

function buildMatplotlibScript(opts = {}) {
  const chartId = String(opts.chartId || 'waveform');
  const paramA = clampNum(opts.paramA, 1, 10, 3.5);
  const paramB = Math.round(clampNum(opts.paramB, 40, 400, 180));
  const cmap = safeCmap(opts.cmap);

  switch (chartId) {
    case 'grouped_bar':
      return `import numpy as np
import matplotlib.pyplot as plt

quarters = ['Q1', 'Q2', 'Q3', 'Q4']
scale = ${paramA.toFixed(2)} / 3.5
x = np.arange(len(quarters))
w = 0.25
node_ms = np.array([42, 38, 31, 26]) * scale
py_ms = np.array([35, 31, 27, 22]) * scale
rust_ms = np.array([18, 15, 13, 11]) * scale

fig, ax = plt.subplots(figsize=(8.4, 5.0), layout='constrained')
b1 = ax.bar(x - w, node_ms, w, label='Node Bridge', color='#38bdf8')
b2 = ax.bar(x, py_ms, w, label='Python .pyd', color='#a78bfa')
b3 = ax.bar(x + w, rust_ms, w, label='Rust cdylib', color='#34d399')

for bars in (b1, b2, b3):
    ax.bar_label(bars, fmt='%.1f', padding=3, fontsize=8)

ax.axhline(25 * scale, linestyle='--', linewidth=1.2, color='#f59e0b', label='SLA Target')
ax.set_xticks(x, quarters)
ax.set_ylabel('Render Latency (ms)')
ax.set_title('Quarterly Render Performance by SDK Runtime (Node SDK)')
ax.grid(True, axis='y', alpha=0.35)
ax.legend(frameon=True)
plt.show()
`;

    case 'scatter_bubble':
      return `import numpy as np
import matplotlib.pyplot as plt

rng = np.random.default_rng(42)
n = ${paramB}
spread = 0.35 + ${paramA.toFixed(2)} * 0.08
centers = [(-2.2, -1.4), (1.8, -1.2), (-1.2, 2.0), (2.4, 2.2)]
xs, ys, cs, ss = [], [], [], []
for idx, (cx, cy) in enumerate(centers):
    k = max(10, n // 4)
    x = rng.normal(cx, spread, k)
    y = rng.normal(cy, spread, k) + 0.35 * (x - cx)
    xs.append(x); ys.append(y)
    cs.append(np.full(k, idx) + rng.uniform(-0.2, 0.2, k))
    ss.append(rng.uniform(28, 220, k))

x_all = np.concatenate(xs)
y_all = np.concatenate(ys)
c_all = np.concatenate(cs)
s_all = np.concatenate(ss)
slope, intercept = np.polyfit(x_all, y_all, 1)
lx = np.linspace(x_all.min(), x_all.max(), 100)

fig, ax = plt.subplots(figsize=(8.4, 5.2), layout='constrained')
sc = ax.scatter(x_all, y_all, c=c_all, s=s_all, cmap='${cmap}', alpha=0.78, edgecolors='white', linewidths=0.5)
ax.plot(lx, slope * lx + intercept, '--', color='#f97316', linewidth=1.8, label=f'OLS Fit: y={slope:.2f}x+{intercept:.2f}')
fig.colorbar(sc, ax=ax, label='Cluster Index')
ax.set_title(f'Multi-Cluster Bubble Scatter (N={len(x_all)}, spread={spread:.2f})')
ax.set_xlabel('Feature X')
ax.set_ylabel('Feature Y')
ax.grid(True, alpha=0.3)
ax.legend()
plt.show()
`;

    case 'heatmap_contour':
      return `import numpy as np
import matplotlib.pyplot as plt

grid_n = min(220, max(60, ${paramB}))
freq = ${paramA.toFixed(2)} * 0.55
x = np.linspace(-3.0, 3.0, grid_n)
y = np.linspace(-3.0, 3.0, grid_n)
X, Y = np.meshgrid(x, y)
Z = np.exp(-0.35 * (X**2 + Y**2)) * np.cos(freq * np.sqrt(X**2 + Y**2)) + 0.45 * np.exp(-((X - 1.3)**2 + (Y + 1.1)**2))

fig, ax = plt.subplots(figsize=(8.2, 5.4), layout='constrained')
im = ax.imshow(Z, extent=[-3, 3, -3, 3], origin='lower', cmap='${cmap}', aspect='auto')
cs = ax.contour(X, Y, Z, levels=9, colors='white', linewidths=0.7, alpha=0.72)
ax.clabel(cs, inline=True, fontsize=8, fmt='%.2f')
fig.colorbar(im, ax=ax, label='Field Amplitude')
ax.set_title(f'2D Analytical Field Heatmap & Isolines (freq={freq:.2f})')
ax.set_xlabel('X Coordinate')
ax.set_ylabel('Y Coordinate')
plt.show()
`;

    case 'surface_3d':
      return `import numpy as np
import matplotlib.pyplot as plt

n = min(110, max(35, ${paramB} // 2))
k = ${paramA.toFixed(2)} * 0.75
u = np.linspace(-4.5, 4.5, n)
X, Y = np.meshgrid(u, u)
R = np.sqrt(X**2 + Y**2) + 1e-9
Z = np.sin(k * R) / R

fig = plt.figure(figsize=(8.4, 5.6), layout='constrained')
ax = fig.add_subplot(111, projection='3d')
surf = ax.plot_surface(X, Y, Z, cmap='${cmap}', linewidth=0, antialiased=True, alpha=0.92)
ax.contour(X, Y, Z, zdir='z', offset=-0.45, cmap='${cmap}', linewidths=0.8)
ax.set_zlim(-0.45, 1.05)
ax.view_init(elev=28, azim=35 + ${paramA.toFixed(2)} * 8)
fig.colorbar(surf, ax=ax, shrink=0.68, pad=0.08, label='sinc(k·r)')
ax.set_title('3D Sinc Wave Surface (Node SDK -> obox_py.pyd)')
ax.set_xlabel('X'); ax.set_ylabel('Y'); ax.set_zlabel('Z')
plt.show()
`;

    case 'histogram_kde':
      return `import numpy as np
import matplotlib.pyplot as plt

rng = np.random.default_rng(7)
n = ${paramB} * 5
sep = 1.0 + ${paramA.toFixed(2)} * 0.28
s1 = rng.normal(-sep, 0.85, n // 2)
s2 = rng.normal(sep, 1.05, n - n // 2)
data = np.concatenate([s1, s2])
grid = np.linspace(data.min() - 1.0, data.max() + 1.0, 300)
pdf = 0.5 * (np.exp(-0.5 * ((grid + sep) / 0.85)**2) / (0.85 * np.sqrt(2 * np.pi))) + \
      0.5 * (np.exp(-0.5 * ((grid - sep) / 1.05)**2) / (1.05 * np.sqrt(2 * np.pi)))

fig, ax = plt.subplots(figsize=(8.4, 5.0), layout='constrained')
ax.hist(data, bins=38, density=True, alpha=0.58, color='#38bdf8', edgecolor='white', linewidth=0.4, label='Observed Samples')
ax.plot(grid, pdf, color='#f97316', linewidth=2.3, label='Analytical Mixture PDF')
ax.axvline(np.mean(data), color='#22c55e', linestyle='--', linewidth=1.4, label=f'Mean = {np.mean(data):.2f}')
ax.axvline(np.median(data), color='#a78bfa', linestyle=':', linewidth=1.6, label=f'Median = {np.median(data):.2f}')
ax.set_title(f'Bimodal Distribution & Density Curve (N={n})')
ax.set_xlabel('Value')
ax.set_ylabel('Probability Density')
ax.grid(True, alpha=0.3)
ax.legend()
plt.show()
`;

    case 'donut_radar':
      return `import numpy as np
import matplotlib.pyplot as plt

fig = plt.figure(figsize=(9.0, 4.8), layout='constrained')
ax1 = fig.add_subplot(121)
labels = ['Renderer', 'Python .pyd', 'Rust NAPI', 'SQLite', 'Assets']
sizes = [32, 24 + ${paramA.toFixed(2)}, 18, 14, 12]
colors = ['#38bdf8', '#a78bfa', '#34d399', '#fbbf24', '#fb7185']
ax1.pie(sizes, labels=labels, colors=colors, autopct='%1.0f%%', startangle=120, pctdistance=0.78,
        wedgeprops=dict(width=0.42, edgecolor='none'))
ax1.set_title('Memory Budget Allocation')

ax2 = fig.add_subplot(122, polar=True)
metrics = ['Speed', 'Memory', 'Charts', 'Safety', 'Interop', 'Portability']
angles = np.linspace(0, 2 * np.pi, len(metrics), endpoint=False).tolist()
angles += angles[:1]
v1 = [8.8, 9.2, 9.5, 8.7, 9.4, 9.1]; v1 += v1[:1]
v2 = [7.4, 7.0, 8.9, 8.2, 8.0, 9.3]; v2 += v2[:1]
ax2.plot(angles, v1, linewidth=2, color='#38bdf8', label='obox .pyd WebAgg')
ax2.fill(angles, v1, alpha=0.22, color='#38bdf8')
ax2.plot(angles, v2, linewidth=1.8, color='#fb7185', linestyle='--', label='Baseline')
ax2.fill(angles, v2, alpha=0.14, color='#fb7185')
ax2.set_xticks(angles[:-1], metrics)
ax2.set_ylim(0, 10)
ax2.set_title('SDK Capability Radar', pad=14)
ax2.legend(loc='upper right', bbox_to_anchor=(1.25, 1.12), fontsize=8)
plt.show()
`;

    case 'dashboard':
      return `import numpy as np
import matplotlib.pyplot as plt

rng = np.random.default_rng(12)
t = np.linspace(0, 24, ${paramB})
freq = ${paramA.toFixed(2)} * 0.4

fig, axes = plt.subplots(2, 2, figsize=(9.2, 5.8), layout='constrained')
axes[0, 0].plot(t, 60 + 18 * np.sin(freq * t) + rng.normal(0, 2.5, len(t)), color='#38bdf8', linewidth=1.6)
axes[0, 0].set_title('Throughput (req/s)'); axes[0, 0].grid(True, alpha=0.3)

lat_groups = [rng.lognormal(2.2, 0.35, 80) for _ in range(4)]
axes[0, 1].boxplot(lat_groups, tick_labels=['US', 'EU', 'AP', 'CN'], patch_artist=True,
                   boxprops=dict(facecolor='#6366f1', alpha=0.6))
axes[0, 1].set_title('Latency Distribution (ms)'); axes[0, 1].grid(True, axis='y', alpha=0.3)

s_cpu = 22 + 8 * np.sin(t * 0.5)
s_mem = 18 + 5 * np.cos(t * 0.4)
s_io = 10 + 4 * np.sin(t * 0.8 + 1)
axes[1, 0].stackplot(t, s_cpu, s_mem, s_io, labels=['CPU', 'RAM', 'I/O'], colors=['#34d399', '#38bdf8', '#fbbf24'], alpha=0.78)
axes[1, 0].set_title('Resource Footprint'); axes[1, 0].legend(loc='upper left', fontsize=8); axes[1, 0].grid(True, alpha=0.3)

codes = ['200', '204', '304', '400', '404', '500']
counts = [840, 210, 165, 34, 22, 6]
axes[1, 1].barh(codes, counts, color=['#22c55e', '#38bdf8', '#818cf8', '#f59e0b', '#fb7185', '#ef4444'])
axes[1, 1].set_title('HTTP Status Breakdown'); axes[1, 1].grid(True, axis='x', alpha=0.3)

fig.suptitle('obox Telemetry Multi-Subplot Dashboard (Node SDK)', fontsize=12, fontweight='bold')
plt.show()
`;

    case 'waveform':
    default:
      return `import numpy as np
import matplotlib.pyplot as plt

n = max(120, ${paramB} * 3)
freq = ${paramA.toFixed(2)}
t = np.linspace(0.0, 2.5, n)
env = np.exp(-0.95 * t)
signal = env * np.sin(2.0 * np.pi * freq * t) + 0.28 * env * np.cos(2.0 * np.pi * (freq * 2.15) * t)

fft_freqs = np.fft.rfftfreq(n, d=(t[1] - t[0]))
fft_mag = np.abs(np.fft.rfft(signal)) / n * 2.0

fig, (ax1, ax2) = plt.subplots(2, 1, figsize=(8.6, 5.4), layout='constrained')
ax1.plot(t, signal, color='#38bdf8', linewidth=1.8, label=f'Signal (f={freq:.1f} Hz)')
ax1.plot(t, env, '--', color='#f97316', linewidth=1.1, alpha=0.85, label='Decay Envelope')
ax1.plot(t, -env, '--', color='#f97316', linewidth=1.1, alpha=0.85)
ax1.fill_between(t, signal, 0, color='#38bdf8', alpha=0.14)
ax1.set_title('Damped Harmonic Waveform & FFT Spectrum (Node SDK -> obox_py.pyd)')
ax1.set_xlabel('Time (s)'); ax1.set_ylabel('Amplitude')
ax1.grid(True, alpha=0.32); ax1.legend(loc='upper right')

mask = fft_freqs <= max(18.0, freq * 3.5)
ax2.fill_between(fft_freqs[mask], fft_mag[mask], color='#a78bfa', alpha=0.32)
ax2.plot(fft_freqs[mask], fft_mag[mask], color='#a78bfa', linewidth=1.7)
ax2.set_xlabel('Frequency (Hz)'); ax2.set_ylabel('Magnitude')
ax2.grid(True, alpha=0.32)
plt.show()
`;
  }
}

function activate(context, api) {
  const sdk = api || obox;

  context.subscriptions.push(
    sdk.commands.registerCommand('mplExamplesNode.openApp', async () => {
      await sdk.apps.open('matplotlib-examples-node', 'window');
    }),
  );

  context.subscriptions.push(
    sdk.commands.registerCommand('mplExamplesNode.listCharts', () => CHARTS),
  );

  context.subscriptions.push(
    sdk.commands.registerCommand('mplExamplesNode.getRuntimeInfo', async () => {
      const info = await sdk.python.getRuntimeInfo();
      return Object.assign({}, info, { sdk: 'node-js', bridge: 'obox.python.matplotlib -> obox_py.pyd' });
    }),
  );

  context.subscriptions.push(
    sdk.commands.registerCommand('mplExamplesNode.getChartCode', (opts) => {
      const options = opts && typeof opts === 'object' ? opts : {};
      return {
        ok: true,
        chartId: String(options.chartId || 'waveform'),
        code: buildMatplotlibScript(options),
      };
    }),
  );

  context.subscriptions.push(
    sdk.commands.registerCommand('mplExamplesNode.renderChart', async (opts) => {
      const options = opts && typeof opts === 'object' ? opts : {};
      const code = buildMatplotlibScript(options);
      const dpi = Math.round(clampNum(options.dpi, 72, 300, 150));
      const res = await sdk.python.matplotlib.renderPng({
        code,
        theme: options.theme || { classic: true },
        dpi,
      });
      return Object.assign({}, res, {
        chartId: String(options.chartId || 'waveform'),
        code,
        sdk: 'node-js',
      });
    }),
  );

  return { sdk: 'node-js', charts: CHARTS.length };
}

function deactivate() {
  try {
    obox.python.matplotlib.dispose().catch(() => {});
  } catch (_) {}
}

module.exports = { activate, deactivate };
