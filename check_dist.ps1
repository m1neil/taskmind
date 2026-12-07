$content = Get-Content 'D:\web-development\courses\react\diplom\taskmind\dist\index.html' -Raw -Encoding UTF8
$lines = $content -split "`n"
for ($i = 199; $i -le 205; $i++) {
    if ($i -lt $lines.Length) {
        Write-Host "Line $($i+1): $($lines[$i])"
    }
}
Write-Host ''
for ($i = 218; $i -le 224; $i++) {
    if ($i -lt $lines.Length) {
        Write-Host "Line $($i+1): $($lines[$i])"
    }
}
