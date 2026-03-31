"""Detect colored rectangles in solution image by diffing against original."""
from PIL import Image
import numpy as np

orig = np.array(Image.open(r'c:\Projecten\dvleerplatform\afbeeldingen\zoekenvindlogo.jpg').convert('RGB'))
sol = np.array(Image.open(r'c:\Projecten\dvleerplatform\afbeeldingen\zoekenvindlogosolution.png').convert('RGB'))

# Resize orig to match sol dimensions
from PIL import Image as PILImage
orig_img = PILImage.fromarray(orig).resize((sol.shape[1], sol.shape[0]))
orig = np.array(orig_img)

# Calculate pixel difference
diff = np.abs(sol.astype(int) - orig.astype(int)).sum(axis=2)

# Threshold: pixels that differ significantly are part of colored rectangles
mask = diff > 100  # significant color change

h, w = mask.shape
print(f"Image size: {w}x{h}")
print(f"Pixels changed: {mask.sum()}")

# Find connected components (simplified: find bounding boxes of changed regions)
from scipy import ndimage

labeled, num_features = ndimage.label(mask)
print(f"\nFound {num_features} distinct regions\n")

targets = []
for i in range(1, num_features + 1):
    ys, xs = np.where(labeled == i)
    area = len(xs)
    if area < 500:  # skip tiny noise
        continue
    
    min_x, max_x = xs.min(), xs.max()
    min_y, max_y = ys.min(), ys.max()
    cx = (min_x + max_x) / 2
    cy = (min_y + max_y) / 2
    bw = max_x - min_x
    bh = max_y - min_y
    
    # Convert to percentage
    cx_pct = round(cx / w * 100, 1)
    cy_pct = round(cy / h * 100, 1)
    w_pct = round(bw / w * 100, 1)
    h_pct = round(bh / h * 100, 1)
    
    # Get the dominant color of the rectangle
    region_colors = sol[ys, xs]
    avg_color = region_colors.mean(axis=0).astype(int)
    
    targets.append({
        'cx_pct': cx_pct, 'cy_pct': cy_pct,
        'w_pct': w_pct, 'h_pct': h_pct,
        'area': area,
        'color': tuple(avg_color),
        'px': (int(cx), int(cy)),
        'bbox': (min_x, min_y, max_x, max_y)
    })

# Sort by x position (left to right)
targets.sort(key=lambda t: t['cx_pct'])

print("=" * 70)
print(f"{'#':<4} {'Center %':<16} {'Size %':<14} {'Color':<20} {'Area'}")
print("=" * 70)
for i, t in enumerate(targets):
    print(f"{i+1:<4} ({t['cx_pct']:>5.1f}, {t['cy_pct']:>5.1f})  "
          f"({t['w_pct']:>4.1f} x {t['h_pct']:>4.1f})  "
          f"RGB{t['color']}  {t['area']}")
