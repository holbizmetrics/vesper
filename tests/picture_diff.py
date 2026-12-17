"""Where do two pictures differ? Prints the box around all differing pixels, how many differ, and by how much.

Usage: python tests/picture_diff.py <a.png> <b.png>       Uses the installed Chrome only to decode the two files.
"""
import base64
import os
import sys
from pathlib import Path

from playwright.sync_api import sync_playwright

browser_path = os.getenv('BROWSER') or r'C:\Program Files\Google\Chrome\Application\chrome.exe'
urls = ['data:image/png;base64,' + base64.b64encode(Path(p).read_bytes()).decode() for p in sys.argv[1:3]]
MEASURE = """async urls => {
  const pixels = []
  for (const url of urls) { const image = new Image(); image.src = url; await image.decode()
    const canvas = new OffscreenCanvas(image.width, image.height), pen = canvas.getContext('2d')
    pen.drawImage(image, 0, 0); pixels.push(pen.getImageData(0, 0, image.width, image.height)) }
  const [a, b] = pixels
  if (a.width !== b.width || a.height !== b.height) return {comparable: false}
  let differing = 0, large = 0, biggest = 0, left = a.width, top = a.height, right = -1, bottom = -1
  for (let y = 0; y < a.height; y++) for (let x = 0; x < a.width; x++) { const at = (y * a.width + x) * 4
    const step = Math.max(Math.abs(a.data[at] - b.data[at]), Math.abs(a.data[at + 1] - b.data[at + 1]), Math.abs(a.data[at + 2] - b.data[at + 2]))
    if (!step) continue
    differing++; if (step > 15) large++; biggest = Math.max(biggest, step)
    left = Math.min(left, x); right = Math.max(right, x); top = Math.min(top, y); bottom = Math.max(bottom, y) }
  return {comparable: true, size: a.width + 'x' + a.height, differing, large, biggest, box: differing ? [left, top, right, bottom] : null}
}"""
with sync_playwright() as playwright:
    browser = playwright.chromium.launch(executable_path=browser_path, headless=True)
    result = browser.new_page().evaluate(MEASURE, urls)
    browser.close()
print(result)
sys.exit(0 if result.get('comparable') and not result['differing'] else 1)
