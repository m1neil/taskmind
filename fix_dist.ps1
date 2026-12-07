$content = Get-Content 'D:\web-development\courses\react\diplom\taskmind\dist\index.html' -Raw -Encoding UTF8
$content = $content -replace 'Loading your workspace…', 'Loading your workspace...'
$content = $content -replace 'Still loading — this can take a moment on a slow connection\.', 'Still loading... this can take a moment on a slow connection.'
Set-Content 'D:\web-development\courses\react\diplom\taskmind\dist\index.html' -Value $content -Encoding UTF8
Write-Host 'Fixed dist/index.html'
