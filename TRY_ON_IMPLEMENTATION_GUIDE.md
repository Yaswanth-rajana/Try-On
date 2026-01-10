# Virtual Try-On Implementation Guide

## 1. Current State Analysis
Currently, the `VirtualTryOn.tsx` component is in a **"Sticker Mode"**.
-   **AI Model**: It loads `@tensorflow-models/body-pix`, but **it does not use it** for the actual fitting.
-   **Placement**: It places the clothing image at a fixed position relative to the user's image dimensions (e.g., `40%` width, `30%` down).
-   **Limitation**: If the user stands further back, to the side, or tilts their head, the dress will not align.

## 2. Requirements for "Main" Functioning
To achieve a "Real" Virtual Try-On experience within the browser (Client-Side), we need three key components:

1.  **Body Landmark Detection (Keypoints)**: We need to know exactly where the user's shoulders, hips, and neck are.
2.  **Clothing Alignment**: We must calculate the scale and rotation of the clothing based on the user's body measurements, not just the image size.
3.  **Video/Real-time Performance**: The overlay must update every frame (30fps) to follow the user.

## 3. Implementation Process (Step-by-Step)

### Phase 1: Activate Pose Detection
We need to use the AI model to get "Keypoints".
**Changes to `VirtualTryOn.tsx`**:
1.  Instead of just checking `if (model)`, we must run `await model.segmentPersonParts(video)` or switch to `@tensorflow-models/pose-detection` (recommended for speed) every frame.
2.  **Extract Keypoints**:
    *   `leftShoulder` (x, y)
    *   `rightShoulder` (x, y)
    *   `leftHip` (x, y)
    *   `rightHip` (x, y)

### Phase 2: Math-Based Alignment (The "2D Try-On")
Once we have keypoints, we calculate the clothing transformation math:

**A. Position (Translation)**
The center of the shirt should be at the midpoint between the shoulders:
```typescript
centerX = (leftShoulder.x + rightShoulder.x) / 2;
centerY = (leftShoulder.y + rightShoulder.y) / 2;
```

**B. Size (Scale)**
Measure the width of the user's shoulders and scale the image to match:
```typescript
// Distance between user's shoulders
const bodyWidth = Math.sqrt(
  Math.pow(rightShoulder.x - leftShoulder.x, 2) +
  Math.pow(rightShoulder.y - leftShoulder.y, 2)
);

// Scale clothing to be slightly wider than the body (e.g., 1.2x)
const scale = (bodyWidth * 1.5) / clothingImage.width;
```

**C. Angle (Rotation)**
If the user tilts their head, the shirt should tilt too:
```typescript
const angle = Math.atan2(
  rightShoulder.y - leftShoulder.y,
  rightShoulder.x - leftShoulder.x
);
```

### Phase 3: Real-Time Loop
Using `requestAnimationFrame`, we run this logic continuously:
1.  Capture Webcam Frame.
2.  Detect Poses.
3.  Calculate X, Y, Scale, Rotation.
4.  Draw Body.
5.  Draw Clothing with calculated transforms.

## 4. Technical Architecture Proposal

### New Dependencies
We should add `@tensorflow-models/pose-detection` as it is faster and more accurate for joints than BodyPix (which is better for surface areas).

### Data Structure for Clothing
We need to know *where* the "shoulders" of the digital dress are.
*   **Current**: We assume the dress image is perfectly centered.
*   **Proposed**: Add metadata to clothing items if possible, or assume standard "flat lay" images where the top 20% is the neck.

## 5. Summary of Needed Code Changes
1.  **Install**: `npm install @tensorflow-models/pose-detection @tensorflow/tfjs-backend-webgl`
2.  **Modify `VirtualTryOn.tsx`**:
    *   Replace `processImage` (static) with a `detectAndDraw` loop.
    *   Add the math functions described in Phase 2.
    *   Remove the manual sliders (optional, or keep them for fine-tuning).

This approach brings the application from a "Photo Decoration" app to a "Smart Fitting Room".
