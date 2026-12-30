# resize.ps1 - resized working copies for the S2-014 portfolio prototype (design/prototypes/ui-portfolio).
# Adapted from design/prototypes/ui-home/tools/resize.ps1 (S1-008, approved); Windows built-ins only (System.Drawing / GDI+).
# Reads the read-only S1-001 originals in design/prototypes/_shared/assets/ (CC0, see _shared/LICENCES.md) and writes JPEGs
# to ../assets/img/. The 3840 px originals are never referenced by the pages. JPEG is a conservative stand-in for the
# production AVIF/WebP ladder (ADR-0008/ADR-0014), so every weight measured with these files is an upper bound.
# Also records each image's average colour (stand-in for media_asset.dominant_color).
#   powershell -ExecutionPolicy Bypass -File design/prototypes/ui-portfolio/tools/resize.ps1
param()
Add-Type -AssemblyName System.Drawing
$here = Split-Path -Parent $MyInvocation.MyCommand.Path
$src  = Resolve-Path (Join-Path $here '..\..\_shared\assets')
$out  = Join-Path $here '..\assets\img'
New-Item -ItemType Directory -Force $out | Out-Null
# ADR-0014 budgets per output width (bytes): thumbs <= 40 KB @640 (320/480 held lower), mobile hero <= 100 KB @828,
# 1080 (watermark proofs) <= 140 KB, inline desktop <= 180 KB @1280, OG 1200 <= 150 KB, desktop hero <= 200 KB @1920.
$budget = @{ 320 = 15000; 480 = 30000; 640 = 40000; 828 = 100000; 1080 = 140000; 1200 = 150000; 1280 = 180000; 1920 = 200000 }
$fourFive = 'architecture-brick-arcade-dehradun,architecture-jal-mahal-jaipur,architecture-ranakpur-carved-dome,architecture-weathered-pots-window,event-firework-burst-night,event-lamp-flame-dark,event-paper-lanterns-canopy,event-prayer-candles,event-sparkler-sparks-dark,landscape-chandrashila-stone-hut,landscape-clouds-over-forest-hills,landscape-coastal-town-sepia-sky,landscape-desert-dunes-blue-sky,landscape-gurudongmar-lake-peaks,landscape-manali-forested-peaks,landscape-tea-hill-munnar,product-charred-tomato-skillet,product-leather-duffel-bag,product-skillet-flatlay-wood,product-spices-flatlay-dark,product-wire-wrapped-pendant,texture-dark-leaves,texture-rippled-dunes-monochrome,texture-submerged-wood,wedding-bouquet-pastel-roses,wedding-bridal-bouquet-roses,wedding-floral-wreath-fence,wedding-hands-held-ceremony,wedding-mehndi-hands-ritual-plate,wedding-rings-succulent'
$whole = 'architecture-brick-arcade-dehradun,architecture-jal-mahal-jaipur,architecture-ranakpur-carved-dome,architecture-weathered-pots-window,event-firework-burst-night,event-lamp-flame-dark,event-paper-lanterns-canopy,event-prayer-candles,event-sparkler-sparks-dark,landscape-chandrashila-stone-hut,landscape-clouds-over-forest-hills,landscape-coastal-town-sepia-sky,landscape-desert-dunes-blue-sky,landscape-gurudongmar-lake-peaks,landscape-manali-forested-peaks,landscape-tea-hill-munnar,product-charred-tomato-skillet,product-leather-duffel-bag,product-skillet-flatlay-wood,product-spices-flatlay-dark,product-wire-wrapped-pendant,texture-dark-leaves,texture-rippled-dunes-monochrome,texture-submerged-wood,wedding-bouquet-pastel-roses,wedding-bridal-bouquet-roses,wedding-floral-wreath-fence,wedding-hands-held-ceremony,wedding-mehndi-hands-ritual-plate,wedding-rings-succulent'
$poster = 'event-firework-burst-night,landscape-clouds-over-forest-hills,architecture-jal-mahal-jaipur,event-paper-lanterns-canopy,landscape-gurudongmar-lake-peaks,wedding-hands-held-ceremony'
$wm = 'landscape-desert-dunes-blue-sky,event-lamp-flame-dark,architecture-ranakpur-carved-dome'
$rows = New-Object System.Collections.Generic.List[string]
foreach ($n in $fourFive.Split(',')) { $rows.Add("$n|4x5|0.5|0.5|320,480,828") }
foreach ($n in $whole.Split(',')) { $rows.Add("$n|orig|0.5|0.5|640,828,1280") }
foreach ($n in $poster.Split(',')) { $rows.Add("$n|16x9|0.5|0.45|640,828,1280,1920") }
# Portrait (2:3) whole-frame crops for the full-bleed portrait test (S2-014 rework, DEF-S2-014-01). The demo set has no
# portrait originals, so a centred 2:3 crop of a CC0 original stands in for a portrait frame (labelled on the page).
$portrait = 'event-lamp-flame-dark'
foreach ($n in $portrait.Split(',')) { $rows.Add("$n|2x3|0.5|0.5|640,828,1280") }
foreach ($n in $wm.Split(',')) { $rows.Add("$n|wm|0.5|0.5|1080,1920"); $rows.Add("$n|og|0.5|0.5|1200") }
$ratio = @{ '2x3' = 2/3; '4x5' = 0.8; '16x9' = 16/9; '21x9' = 21/9; 'og' = 1200/630 }
$codec = [System.Drawing.Imaging.ImageCodecInfo]::GetImageEncoders() | Where-Object { $_.MimeType -eq 'image/jpeg' }
$log = New-Object System.Collections.Generic.List[string]
$log.Add('file,width,height,bytes,jpeg_quality,source,crop_aspect,focal_x,focal_y,dominant')
$dominant = @{}
foreach ($line in $rows) {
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
  if ($asp -eq 'orig' -or $asp -eq 'wm') { $cw = $W; $ch = $H } else {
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
