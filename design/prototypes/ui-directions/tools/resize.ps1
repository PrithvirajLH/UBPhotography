# resize.ps1 - makes the resized working copies used by the S1-002 direction prototypes.
# Uses only Windows built-ins (System.Drawing / GDI+). No install, no npm.
# Reads read-only originals from design/prototypes/_shared/assets/ (S1-001) and writes JPEGs to ../assets/img/.
# Each rendition is re-encoded at the highest JPEG quality (80 down to 40) that fits the ADR-0014 budget for its width.
# JPEG is a conservative stand-in: production renditions are AVIF/WebP (ADR-0008), which are smaller at equal quality.
#
# Run (PowerShell, from anywhere):
#   powershell -ExecutionPolicy Bypass -File design/prototypes/ui-directions/tools/resize.ps1
param()
Add-Type -AssemblyName System.Drawing
$here   = Split-Path -Parent $MyInvocation.MyCommand.Path
$src    = Resolve-Path (Join-Path $here '..\..\_shared\assets')
$out    = Join-Path $here '..\assets\img'
New-Item -ItemType Directory -Force $out | Out-Null

# Budget per output width (bytes). ADR-0014: thumb <= 40 KB @640, mobile hero <= 100 KB @828,
# full view mobile <= 180 KB @1080 (we use 1280 for desktop inline images), desktop hero <= 200 KB @1920.
$budget = @{ 320 = 15000; 480 = 30000; 640 = 40000; 828 = 100000; 1280 = 180000; 1920 = 200000 }

# name | aspect (orig, 4x5, 3x4, 1x1, 16x9, 21x9) | focal x | focal y (0..1) | widths
$manifest = @'
wedding-hands-held-ceremony|orig|0.5|0.5|640,828,1280
wedding-hands-held-ceremony|4x5|0.55|0.5|320,480,828
wedding-hands-held-ceremony|16x9|0.5|0.5|1920
wedding-mehndi-hands-ritual-plate|orig|0.5|0.5|640,828,1280
wedding-mehndi-hands-ritual-plate|4x5|0.5|0.5|320,480,828
wedding-mehndi-hands-ritual-plate|16x9|0.5|0.45|1920
wedding-bouquet-pastel-roses|orig|0.5|0.5|640,828,1280
wedding-bouquet-pastel-roses|4x5|0.5|0.5|320,480,828
wedding-bridal-bouquet-roses|orig|0.5|0.5|640,828,1280
wedding-bridal-bouquet-roses|4x5|0.5|0.5|320,480,828
wedding-rings-succulent|orig|0.5|0.5|640,828,1280
wedding-rings-succulent|4x5|0.5|0.5|320,480,828
wedding-floral-wreath-fence|orig|0.5|0.5|640,828,1280
event-prayer-candles|orig|0.5|0.5|640,828,1280
event-prayer-candles|4x5|0.5|0.5|320,480,828
event-prayer-candles|16x9|0.5|0.5|1920
event-paper-lanterns-canopy|orig|0.5|0.5|640,828,1280
event-paper-lanterns-canopy|4x5|0.5|0.5|320,480,828
event-sparkler-sparks-dark|orig|0.5|0.5|640,828,1280
event-sparkler-sparks-dark|4x5|0.45|0.5|320,480,828
event-firework-burst-night|orig|0.5|0.5|640,828,1280
event-firework-burst-night|4x5|0.5|0.4|320,480,828
event-lamp-flame-dark|orig|0.5|0.5|640,828,1280
event-lamp-flame-dark|4x5|0.5|0.5|320,480,828
landscape-gurudongmar-lake-peaks|orig|0.5|0.5|640,828,1280
landscape-gurudongmar-lake-peaks|4x5|0.5|0.5|320,480,828
landscape-gurudongmar-lake-peaks|21x9|0.5|0.45|1920
landscape-chandrashila-stone-hut|orig|0.5|0.5|640,828,1280
landscape-chandrashila-stone-hut|4x5|0.42|0.5|320,480,828
landscape-tea-hill-munnar|orig|0.5|0.5|640,828,1280
landscape-tea-hill-munnar|4x5|0.55|0.5|320,480,828
landscape-manali-forested-peaks|orig|0.5|0.5|640,828,1280
landscape-clouds-over-forest-hills|orig|0.5|0.5|640,828,1280
landscape-desert-dunes-blue-sky|orig|0.5|0.5|640,828,1280
landscape-desert-dunes-blue-sky|4x5|0.5|0.5|320,480,828
architecture-jal-mahal-jaipur|orig|0.5|0.5|640,828,1280
architecture-jal-mahal-jaipur|4x5|0.5|0.5|320,480,828
architecture-brick-arcade-dehradun|orig|0.5|0.5|640,828,1280
architecture-brick-arcade-dehradun|4x5|0.5|0.5|320,480,828
product-spices-flatlay-dark|orig|0.5|0.5|640,828,1280
product-spices-flatlay-dark|4x5|0.5|0.5|320,480,828
product-wire-wrapped-pendant|orig|0.5|0.5|640,828,1280
product-wire-wrapped-pendant|4x5|0.5|0.5|320,480,828
'@

