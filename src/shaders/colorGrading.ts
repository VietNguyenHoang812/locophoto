export const COLOR_GRADING_SHADER = `
uniform shader image;
uniform float2 iResolution;

// Light
uniform float exposure;      // -5 to +5
uniform float contrast;      // -100 to +100
uniform float highlights;    // -100 to +100
uniform float shadows;       // -100 to +100
uniform float whites;        // -100 to +100
uniform float blacks;        // -100 to +100

// Color
uniform float temp;          // -100 to +100
uniform float tint;          // -100 to +100
uniform float vibrance;      // -100 to +100
uniform float saturation;    // -100 to +100

// Effects
uniform float texture_amount; // -100 to +100
uniform float clarity;        // -100 to +100
uniform float dehaze;         // -100 to +100
uniform float vignette;       // -100 to +100
uniform float grain;          // 0 to +100

// HSL (8 color channels: Red, Orange, Yellow, Green, Teal, Blue, Purple, Magenta)
uniform float hsl_hue[8];
uniform float hsl_sat[8];
uniform float hsl_lum[8];

// Color Grading (shadows/midtones/highlights color wheels)
uniform float grading_sh_hue;
uniform float grading_sh_sat;
uniform float grading_sh_lum;
uniform float grading_mid_hue;
uniform float grading_mid_sat;
uniform float grading_mid_lum;
uniform float grading_hi_hue;
uniform float grading_hi_sat;
uniform float grading_hi_lum;

// Tone Curve (5 points: x0,y0, x1,y1, x2,y2, x3,y3, x4,y4)
uniform float curve_pts[10];

half3 rgb2hsl(half3 c) {
    half maxC = max(c.r, max(c.g, c.b));
    half minC = min(c.r, min(c.g, c.b));
    half l = (maxC + minC) * 0.5;
    half d = maxC - minC;
    if (d < 0.001) return half3(0.0, 0.0, l);
    half s = d / (1.0 - abs(2.0 * l - 1.0));
    half h;
    if (maxC == c.r) h = mod((c.g - c.b) / d, 6.0) / 6.0;
    else if (maxC == c.g) h = ((c.b - c.r) / d + 2.0) / 6.0;
    else h = ((c.r - c.g) / d + 4.0) / 6.0;
    if (h < 0.0) h += 1.0;
    return half3(h, s, l);
}

half3 hsl2rgb(half3 hsl) {
    half h = hsl.x, s = hsl.y, l = hsl.z;
    half c = (1.0 - abs(2.0 * l - 1.0)) * s;
    half x = c * (1.0 - abs(mod(h * 6.0, 2.0) - 1.0));
    half m = l - c * 0.5;
    half3 rgb;
    if (h < 1.0/6.0)      rgb = half3(c, x, 0);
    else if (h < 2.0/6.0) rgb = half3(x, c, 0);
    else if (h < 3.0/6.0) rgb = half3(0, c, x);
    else if (h < 4.0/6.0) rgb = half3(0, x, c);
    else if (h < 5.0/6.0) rgb = half3(x, 0, c);
    else                   rgb = half3(c, 0, x);
    return rgb + half3(m, m, m);
}

// Cubic hermite interpolation for tone curve
half cubicInterp(half x, half p0, half p1, half p2, half p3) {
    half t = x;
    return p1 + 0.5 * t * (p2 - p0 + t * (2.0 * p0 - 5.0 * p1 + 4.0 * p2 - p3 + t * (3.0 * (p1 - p2) + p3 - p0)));
}

half applyCurve(half v) {
    half x0 = curve_pts[0], y0 = curve_pts[1];
    half x1 = curve_pts[2], y1 = curve_pts[3];
    half x2 = curve_pts[4], y2 = curve_pts[5];
    half x3 = curve_pts[6], y3 = curve_pts[7];
    half x4 = curve_pts[8], y4 = curve_pts[9];

    if (v <= x0) return y0;
    if (v >= x4) return y4;
    if (v < x1) {
        half t = (v - x0) / (x1 - x0);
        return cubicInterp(t, y0, y0, y1, y2);
    }
    if (v < x2) {
        half t = (v - x1) / (x2 - x1);
        return cubicInterp(t, y0, y1, y2, y3);
    }
    if (v < x3) {
        half t = (v - x2) / (x3 - x2);
        return cubicInterp(t, y1, y2, y3, y4);
    }
    half t = (v - x3) / (x4 - x3);
    return cubicInterp(t, y2, y3, y4, y4);
}

// HSL per-hue channel weight
half hueWeight(half hue, half center, half range) {
    half d = abs(hue - center);
    if (d > 0.5) d = 1.0 - d;
    return max(0.0, 1.0 - d / range);
}

half3 applyHSL(half3 col) {
    half3 hsl = rgb2hsl(col);
    half h = hsl.x;
    // 8 channels: red=0/1, orange=0.083, yellow=0.167, green=0.333, teal=0.5, blue=0.667, purple=0.75, magenta=0.875
    half centers[8];
    centers[0] = 0.0;    // Red
    centers[1] = 0.083;  // Orange
    centers[2] = 0.167;  // Yellow
    centers[3] = 0.333;  // Green
    centers[4] = 0.5;    // Teal
    centers[5] = 0.667;  // Blue
    centers[6] = 0.75;   // Purple
    centers[7] = 0.875;  // Magenta

    half dH = 0.0, dS = 0.0, dL = 0.0;
    half totalW = 0.0;
    for (int i = 0; i < 8; i++) {
        half w = hueWeight(h, centers[i], 0.12);
        // Red wraps — also check at 1.0
        if (i == 0) w = max(w, hueWeight(h, 1.0, 0.12));
        dH += w * hsl_hue[i] / 360.0;
        dS += w * hsl_sat[i] / 100.0;
        dL += w * hsl_lum[i] / 100.0;
        totalW += w;
    }
    if (totalW > 0.001) {
        hsl.x = fract(hsl.x + dH);
        hsl.y = clamp(hsl.y + dS, 0.0, 1.0);
        hsl.z = clamp(hsl.z + dL, 0.0, 1.0);
    }
    return hsl2rgb(hsl);
}

half3 applyColorGrading(half3 col) {
    half lum = dot(col, half3(0.299, 0.587, 0.114));
    // Shadow region (dark tones)
    half sh_w = clamp(1.0 - lum * 3.0, 0.0, 1.0);
    // Midtone region
    half mid_w = clamp(1.0 - abs(lum - 0.5) * 4.0, 0.0, 1.0);
    // Highlight region
    half hi_w = clamp((lum - 0.667) * 3.0, 0.0, 1.0);

    half3 hsl = rgb2hsl(col);
    hsl.x = fract(hsl.x
        + sh_w  * grading_sh_sat  / 100.0 * cos(grading_sh_hue  * 3.14159 / 180.0) * 0.1
        + mid_w * grading_mid_sat / 100.0 * cos(grading_mid_hue * 3.14159 / 180.0) * 0.1
        + hi_w  * grading_hi_sat  / 100.0 * cos(grading_hi_hue  * 3.14159 / 180.0) * 0.1
    );
    hsl.y = clamp(hsl.y
        + sh_w  * grading_sh_sat  / 300.0
        + mid_w * grading_mid_sat / 300.0
        + hi_w  * grading_hi_sat  / 300.0, 0.0, 1.0);
    hsl.z = clamp(hsl.z
        + sh_w  * grading_sh_lum  / 300.0
        + mid_w * grading_mid_lum / 300.0
        + hi_w  * grading_hi_lum  / 300.0, 0.0, 1.0);
    return hsl2rgb(hsl);
}

half4 main(float2 fragCoord) {
    float2 uv = fragCoord / iResolution;
    half4 px = image.eval(fragCoord);
    half3 col = clamp(px.rgb, 0.0, 1.0);

    // --- Exposure ---
    col *= pow(2.0, exposure);

    // --- Temperature / Tint ---
    col.r += temp * 0.01 * 0.5;
    col.b -= temp * 0.01 * 0.5;
    col.g += tint * 0.01 * 0.3;
    col = clamp(col, 0.0, 1.0);

    // --- Highlights / Shadows / Whites / Blacks ---
    half lum = dot(col, half3(0.299, 0.587, 0.114));
    half hiMask  = smoothstep(0.5, 1.0, lum);
    half shMask  = smoothstep(0.5, 0.0, lum);
    half whMask  = smoothstep(0.8, 1.0, lum);
    half blMask  = smoothstep(0.2, 0.0, lum);
    col += hiMask * highlights * 0.005;
    col += shMask * shadows    * 0.005;
    col += whMask * whites     * 0.005;
    col += blMask * blacks     * 0.005;
    col  = clamp(col, 0.0, 1.0);

    // --- Contrast ---
    col = clamp((col - 0.5) * (1.0 + contrast / 100.0) + 0.5, 0.0, 1.0);

    // --- Saturation ---
    half gray = dot(col, half3(0.299, 0.587, 0.114));
    col = mix(half3(gray, gray, gray), col, 1.0 + saturation / 100.0);

    // --- Vibrance (smart saturation — boosts less-saturated colours more) ---
    half3 hslV = rgb2hsl(col);
    half vibranceBoost = (1.0 - hslV.y) * vibrance / 100.0;
    hslV.y = clamp(hslV.y + vibranceBoost, 0.0, 1.0);
    col = hsl2rgb(hslV);

    // --- Dehaze (local contrast + haze removal approximation) ---
    col = clamp(col + dehaze * 0.005 * (col - 0.5), 0.0, 1.0);

    // --- Clarity (midtone contrast) ---
    lum = dot(col, half3(0.299, 0.587, 0.114));
    half midMask = 1.0 - abs(lum - 0.5) * 2.0;
    col += midMask * clarity * 0.003 * (col - lum);
    col  = clamp(col, 0.0, 1.0);

    // --- HSL per-hue ---
    col = applyHSL(col);

    // --- Color Grading ---
    col = applyColorGrading(col);

    // --- Tone Curve ---
    col.r = clamp(applyCurve(col.r), 0.0, 1.0);
    col.g = clamp(applyCurve(col.g), 0.0, 1.0);
    col.b = clamp(applyCurve(col.b), 0.0, 1.0);

    // --- Vignette ---
    float2 uv_c = uv - 0.5;
    half vDist = dot(uv_c, uv_c) * 4.0;
    half vFactor = 1.0 - vDist * abs(vignette) / 100.0;
    if (vignette > 0.0) col *= clamp(vFactor, 0.0, 1.0);
    else col = mix(col, half3(1.0, 1.0, 1.0), clamp(-vFactor * abs(vignette) / 100.0, 0.0, 0.5));

    // --- Grain ---
    if (grain > 0.0) {
        float seed = fragCoord.x * 12.9898 + fragCoord.y * 78.233;
        half noise = fract(sin(seed) * 43758.5453) - 0.5;
        col += noise * grain * 0.004;
        col  = clamp(col, 0.0, 1.0);
    }

    return half4(col, px.a);
}
`;
