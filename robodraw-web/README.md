# RoboDraw – Kids Drawing Studio

A responsive, child-friendly web prototype with two modes:

- **Draw a picture:** browse six sample pictures in black pen-style line art, or upload a PNG, JPG or SVG image.
- **Upload-to-line-art preview:** colour uploads are converted in the browser into monochrome edge drawings on a white background, so the preview looks like a pen plot rather than a coloured picture.
- **Type something:** enter a short message and preview single-line pen-stroke lettering.
- **Tablet and laptop layout:** responsive interface designed for touch and mouse use.

## Run locally

Open a terminal in this folder and run:

```powershell
py -m http.server 8000
```

Then open `http://localhost:8000` in Chrome or Edge.

## Notes about uploaded pictures

Use simple, high-contrast images with a clear subject and a plain background for the cleanest outline preview. Photographs and detailed images may produce too many edges. The browser-side edge conversion is a visual preview only; it is not yet a cleaned vector path or calibrated robot motion file.

## Current prototype limits

This is still a UI and preview prototype. The built-in pictures are SVG line-art sketches. Uploaded raster/SVG pictures are shown as monochrome edge previews. Typed text exports font-grid stroke JSON, not calibrated robot coordinates or millimetres. No robot movement is enabled until the SCARA link dimensions, servo zero positions, workspace and safe motion limits are measured and calibrated, and picture contours are converted to ordered robot paths.

For an HC-05 Bluetooth Classic module, use a laptop-side local bridge/service to communicate with the Bluetooth COM port. A tablet can open the web app over the same Wi-Fi network while the laptop handles the robot connection.
