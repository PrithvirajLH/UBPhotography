# resize.ps1 - makes the resized working copies used by the S1-008 homepage prototype (design/prototypes/ui-home).
# Windows built-ins only (System.Drawing / GDI+). No install, no npm.
# Reads the read-only S1-001 originals in design/prototypes/_shared/assets/ and writes JPEGs to ../assets/img/.
# The 3840 px originals are never referenced by the pages; only these renditions are.
# Each rendition is re-encoded at the highest JPEG quality (82 down to 40) that fits the ADR-0014 budget for its width.
# JPEG is a conservative stand-in: production renditions are AVIF (then WebP) per ADR-0008/ADR-0014, which are smaller at
# equal quality, so every weight measured with these files is an upper bound.
# Also records each image's average colour (the prototype's stand-in for media_asset.dominant_color).
#
# Run (from anywhere):
#   powershell -ExecutionPolicy Bypass -File design/prototypes/ui-home/tools/resize.ps1
param()
Add-Type -AssemblyName System.Drawing
$here = Split-Path -Parent $MyInvocation.MyCommand.Path
$src  = Resolve-Path (Join-Path $here '..\..\_shared\assets')
$out  = Join-Path $here '..\assets\img'
New-Item -ItemType Directory -Force $out | Out-Null

# S2-019 (ui-home-v1.1, DEF-S1-008-03): the last three manifest rows are the distinct featured covers of stories No. 06-08
# (rings, duffel bag, Chandrashila), so no photograph appears twice on the home page.
# Budget per output width (bytes), ADR-0014: thumbs <= 40 KB @640 (we hold 320/480 lower), mobile hero <= 100 KB @828,
# inline desktop <= 180 KB @1280, desktop hero <= 200 KB @1920.
$budget = @{ 320 = 15000; 480 = 30000; 640 = 40000; 828 = 100000; 1280 = 180000; 1920 = 200000 }

# name | aspect (orig, 4x5, 16x9, 21x9) | focal x | focal y (0..1) | widths
$manifest = @'
wedding-hands-held-ceremony|4x5|0.55|0.5|320,480,828
wedding-hands-held-ceremony|orig|0.5|0.5|640,828,1280
wedding-hands-held-ceremony|21x9|0.5|0.5|828,1280,1920
event-prayer-candles|4x5|0.5|0.5|320,480,828
event-prayer-candles|orig|0.5|0.5|640,828,1280
architecture-jal-mahal-jaipur|4x5|0.5|0.5|320,480,828
architecture-jal-mahal-jaipur|orig|0.5|0.5|640,828,1280
landscape-tea-hill-munnar|4x5|0.55|0.5|320,480
landscape-gurudongmar-lake-peaks|4x5|0.5|0.5|828
landscape-gurudongmar-lake-peaks|orig|0.5|0.5|640,828,1280
product-spices-flatlay-dark|4x5|0.5|0.5|320,480,828
product-spices-flatlay-dark|orig|0.5|0.5|640,828,1280
wedding-mehndi-hands-ritual-plate|4x5|0.5|0.5|320,480,828
wedding-mehndi-hands-ritual-plate|orig|0.5|0.5|640,828,1280
event-lamp-flame-dark|4x5|0.5|0.5|320,480,828
event-lamp-flame-dark|orig|0.5|0.5|640,828,1280
event-firework-burst-night|16x9|0.5|0.45|640,828,1280
wedding-bridal-bouquet-roses|4x5|0.5|0.5|320,480
event-sparkler-sparks-dark|4x5|0.45|0.5|320,480
landscape-gurudongmar-lake-peaks|4x5|0.5|0.5|320,480
architecture-brick-arcade-dehradun|4x5|0.5|0.5|320,480
product-wire-wrapped-pendant|4x5|0.5|0.5|320,480
wedding-rings-succulent|4x5|0.5|0.5|320,480,828
product-leather-duffel-bag|4x5|0.5|0.5|320,480,828
landscape-chandrashila-stone-hut|4x5|0.5|0.5|320,480,828
'@

$ratio = @{ '4x5' = 0.8; '16x9' = 16/9; '21x9' = 21/9 }
$codec = [System.Drawing.Imaging.ImageCodecInfo]::GetImageEncoders() | Where-Object { $_.MimeType -eq 'image/jpeg' }
$log = New-Object System.Collections.Generic.List[string]
$log.Add('file,width,height,bytes,jpeg_quality,source,crop_aspect,focal_x,focal_y,dominant')
$dominant = @{}

foreach ($line in ($manifest -split "`r?`n" | Where-Object { $_.Trim() })) {
  $p = $line.Split('|'); $name = $p[0]; $asp = $p[1]; $fx = [double]$p[2]; $fy = [double]$p[3]
  $img = [System.Drawing.Image]::FromFile((Join-Path $src ("demo-$name.jpg")))
  $W = $img.Width; $H = $img.Height
  if (-not $dominant.ContainsKey($name)) {
    $one = New-Object System.Drawing.Bitmap 16, 16, ([System.Drawing.Imaging.PixelFormat]::Format24bppRgb)
    $g1 = [System.Drawing.Graphics]::FromImage($one)
    $g1.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBilinear
    $g1.DrawImage($img, (New-Object System.Drawing.Rectangle 0, 0, 16, 16))
    $sr = 0; $sg = 0; $sb = 0
    for ($yy = 0; $yy -lt 16; $yy++) { for ($xx = 0; $xx -lt 16; $xx++) { $c = $one.GetPixel($xx, $yy); $sr += $c.R; $sg += $c.G; $sb += $c.B } }
    $dominant[$name] = ('#{0:X2}{1:X2}{2:X2}' -f [int]($sr / 256), [int]($sg / 256), [int]($sb / 256))
    $g1.Dispose(); $one.Dispose()
  }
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
    # Encode in memory (no file locking), stepping quality down until the budget fits; 30 is the floor.
    foreach ($q in 82, 78, 74, 70, 65, 60, 55, 50, 45, 40, 35, 30) {
      $ep = New-Object System.Drawing.Imaging.EncoderParameters 1
      $ep.Param[0] = New-Object System.Drawing.Imaging.EncoderParameter ([System.Drawing.Imaging.Encoder]::Quality), ([long]$q)
      $ms = New-Object System.IO.MemoryStream
      $bmp.Save($ms, $codec, $ep)
      $size = $ms.Length
      $bytes = $ms.ToArray(); $ms.Dispose()
      if ($size -le $max) { break }
    }
    [System.IO.File]::WriteAllBytes($outFile, $bytes)
    $log.Add("$name$tag-$w.jpg,$w,$h,$size,$q,demo-$name.jpg,$asp,$fx,$fy,$($dominant[$name])")
    $g.Dispose(); $bmp.Dispose()
  }
  $img.Dispose()
}
$log | Set-Content -Encoding utf8 (Join-Path $out '..\renditions.csv')
Write-Output ("wrote {0} renditions" -f ($log.Count - 1))