$ratio = @{ '4x5' = 0.8; '3x4' = 0.75; '1x1' = 1.0; '16x9' = 16/9; '21x9' = 21/9 }
$codec = [System.Drawing.Imaging.ImageCodecInfo]::GetImageEncoders() | Where-Object { $_.MimeType -eq 'image/jpeg' }
$log = New-Object System.Collections.Generic.List[string]
$log.Add('file,width,height,bytes,jpeg_quality,source,crop_aspect,focal_x,focal_y')

foreach ($line in ($manifest -split "`r?`n" | Where-Object { $_.Trim() })) {
  $p = $line.Split('|'); $name = $p[0]; $asp = $p[1]; $fx = [double]$p[2]; $fy = [double]$p[3]
  $file = Join-Path $src ("demo-$name.jpg")
  $img = [System.Drawing.Image]::FromFile($file)
  $W = $img.Width; $H = $img.Height
  # crop rectangle around the focal point
  if ($asp -eq 'orig') { $cw = $W; $ch = $H } else {
    $r = $ratio[$asp]
    if ($W / $H -gt $r) { $ch = $H; $cw = [int]([math]::Round($H * $r)) } else { $cw = $W; $ch = [int]([math]::Round($W / $r)) }
  }
  $cx = [int][math]::Min([math]::Max($fx * $W - $cw / 2, 0), $W - $cw)
  $cy = [int][math]::Min([math]::Max($fy * $H - $ch / 2, 0), $H - $ch)
  foreach ($w in ($p[4].Split(',') | ForEach-Object { [int]$_ })) {
    $h = [int][math]::Round($w * $ch / $cw)
    $bmp = New-Object System.Drawing.Bitmap $w, $h
    $g = [System.Drawing.Graphics]::FromImage($bmp)
    $g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
    $g.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality
    $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::HighQuality
    $g.CompositingQuality = [System.Drawing.Drawing2D.CompositingQuality]::HighQuality
    $attr = New-Object System.Drawing.Imaging.ImageAttributes
    $attr.SetWrapMode([System.Drawing.Drawing2D.WrapMode]::TileFlipXY)
    $g.DrawImage($img, (New-Object System.Drawing.Rectangle 0, 0, $w, $h), $cx, $cy, $cw, $ch, [System.Drawing.GraphicsUnit]::Pixel, $attr)
    $tag = if ($asp -eq 'orig') { '' } else { "-$asp" }
    $outFile = Join-Path $out ("$name$tag-$w.jpg")
    $max = $budget[$w]
    foreach ($q in 80, 75, 70, 65, 60, 55, 50, 45, 40) {
      $ep = New-Object System.Drawing.Imaging.EncoderParameters 1
      $ep.Param[0] = New-Object System.Drawing.Imaging.EncoderParameter ([System.Drawing.Imaging.Encoder]::Quality), ([long]$q)
      $bmp.Save($outFile, $codec, $ep)
      $size = (Get-Item $outFile).Length
      if ($size -le $max) { break }
    }
    $log.Add("$name$tag-$w.jpg,$w,$h,$size,$q,demo-$name.jpg,$asp,$fx,$fy")
    $g.Dispose(); $bmp.Dispose()
  }
  $img.Dispose()
}
$log | Set-Content -Encoding utf8 (Join-Path $out '..\renditions.csv')
Write-Output ("wrote {0} renditions" -f ($log.Count - 1))
